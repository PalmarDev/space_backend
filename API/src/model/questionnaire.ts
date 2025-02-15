import mongoose, { Schema, Document } from "mongoose";

export interface Questionnaire extends Document {
  _id: Schema.Types.ObjectId;
  category: [
    {
      type: string;
      isComplete: boolean;
    },
  ];
  questions: [
    {
      quest: Schema.Types.ObjectId;
      isComplete: boolean;
    },
  ];
  isComplete: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  softDelete: boolean;
}

const questionnaireSchema = new Schema<Questionnaire>(
  {
    category: [
      {
        type: {
          type: String,
          required: true,
        },
        isComplete: {
          type: Boolean,
          required: true,
          default: false,
        },
      },
    ],
    questions: [
      {
        quest: {
          type: Schema.Types.ObjectId,
          ref: "Question",
          required: true,
        },
        isComplete: {
          type: Boolean,
          required: true,
          default: false,
        },
      },
    ],
    isComplete: {
      type: Boolean,
      required: true,
      default: false,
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
