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
  role: string;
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
      minlength: 2,
      maxlength: 256,
      validate: /^[A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    lastname: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 256,
      validate: /^[A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      validate: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 256,
      validate: /^(?=.*[A-Z])(?=.*\d)[0-9A-Za-z._$*]{8,}$/,
    },
    phone: {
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
    skype: {
      type: String,
      unique: true,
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
    role: {
      type: String,
      default: "CUSTOMER",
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
