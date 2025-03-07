import mongoose, { Schema, Document } from "mongoose";

interface User extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role: string;
  phone: string;
  picture: string;
  verified: boolean;
  isActive: boolean;
  softDelete: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const userSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: true,
      validate: /^[A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    lastname: {
      type: String,
      required: true,
      validate: /^[A-Za-zñÑáÁéÉíÍóÓúÚ\s]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      validate: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 256,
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
      required: true,
      enum: ["USER", "DS", "PM", "QA", "HR", "ADMIN"],
      default: "USER",
    },
    picture: {
      type: String,
      required: false,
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
    collection: "users",
    versionKey: false,
  },
);

export const User = mongoose.model<User>("User", userSchema);

export default User;
