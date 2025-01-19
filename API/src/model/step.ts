import { text } from "body-parser";
import mongoose, { Schema, Document } from "mongoose";

export interface Step extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  information: [{ status: string; isComplete: boolean }];
  content: [{ file: string; text: string; date: Date }];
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
    information: [
      {
        status: {
          type: String,
          required: true,
          validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
        },
        isComplete: {
          type: Boolean,
          required: true,
        },
      },
    ],
    content: [
      {
        file: {
          type: String,
        },
        text: {
          type: String,
        },
        date: {
          type: Date,
        },
      },
    ],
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
