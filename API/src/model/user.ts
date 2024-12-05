import mongoose, { Schema, Document } from "mongoose";

interface User extends Document {
  _id: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role: string;
  phone: string;
  picture: string;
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
      validate: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      validate: /^[0-9/+-/#]{18}$/,
    },
    role: {
      type: String,
      required: true,
      enum: ["user", "ds", "pm", "qa", "hr", "admin"],
      default: "user",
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
