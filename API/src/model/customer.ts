import mongoose, { Schema, Document } from "mongoose";

export interface User extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  lastname: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: [string, string];
  skype: string;
  address: string;
  birthdate: Date;
  verified: boolean;
  isActive: boolean;
  softDelete: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const customerSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 256,
      validate: /^[A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    lastname: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 256,
      validate: /^[A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      validate: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 256,
    },
    phone: [
      {
        areaCode: {
          type: String,
          required: true,
          validate: /^[0-9+]+$/,
        },
        number: {
          type: String,
          required: true,
          validate: /^[0-9]+$/,
        },
      },
    ],
    skype: {
      type: String,
      required: true,
      unique: true,
      validate: /^[0-9/+#a-zA-ZáéíóúñÑ]+$/,
    },
    address: {
      type: String,
      required: true,
      validate: /^[0-9A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    birthdate: {
      type: Date,
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    softDelete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "customers",
  },
);

const Customer = mongoose.model<User>("Customer", customerSchema);

export default Customer;
