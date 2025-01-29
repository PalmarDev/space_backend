import Stripe from "stripe";
import { Request, Response } from "express";
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } from "../config/dotenv.js";
import Purchase from "../model/purchase.js";
import StripeTransaction from "../model/stripeTransaction.js";

const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" });

interface PurchaseRequest {
  purchaseId: string;
}

export const processPurchase = async (
  req: Request<{}, {}, { purchaseId: string }>,
  res: Response,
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

    if (!purchase || !purchase.product || typeof purchase.product !== "object") {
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
    res.status(500).json({ success: false, message: "Error al procesar la compra" });
  }
};

export const handleStripeWebhook = async (body: Buffer, sig: string) => {
  const event = stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET);

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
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
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const transaction = await StripeTransaction.findOne({ sessionId: session.id });
    if (transaction) {
      transaction.paymentIntentId = session.payment_intent as string; // Asigna el paymentIntentId
      transaction.status = "succeeded";
      await transaction.save();

      const purchase = await Purchase.findById(transaction.purchase);
      if (purchase) {
        purchase.status = "Success";
        await purchase.save();
      }
    }
  }
};

export const getStripeTransactionsBySessionId = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { sessionId } = req.params;
    const transactions = await StripeTransaction.find({ sessionId });
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    console.error("Error al obtener transacciones:", error);
    res.status(500).json({ success: false, message: "Error al obtener transacciones" });
  }
};

export const getStripeTransactionByPurchaseId = async (req: Request, res: Response): Promise<void> => {
  try {
    const { purchaseId } = req.params;
    const transaction = await StripeTransaction.findOne({ purchase: purchaseId });
    if (!transaction) {
      res.status(404).json({ success: false, message: "Transacción no encontrada" });
      return;
    }
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    console.error("Error al obtener la transacción:", error);
    res.status(500).json({ success: false, message: "Error al obtener la transacción" });
  }
}

export const updateTransaction = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const transaction = await StripeTransaction.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
    if (!transaction) {
      res.status(404).json({ success: false, message: "Transacción no encontrada" });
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
