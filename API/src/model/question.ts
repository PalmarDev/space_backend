import mongoose, { Schema, Document } from "mongoose";

export interface Question extends Document {
  _id: Schema.Types.ObjectId;
  text: string;
  img?: string;
  buttonText?: string;
  options?: {
    id: string;
    name: string;
    img?: string;
    detail?: string;
  }[];
  note?: boolean;
  things?: { text: string }[];
  people?: number;
  images?: string[]; // <-- Asegurar que existe esta propiedad
  files?: string[]; // <-- Asegurar que existe esta propiedad
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  softDelete: boolean;
}

const questionSchema = new Schema<Question>(
  {
    text: {
      type: String,
      required: true,
      match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    img: {
      type: String,
      default: "",
    },
    buttonText: {
      type: String,
      default: "",
    },
    options: [
      {
        id: { type: String, required: false },
        name: { type: String, required: false },
        img: { type: String, default: "" },
        detail: { type: String, default: "" },
      },
    ],
    note: {
      type: Boolean,
      default: false,
    },
    things: [
      {
        text: {
          type: String,
          match: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
        },
      },
    ],
    people: {
      type: Number,
      default: null,
    },
    images: {
      type: [String], // <-- Agregar esta propiedad en el esquema
      default: [],
    },
    files: {
      type: [String], // <-- Agregar esta propiedad en el esquema
      default: [],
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
    collection: "question",
  },
);

const Question = mongoose.model<Question>("Question", questionSchema);

export default Question;
