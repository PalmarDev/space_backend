import Stripe from "stripe";
import { Request, Response } from "express";
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } from "../config/dotenv.js";
import Purchase from "../model/purchase.js";
import StripeTransaction from "../model/stripeTransaction.js";

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: "2025-01-27.acacia",
});

interface PurchaseRequest {
  purchaseId: string;
}

export const processPurchase = async (
  req: Request<{}, {}, { purchaseId: string }>,
  res: Response
): Promise<void> => {
  try {
    const { purchaseId } = req.body;

    if (!purchaseId) {
      res
        .status(400)
        .json({ success: false, message: "El ID de la compra es requerido" });
      return;
    }

    const purchase = await Purchase.findById(purchaseId)
      .populate({ path: "product", select: "name" })
      .populate("extras.extra");

    if (
      !purchase ||
      !purchase.product ||
      typeof purchase.product !== "object"
    ) {
      res
        .status(404)
        .json({ success: false, message: "Compra o producto no encontrado" });
      return;
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: (purchase.product as any).name,
              description: `Purchase ID: ${purchase._id}`,
            },
            unit_amount: Math.round(purchase.total * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL}/success?sessionId={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel?sessionId={CHECKOUT_SESSION_ID}`,
      metadata: { purchaseId: purchase._id.toString() },
    });

    // Guarda el session ID en lugar de paymentIntentId
    const transaction = new StripeTransaction({
      purchase: purchase._id,
      sessionId: session.id, // Guarda session.id para seguimiento
      status: "created",
      amount: purchase.total,
      currency: "usd",
    });
    await transaction.save();

    res.status(200).json({ success: true, sessionUrl: session.url });
  } catch (error) {
    console.error("Error en el procesamiento de la compra:", error);
    res
      .status(500)
      .json({ success: false, message: "Error al procesar la compra" });
  }
};

export const stripeWebhookHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    res.status(400).send("Missing Stripe signature");
    return;
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Stripe webhook signature verification failed:", message);
    res.status(400).send(`Webhook Error: ${message}`);
    return;
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      try {
        const transaction = await StripeTransaction.findOne({
          sessionId: session.id,
        });
        if (transaction) {
          transaction.paymentIntentId = session.payment_intent as string;
          transaction.status = "succeeded";
          await transaction.save();

          const purchase = await Purchase.findById(transaction.purchase);
          if (purchase) {
            purchase.status = "Success";
            await purchase.save();
          }
        }
        res.status(200).send("Webhook processed");
      } catch (err) {
        console.error("Error processing Stripe webhook:", err);
        res.status(500).send("Internal Server Error");
      }
      break;
    }

    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      try {
        const transaction = await StripeTransaction.findOne({
          paymentIntentId: paymentIntent.id,
        });
        if (transaction) {
          transaction.status = "succeeded";
          await transaction.save();

          const purchase = await Purchase.findById(transaction.purchase);
          if (purchase) {
            purchase.status = "Success";
            await purchase.save();
          }
        }
        res.status(200).send("Webhook processed");
      } catch (err) {
        console.error("Error processing Stripe webhook:", err);
        res.status(500).send("Internal Server Error");
      }
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
      res.status(400).send("Event not handled");
  }
};

export const getStripeTransactions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const transactions = await StripeTransaction.find({}).populate("purchase");
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    console.error("Error al obtener transacciones:", error);
    res
      .status(500)
      .json({ success: false, message: "Error al obtener transacciones" });
  }
};

export const getStripeTransactionsBySessionId = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { sessionId } = req.params;
    const transactions = await StripeTransaction.find({ sessionId });
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    console.error("Error al obtener transacciones:", error);
    res
      .status(500)
      .json({ success: false, message: "Error al obtener transacciones" });
  }
};

export const getStripeTransactionByPurchaseId = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { purchaseId } = req.params;
    const transaction = await StripeTransaction.findOne({
      purchase: purchaseId,
    });
    if (!transaction) {
      res
        .status(404)
        .json({ success: false, message: "Transacción no encontrada" });
      return;
    }
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    console.error("Error al obtener la transacción:", error);
    res
      .status(500)
      .json({ success: false, message: "Error al obtener la transacción" });
  }
};

export const updateTransaction = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const transaction = await StripeTransaction.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!transaction) {
      res
        .status(404)
        .json({ success: false, message: "Transacción no encontrada" });
      return;
    }
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    console.error("Error al actualizar la transacción:", error);
    res
      .status(500)
      .json({ success: false, message: "Error al actualizar la transacción" });
  }
};
