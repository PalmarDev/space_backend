import mongoose, { Schema, Document } from "mongoose";

export interface Project extends Document {
  _id: Schema.Types.ObjectId;
  name: string;
  description: {
    name: string;
    type: string;
    extras: string[];
    areas: string[];
  };
  steps: [
    {
      step: string;
      information: [{ status: string; isComplete: boolean; updateAt: Date }];
      content: [{ file: string; text: string; date: Date }];
      isActive: boolean;
    },
  ];
  questionnaire: Schema.Types.ObjectId;
  purchase: Schema.Types.ObjectId;
  team: {
    pm: Schema.Types.ObjectId;
    ds: Schema.Types.ObjectId;
    qa: Schema.Types.ObjectId;
  };
  development: Schema.Types.ObjectId;
  isActive: boolean;
  deletedAt: Date;
  softDelete: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<Project>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      name: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        required: true,
      },
      extras: {
        type: [String],
        required: true,
      },
      areas: {
        type: [String],
        required: true,
      },
    },
    steps: [
      {
        step: {
          type: String,
          required: true,
        },
        information: [
          {
            status: {
              type: String,
            },
            isComplete: {
              type: Boolean,
            },
            updateAt: {
              type: Date,
              default: Date.now,
            },
          },
        ],
        content: [
          {
            file: {
              type: String,
            },
            text: {
              type: String,
            },
            date: {
              type: Date,
            },
          },
        ],
        isActive: {
          type: Boolean,
          required: true,
        },
      },
    ],
    questionnaire: {
      type: Schema.Types.ObjectId,
      ref: "Questionnaire",
      required: true,
    },
    purchase: {
      type: Schema.Types.ObjectId,
      ref: "Purchase",
      required: true,
    },
    team: {
      pm: {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
      ds: {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
      qa: {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    },
    development: {
      type: Schema.Types.ObjectId,
      ref: "Development",
    },
    isActive: {
      type: Boolean,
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
    collection: "project",
  },
);

const Project = mongoose.model<Project>("Project", projectSchema);

export default Project;
