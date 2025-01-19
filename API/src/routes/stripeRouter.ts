import express from "express";
import Stripe from "stripe";
import bodyParser from "body-parser";
import { handleStripeWebhook } from "../controller/stripeController.js";

const router = express.Router();

router.post(
  "/webhook",
  bodyParser.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];

    try {
      const event = Stripe.webhooks.constructEvent(
        req.body,
        sig!,
        process.env.STRIPE_WEBHOOK_SECRET!,
      );

      await handleStripeWebhook(event);
      res.status(200).send({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).send({ error: "Webhook Error" });
    }
  },
);

export default router;
