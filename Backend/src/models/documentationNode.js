const mongoose = require("mongoose");
const { Schema } = mongoose;

const documentationNodeSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "DocumentationNode",
      default: null,
      index: true
    },
    type: {
      type: String,
      enum: ["folder", "document"],
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    path: {
      type: String,
      default: ""
    },
    position: {
      type: Number,
      default: 0
    },
    content: {
      type: String,
      default: ""
    },
    currentRevision: {
      type: Number,
      default: 0
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Prevent duplicate siblings
documentationNodeSchema.index({ projectId: 1, parentId: 1, name: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

// Ensure predictable path queries
documentationNodeSchema.index({ projectId: 1, path: 1, deletedAt: 1 });

module.exports = mongoose.model("DocumentationNode", documentationNodeSchema, "DocumentationNodes");
