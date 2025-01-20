import Stripe from "stripe";
import Purchase from "../model/purchase.js";
import StripeTransaction from "../model/stripeTransaction.js";
import * as dotenv from "dotenv";

dotenv.config();

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Stripe Secret Key is not defined. Check your .env file.");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
});

export const processPurchase = async (purchaseId: string) => {
  try {
    const purchase = await Purchase.findById(purchaseId)
      .populate("customer")
      .populate("product")
      .populate("extras.extra");

    if (!purchase) {
      throw new Error("Purchase not found");
    }

    purchase.status = "En proceso";
    await purchase.save();

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(purchase.total * 100),
      currency: "usd",
      metadata: {
        purchaseId: purchase._id.toString(),
      },
    });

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
    if (error instanceof Error) {
      console.error("Error processing purchase:", error.message);
      throw new Error("Failed to process the purchase.");
    } else {
      console.error("Unknown error occurred:", error);
      throw new Error("An unknown error occurred.");
    }
  }
};

export const handleStripeWebhook = async (event: Stripe.Event) => {
  try {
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
    } else if (event.type === "payment_intent.payment_failed") {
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
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error handling Stripe webhook:", error.message);
      throw new Error("Failed to handle Stripe webhook.");
    } else {
      console.error("Unknown error occurred:", error);
      throw new Error("An unknown error occurred.");
    }
  }
};
