import mongoose, { Schema, Document } from "mongoose";

export interface StripeTransaction extends Document {
  _id: Schema.Types.ObjectId;
  purchase: Schema.Types.ObjectId;
  sessionId: string;
  paymentIntentId: string;
  status: string;
  amount: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const stripeTransactionSchema = new Schema<StripeTransaction>(
  {
    purchase: {
      type: Schema.Types.ObjectId,
      ref: "Purchase",
      required: true,
    },
    sessionId: {
      type: String,
      required: true, // Este campo será obligatorio
    },
    paymentIntentId: {
      type: String, // Ahora es opcional
      required: false,
    },
    status: {
      type: String,
      enum: ["created", "succeeded", "failed"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "stripeTransaction",
  },
);

const StripeTransaction = mongoose.model<StripeTransaction>(
  "StripeTransaction",
  stripeTransactionSchema,
);

export default StripeTransaction;
