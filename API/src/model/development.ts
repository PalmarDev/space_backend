import mongoose, { Schema, Document } from "mongoose";

export interface Development extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  revision: Array<{
    date: Date;
    description: string;
  }>;
  deliveryDate: Array<{
    date: Date;
    description: string;
  }>;
  dataPm: Array<{
    date: Date;
    description: string;
    userId: mongoose.Types.ObjectId;
  }>;
  dataDs: Array<{
    date: Date;
    description: string;
    files: mongoose.Types.ObjectId[]; // Cambiado de tuple a arreglo variable
    userId: mongoose.Types.ObjectId;
  }>;
  dataQa: Array<{
    date: Date;
    description: string;
    userId: mongoose.Types.ObjectId;
  }>;
  finalDesign: Array<{
    date: Date;
    description: string;
    files: mongoose.Types.ObjectId[];
  }>;
  projectDelivery: Array<{
    date: Date;
    description: string;
    files: mongoose.Types.ObjectId[];
  }>;
  description: string;
  isActive: boolean;
  project: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const developmentSchema = new Schema<Development>(
  {
    name: { type: String, required: true },
    revision: [
      {
        date: { type: Date },
        description: { type: String },
      },
    ],
    deliveryDate: [
      {
        date: { type: Date },
        description: { type: String },
      },
    ],
    dataPm: [
      {
        date: { type: Date },
        description: { type: String },
        userId: { type: Schema.Types.ObjectId, ref: "User" },
      },
    ],
    dataDs: [
      {
        date: { type: Date },
        description: { type: String },
        files: {
          type: [Schema.Types.ObjectId],
          ref: "File",
          default: [],
        },
        userId: { type: Schema.Types.ObjectId, ref: "User" },
      },
    ],
    dataQa: [
      {
        date: { type: Date },
        description: { type: String },
        userId: { type: Schema.Types.ObjectId, ref: "User" },
      },
    ],
    finalDesign: [
      {
        date: { type: Date },
        description: { type: String },
        files: {
          type: [Schema.Types.ObjectId],
          ref: "File",
          default: [],
        },
      },
    ],
    projectDelivery: [
      {
        date: { type: Date },
        description: { type: String },
        files: {
          type: [Schema.Types.ObjectId],
          ref: "File",
          default: [],
        },
      },
    ],
    description: { type: String },
    isActive: { type: Boolean },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    deletedAt: { type: Date },
    softDelete: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "development",
  },
);

const Development = mongoose.model<Development>("Development", developmentSchema);
export default Development;
