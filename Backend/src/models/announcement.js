const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const AnnouncementSchema = new Schema(
  {
    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      required: true,
      index: true,
    },
    scope: {
      type: String,
      enum: ["TEAM", "PROJECT"],
      required: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      index: true,
      // Required only if scope is PROJECT
      validate: {
        validator: function (v) {
          if (this.scope === "PROJECT") return v != null;
          return true;
        },
        message: "projectId is required when scope is PROJECT",
      }
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
    type: {
      type: String,
      enum: ["ANNOUNCEMENT", "POLL"],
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

// Indexes for efficient querying
AnnouncementSchema.index({ teamId: 1, scope: 1 });
AnnouncementSchema.index({ teamId: 1, projectId: 1 });
AnnouncementSchema.index({ publishedAt: -1 });

module.exports = mongoose.model("Announcement", AnnouncementSchema);
