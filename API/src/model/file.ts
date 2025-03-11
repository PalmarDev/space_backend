import mongoose, { Schema, Document } from "mongoose";

export interface File extends Document {
  path: string;
  filename: string;
  originalname: string;
  project: Schema.Types.ObjectId;
  category: string;
  softDelete: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const fileSchema = new Schema<File>(
  {
    path: { type: String, required: true },
    filename: { type: String, required: true },
    originalname: { type: String, required: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    category: { type: String, required: true },
    softDelete: { type: Boolean, default: false },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "files", // Corregido el nombre de la colección
  },
);

const File = mongoose.model<File>("File", fileSchema);

export default File;
