import mongoose, { Schema, Document } from "mongoose";

interface Session extends Document {
  _id: Schema.Types.ObjectId;
  token: string;
  userId: string;
  customerId: string;
  createdAt: Date;
  updatedAt: Date;
  expiretAt: Date;
  ubication: {
    ipAddress: string;
    userAgent: string;
  };
}

const sessionSchema = new Schema<Session>(
  {
    token: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: false,
    },
    customerId: {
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
