import mongoose, { Schema, Document } from "mongoose";

export interface Step extends Document {
  name: string;
  information: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const stepSchema = new Schema<Step>(
  {
    name: {
      type: String,
      required: true,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    information: {
      type: String,
      required: true,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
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
  { timestamps: true, versionKey: false, collection: "step" },
);

const Step = mongoose.model<Step>("Step", stepSchema);

export default Step;
