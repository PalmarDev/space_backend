import mongoose, { Schema, Document } from "mongoose";

interface Session extends Document {
  _id: Schema.Types.ObjectId;
  token: {
    node: string; // Token para NodeJS
    next?: string; // Token para NextAuth
  };
  userId?: Schema.Types.ObjectId;
  customerId?: Schema.Types.ObjectId;
  role?: string;
  createdAt: Date;
  updatedAt: Date;
  expiretAt: Date;
  ubication: {
    ipAddress: string;
    userAgent: string;
    geolocation: string;
  };
}

const sessionSchema = new Schema<Session>(
  {
    token: {
      type: {
        node: { type: String, required: true },
        next: { type: String, required: false },
      },
      required: true,
    },
    // ...el resto de campos se mantiene igual
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: false,
    },
    role: {
      type: String,
      required: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    expiretAt: {
      type: Date,
      default: () => Date.now() + 1000 * 60 * 60 * 24,
    },
    ubication: {
      ipAddress: String,
      userAgent: String,
      geolocation: String,
    },
  },
  {
    timestamps: false,
    versionKey: false,
    collection: "session",
  },
);

const Session = mongoose.model<Session>("Session", sessionSchema);

export default Session;
