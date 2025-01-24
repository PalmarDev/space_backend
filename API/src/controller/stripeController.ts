import Stripe from "stripe";
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } from "../config/dotenv.js";
import Purchase from "../model/purchase.js";
import StripeTransaction from "../model/stripeTransaction.js";

const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" });

export const processPurchase = async (purchaseId: string) => {
  const purchase = await Purchase.findById(purchaseId)
    .populate("customer")
    .populate("product")
    .populate("extras.extra");

  if (!purchase) throw new Error("Purchase not found");

  purchase.status = "En proceso";
  await purchase.save();

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(purchase.total * 100),
    currency: "usd",
    metadata: { purchaseId: purchase._id.toString() },
  });

  const transaction = new StripeTransaction({
    purchase: purchase._id,
    paymentIntentId: paymentIntent.id,
    status: paymentIntent.status,
    amount: purchase.total,
    currency: "usd",
  });
  await transaction.save();

  return paymentIntent.client_secret;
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

  if (event.type === "payment_intent.payment_failed") {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    const transaction = await StripeTransaction.findOne({
      paymentIntentId: paymentIntent.id,
    });
    if (transaction) {
      transaction.status = "failed";
      await transaction.save();

      const purchase = await Purchase.findById(transaction.purchase);
      if (purchase) {
        purchase.status = "Failed";
        await purchase.save();
      }
    }
  }
};
