import mongoose, { Schema, Document } from "mongoose";

export interface Project extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  description: string;
  steps: [
    {
      step: Schema.Types.ObjectId;
      isActive: boolean;
    },
  ];
  questionnaire: Schema.Types.ObjectId;
  purchase: Schema.Types.ObjectId;
  team: [Schema.Types.ObjectId];
  development: [Schema.Types.ObjectId];
  isActive: boolean;
  deletedAt: Date;
  softDelete: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<Project>(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    steps: [
      {
        step: {
          type: Schema.Types.ObjectId,
          ref: "Step",
          required: true,
        },
        isActive: {
          type: Boolean,
          required: true,
        },
      },
    ],
    questionnaire: {
      type: Schema.Types.ObjectId,
      ref: "Questionnaire",
      required: true,
    },
    purchase: {
      type: Schema.Types.ObjectId,
      ref: "Purchase",
      required: true,
    },
    team: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    development: [
      {
        type: Schema.Types.ObjectId,
        ref: "Development",
        required: true,
      },
    ],
    isActive: {
      type: Boolean,
      required: true,
    },
    deletedAt: {
      type: Date,
    },
    softDelete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "project",
  },
);

const Project = mongoose.model<Project>("Project", projectSchema);

export default Project;
