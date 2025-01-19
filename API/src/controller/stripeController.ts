import Stripe from "stripe";
import Purchase from "../model/purchase.js"; // Ajusta la ruta según tu estructura
import StripeTransaction from "../model/stripeTransaction.js"; // Ajusta la ruta según tu estructura

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia", // Permite que use la versión de tu cuenta
});

// Crear una compra y procesar el pago
export const processPurchase = async (purchaseId: string) => {
  try {
    const purchase = await Purchase.findById(purchaseId)
      .populate("customer")
      .populate("product")
      .populate("extras.extra");

    if (!purchase) {
      throw new Error("Purchase not found");
    }

    // Actualiza el estado a "en proceso"
    purchase.status = "En proceso";
    await purchase.save();

    // Crea un PaymentIntent en Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(purchase.total * 100), // Convierte a centavos
      currency: "usd", // Ajusta según tu moneda
      metadata: {
        purchaseId: purchase._id.toString(),
      },
    });

    // Guarda la transacción en la base de datos
    const transaction = new StripeTransaction({
      purchase: purchase._id,
      paymentIntentId: paymentIntent.id,
      status: paymentIntent.status,
      amount: purchase.total,
      currency: "usd",
    });
    await transaction.save();

    return { paymentIntent, transaction };
  } catch (error) {
    console.error("Error processing purchase:", error);
    throw error;
  }
};

// Manejar los eventos de Stripe Webhook
export const handleStripeWebhook = async (event: Stripe.Event) => {
  try {
    if (event.type === "payment_intent.succeeded") {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      // Encuentra la transacción y actualiza su estado
      const transaction = await StripeTransaction.findOne({
        paymentIntentId: paymentIntent.id,
      });

      if (transaction) {
        transaction.status = "succeeded";
        await transaction.save();

        // Actualiza el estado de la compra a "aprobado"
        const purchase = await Purchase.findById(transaction.purchase);
        if (purchase) {
          purchase.status = "Aprobado";
          await purchase.save();
        }
      }
    } else if (event.type === "payment_intent.payment_failed") {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      // Encuentra la transacción y actualiza su estado
      const transaction = await StripeTransaction.findOne({
        paymentIntentId: paymentIntent.id,
      });

      if (transaction) {
        transaction.status = "failed";
        await transaction.save();

        // Actualiza el estado de la compra a "cancelado"
        const purchase = await Purchase.findById(transaction.purchase);
        if (purchase) {
          purchase.status = "Cancelado";
          await purchase.save();
        }
      }
    }
  } catch (error) {
    console.error("Error handling Stripe webhook:", error);
    throw error;
  }
};
