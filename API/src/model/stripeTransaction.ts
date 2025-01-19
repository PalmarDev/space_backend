import mongoose, { Schema, Document } from "mongoose";

export interface StripeTransaction extends Document {
  _id: Schema.Types.ObjectId;
  purchase: Schema.Types.ObjectId;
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
    paymentIntentId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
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
    softDelete: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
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
