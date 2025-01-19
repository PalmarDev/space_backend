import mongoose, { Schema, Document } from "mongoose";

export interface Development extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  revision: [{}];
  deliveryDate: [{}];
  dataPm: [{}];
  dataDs: [{}];
  dataQa: [{}];
  finalDesign: [{}];
  projectDelivery: [{}];
  description: string;
  isActive: boolean;
  project: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}
