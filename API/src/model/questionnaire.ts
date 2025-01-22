import mongoose, { Schema, Document } from "mongoose";

export interface Questionnaire extends Document {
  _id: Schema.Types.ObjectId;
  type: string;
  background: string;
  questions: [
    {
      question: Schema.Types.ObjectId;
    },
  ];
  isComplete: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const questionnaireSchema = new Schema<Questionnaire>(
  {
    type: {
      type: String,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    background: {
      type: String,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    questions: [
      {
        question: {
          type: Schema.Types.ObjectId,
          ref: "Question",
          required: true,
        },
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
