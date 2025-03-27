import mongoose, { Schema, Document } from "mongoose";

export interface Development extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  revision: [
    {
      date: Date;
      description: string;
    },
  ];
  deliveryDate: [
    {
      date: Date;
      description: string;
    },
  ];
  dataPm: [
    {
      date: Date;
      description: string;
      userId: Schema.Types.ObjectId;
    },
  ];
  dataDs: [
    {
      date: Date;
      description: string;
      files: [Schema.Types.ObjectId];
      userId: Schema.Types.ObjectId;
    },
  ];
  dataQa: [
    {
      date: Date;
      description: string;
      userId: Schema.Types.ObjectId;
    },
  ];
  finalDesign: [
    {
      date: Date;
      description: string;
      files: [Schema.Types.ObjectId];
    },
  ];
  projectDelivery: [
    {
      date: Date;
      description: string;
      files: [Schema.Types.ObjectId];
    },
  ];
  description: string;
  isActive: boolean;
  project: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  softDelete: boolean;
}

const developmentSchema = new Schema<Development>(
  {
    name: {
      type: String,
      required: true,
    },
    revision: [
      {
        date: {
          type: Date,
          required: false,
        },
        description: {
          type: String,
          required: false,
        },
      },
    ],
    deliveryDate: [
      {
        date: {
          type: Date,
          required: false,
        },
        description: {
          type: String,
          required: false,
        },
      },
    ],
    dataPm: [
      {
        date: {
          type: Date,
          required: false,
        },
        description: {
          type: String,
          required: false,
        },
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: false,
        },
      },
    ],
    dataDs: [
      {
        date: {
          type: Date,
          required: false,
        },
        description: {
          type: String,
          required: false,
        },
        files: [
          {
            type: Schema.Types.ObjectId,
            ref: "File",
            required: false,
          },
        ],
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: false,
        },
      },
    ],
    dataQa: [
      {
        date: {
          type: Date,
          required: false,
        },
        description: {
          type: String,
          required: false,
        },
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: false,
        },
      },
    ],
    finalDesign: [
      {
        date: {
          type: Date,
          required: false,
        },
        description: {
          type: String,
          required: false,
        },
        files: [
          {
            type: Schema.Types.ObjectId,
            ref: "File",
            required: false,
          },
        ],
      },
    ],
    projectDelivery: [
      {
        date: {
          type: Date,
          required: false,
        },
        description: {
          type: String,
          required: false,
        },
        files: [
          {
            type: Schema.Types.ObjectId,
            ref: "File",
            required: false,
          },
        ],
      },
    ],
    description: {
      type: String,
      required: false,
    },
    isActive: {
      type: Boolean,
      required: false,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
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
    collection: "development",
  },
);

const Development = mongoose.model<Development>("Development", developmentSchema);
export default Development;
