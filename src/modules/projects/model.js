import mongoose from "mongoose";
import {
  PROJECT_TYPES,
  PROJECT_STATE,
  PROJECT_STATUS,
} from "../../constants/index.js";

const MessageSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
    },
    visibility: {
      type: String,
      required: true,
    },
    file_ids: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "File",
      default: [],
    },
    edited: {
      type: Boolean,
      default: false,
    },
    content: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const TagSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
});

const ProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    shortDescription: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    urgency: {
      type: String,
      required: true,
    },
    project_type: {
      type: String,
      enum: Object.values(PROJECT_TYPES),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(PROJECT_STATUS),
      required: true,
    },
    state: {
      type: String,
      enum: Object.values(PROJECT_STATE),
      required: true,
    },
    estimatesCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    is_favorite: {
      type: Boolean,
      default: false,
    },

    is_published_for_all: {
      type: Boolean,
      default: false,
    },
    preferred_contractors: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    hired_contractors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: [],
      },
    ],

    category: {
      type: String,
      required: false,
    },
    messages: {
      type: [MessageSchema],
      default: [],
    },
    tags: {
      type: [TagSchema],
      default: [],
    },
    file_ids: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "File",
      default: [],
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    referralId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Referral",
      default: null,
      index: true,
    },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

export const ProjectModel = mongoose.model("Project", ProjectSchema);
