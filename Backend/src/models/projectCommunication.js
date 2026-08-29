const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ProjectCommunicationSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
    type: {
      type: String,
      enum: ["ANNOUNCEMENT", "POLL", "RICH_MESSAGE"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    attachments: [
      {
        url: String,
        type: { type: String },
        name: String,
      },
    ],
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "PUBLISHED",
    },
    pinned: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    poll: {
      question: { type: String },
      options: [
        {
          _id: { type: Schema.Types.ObjectId, auto: true },
          text: { type: String },
        },
      ],
      multipleChoice: { type: Boolean, default: false },
      closesAt: { type: Date },
      isClosed: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ProjectCommunication", ProjectCommunicationSchema);
