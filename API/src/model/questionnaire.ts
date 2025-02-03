import mongoose, { Schema, Document } from "mongoose";

export interface Questionnaire extends Document {
  _id: Schema.Types.ObjectId;
  type: string;
  category: string;
  background?: string;
  questions: Schema.Types.ObjectId[];
  isComplete: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  softDelete: boolean;
}

const questionnaireSchema = new Schema<Questionnaire>(
  {
    type: {
      type: String,
      required: true,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    category: {
      type: String,
      required: true,
    },
    background: {
      type: String,
      default: "",
    },
    questions: [
      {
        type: Schema.Types.ObjectId,
        ref: "Question",
        required: false,
      },
    ],
    isComplete: {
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
    collection: "questionnaire",
  },
);

const Questionnaire = mongoose.model<Questionnaire>("Questionnaire", questionnaireSchema);

export default Questionnaire;
