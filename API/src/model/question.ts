import mongoose, { Schema, Document } from "mongoose";

export interface Question extends Document {
  _id: Schema.Types.ObjectId;
  quest: string; // Pregunta
  category: string; // Categoría (Frontyard, Backyard, etc.)
  text: string; // Texto adicional
  note: boolean; // Nota adicional
  select: boolean; // Si es una pregunta con selección
  people: number; // Número de personas asociadas
  files: string[]; // Archivos subidos por el cliente
  softDelete: boolean; // Para manejo de eliminación suave
  deletedAt?: Date; // Fecha de eliminación
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<Question>(
  {
    quest: {
      type: String,
      required: true,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    category: {
      type: String,
      required: true,
      enum: ["Frontyard", "Backyard", "General", "Extras"],
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    text: {
      type: String,
      required: true,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    note: {
      type: Boolean,
      default: false,
    },
    select: {
      type: Boolean,
    },
    people: {
      type: Number,
      default: 0,
    },
    files: {
      type: [String], // Archivos asociados a la pregunta
      default: [],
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
    collection: "question",
  },
);

const Question = mongoose.model<Question>("Question", questionSchema);

export default Question;
