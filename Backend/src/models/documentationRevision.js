const mongoose = require("mongoose");
const { Schema } = mongoose;

const documentationRevisionSchema = new Schema(
  {
    documentId: {
      type: Schema.Types.ObjectId,
      ref: "DocumentationNode",
      required: true,
      index: true
    },
    revisionNumber: {
      type: Number,
      required: true
    },
    content: {
      type: String,
      default: ""
    },
    summary: {
      type: String,
      maxlength: 255
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true
    }
  },
  { timestamps: true }
);

// Prevent duplicate revision numbers per document
documentationRevisionSchema.index({ documentId: 1, revisionNumber: 1 }, { unique: true });

module.exports = mongoose.model("DocumentationRevision", documentationRevisionSchema, "DocumentationRevisions");
