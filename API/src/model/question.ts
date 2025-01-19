import mongoose, { Schema, Document } from "mongoose";

export interface Question extends Document {
  _id: Schema.Types.ObjectId;
  text: string;
  options: [
    {
      option: {
        name: string;
        image: string;
        description: string;
      };
    },
  ];
  selection: string;
  note: string;
  things: [
    {
      text1: string;
    },
  ];
  people: number;
  images: [
    {
      image: string;
    },
  ];
  files: [
    {
      file: string;
    },
  ];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const questionSchema = new Schema<Question>(
  {
    text: {
      type: String,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    options: [
      {
        option: {
          name: {
            type: String,
            validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
          },
          image: {
            type: String,
          },
          description: {
            type: String,
            validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
          },
        },
      },
    ],
    selection: {
      type: String,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    note: {
      type: String,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    things: [
      {
        text1: {
          type: String,
          validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
        },
      },
    ],
    people: {
      type: Number,
    },
    images: [
      {
        image: {
          type: String,
        },
      },
    ],
    files: [
      {
        file: {
          type: String,
        },
      },
    ],
    isActive: {
      type: Boolean,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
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
    collection: "question",
  },
);

const Question = mongoose.model<Question>("Question", questionSchema);

export default Question;
