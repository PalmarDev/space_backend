import express from "express";
import bodyParser from "body-parser";
import { processPurchase, handleStripeWebhook } from "../controller/stripeController.js";

const router = express.Router();

router.post("/process-purchase", async (req, res): Promise<void> => {
  try {
    const clientSecret = await processPurchase(req.body.purchaseId);
    res.status(200).json({ clientSecret });
  } catch (error) {
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(500).json({ error: "An unexpected error occurred" });
    }
  }
});

router.post(
  "/webhook",
  bodyParser.raw({ type: "application/json" }),
  async (req, res): Promise<void> => {
    const sigHeader = req.headers["stripe-signature"];
    if (!sigHeader || Array.isArray(sigHeader)) {
      res.status(400).send({ error: "Invalid Stripe signature header" });
      return; // Garantiza que el ciclo de solicitud termine aquí
    }

    try {
      await handleStripeWebhook(req.body as Buffer, sigHeader);
      res.status(200).send({ received: true });
    } catch (error) {
      if (error instanceof Error) {
        console.error("Webhook error:", error.message);
        res.status(400).send({ error: error.message });
      } else {
        console.error("Unexpected error:", error);
        res.status(400).send({ error: "An unexpected error occurred" });
      }
    }
  },
);

export default router;
