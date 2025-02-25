import express from "express";
import bodyParser from "body-parser";
import {
  processPurchase,
  stripeWebhookHandler,
  getStripeTransactionsBySessionId,
  getStripeTransactionByPurchaseId,
  updateTransaction,
} from "../controller/stripeController.js";

import { verifyToken } from "../middleware/authentication.js";

const router = express.Router();

router.post("/process-purchase", verifyToken(), processPurchase);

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
      await stripeWebhookHandler(req, res);
      res.status(200).send({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).send({ error: "Webhook error" });
    }
  },
);

router.get("/transaction/:sessionId", verifyToken(), getStripeTransactionsBySessionId);

router.get(
  "/transaction/purchase/:purchaseId",
  verifyToken(),
  getStripeTransactionByPurchaseId,
);

router.patch("/transaction/:id", verifyToken(), updateTransaction);

export default router;
