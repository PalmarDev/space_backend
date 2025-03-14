import mongoose, { Schema, Document } from "mongoose";

export interface purchases extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  customer: Schema.Types.ObjectId;
  product: Schema.Types.ObjectId;
  extras: [
    {
      extra: Schema.Types.ObjectId;
      isActive: boolean;
    },
  ];
  selectedAreas: [
    {
      nameArea: string;
      isActive: boolean;
    },
    {
      nameArea: string;
      isActive: boolean;
    },
  ];
  total: number;
  status: string;
  inProject: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const purchaseSchema = new Schema<purchases>(
  {
    name: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 256,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    extras: [
      {
        extra: {
          type: Schema.Types.ObjectId,
          ref: "Extra",
          required: true,
        },
        isActive: {
          type: Boolean,
          required: true,
        },
      },
    ],
    selectedAreas: [
      {
        nameArea: {
          type: String,
          required: true,
        },
        isActive: {
          type: Boolean,
          required: true,
        },
      },
    ],
    total: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    inProject: {
      type: Boolean,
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
    collection: "purchase",
  },
);

const Purchase = mongoose.model<purchases>("Purchase", purchaseSchema);

export default Purchase;
