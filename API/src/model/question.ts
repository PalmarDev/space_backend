import mongoose, { Schema, Document } from "mongoose";

export interface Question extends Document {
  _id: Schema.Types.ObjectId;
  quest: string; // Pregunta
  category: string; // Categoría (Frontyard, Backyard, etc.)
  type: string;
  notes: { note: string }[]; // Nota adicional
  selecteds: { selected: string }[]; // Si es una pregunta con selección
  select: boolean;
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
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    type: {
      type: String,
      required: true,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    notes: [
      {
        note: {
          type: String,
          match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
        },
      },
    ],
    selecteds: [
      {
        selected: {
          type: String,
          match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
        },
      },
    ],
    select: {
      type: Boolean,
      default: false,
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
  }
);

const Question = mongoose.model<Question>("Question", questionSchema);

export default Question;
