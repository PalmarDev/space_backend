import express from "express";
import bodyParser from "body-parser";
import {
  processPurchase,
  handleStripeWebhook,
  getStripeTransactionsBySessionId,
  getStripeTransactionByPurchaseId,
  updateTransaction,
} from "../controller/stripeController.js";

const router = express.Router();

router.post("/process-purchase", processPurchase);

router.post(
  "/webhook",
  bodyParser.raw({ type: "application/json" }),
  async (req, res) => {
    const sigHeader = req.headers["stripe-signature"];
    if (!sigHeader || Array.isArray(sigHeader)) {
      res.status(400).send({ error: "Invalid Stripe signature header" });
      return;
    }

    try {
      await handleStripeWebhook(req.body as Buffer, sigHeader);
      res.status(200).send({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).send({ error: "Webhook error" });
    }
  },
);


router.get("/transactions/:sessionId", getStripeTransactionsBySessionId);

router.get("/transaction/:purchaseId", getStripeTransactionByPurchaseId);

router.patch("/transactions/:id", updateTransaction);

export default router;
