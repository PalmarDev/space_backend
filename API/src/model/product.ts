import mongoose, { Schema, Document } from "mongoose";

interface Product extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  type: string;
  area: [{ nameArea: string; isActive: boolean }];
  include: [string];
  extra: [Schema.Types.ObjectId];
  cost: number;
  price: number;
  picture: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const productSchema = new Schema<Product>(
  {
    name: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 256,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    type: {
      type: String,
      required: true,
      enum: ["Basic", "Pro"],
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    area: [
      {
        nameArea: {
          type: String,
          required: true,
          validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
        },
        isActive: {
          type: Boolean,
          required: true,
        },
      },
    ],
    include: {
      type: [String],
      required: true,
      validate: {
        validator: (values: string[]) =>
          values.every((value) => /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ°-\s]+$/.test(value)),
        message: "Cada elemento en 'include' debe ser una cadena válida.",
      },
    },
    extra: [
      {
        type: Schema.Types.ObjectId,
        ref: "Extra",
      },
    ],
    cost: {
      type: Number,
      required: true,
      min: 0,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    picture: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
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
    collection: "product",
  },
);

const Product = mongoose.model<Product>("Product", productSchema);

export default Product;
