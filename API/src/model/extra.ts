import mongoose, { Schema, Document } from "mongoose";

export interface Extra extends Document {
  name: string;
  description: string;
  items: [string];
  cost: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const productSchema = new Schema<Extra>(
  {
    name: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 256,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    description: {
      type: String,
      required: true,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    items: [
      {
        type: String,
        required: true,
        validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
      },
    ],
    cost: {
      type: Number,
      required: true,
      validate: /^[0-9]+$/,
    },
    price: {
      type: Number,
      required: true,
      validate: /^[0-9]+$/,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    softDelete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "extra",
  },
);

const Extra = mongoose.model<Extra>("Extra", productSchema);

export default Extra;
