const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ProjectNotificationSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "PROJECT_ANNOUNCEMENT",
        "PROJECT_POLL",
        "ISSUE_VERIFIED",
        "ISSUE_PARTIALLY_VERIFIED",
        "ISSUE_REQUIRES_REVIEW",
        "ISSUE_NOT_VERIFIED",
        "EVIDENCE_SUBMITTED",
        "VERIFICATION_COMPLETED",
        "HUMAN_REVIEW_REQUESTED",
        "PROJECT_MEMBER_ADDED",
        "PROJECT_MEMBER_REMOVED",
        "PROJECT_MENTION",
        "ISSUE_MENTION",
        "PR_ACTIVITY"
      ],
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
    },
    entityType: {
      type: String, // e.g. "issue", "verification", "announcement", "poll"
    },
    entityId: {
      type: Schema.Types.ObjectId, // ID of the related entity
    },
    actionUrl: {
      type: String, // Deep link to the source
    },
    priority: {
      type: String,
      enum: ["NORMAL", "IMPORTANT", "ACTION_REQUIRED"],
      default: "NORMAL",
    },
    metadata: {
      type: Schema.Types.Mixed, // Any additional context (e.g. checkpoints verified)
    },
    readAt: {
      type: Date,
      default: null,
    },
    dedupeKey: {
      type: String,
      index: { unique: true, sparse: true }, // Prevents duplicate notifications from retries
    }
  },
  {
    timestamps: true,
  }
);

// Index to quickly fetch unread notifications for a user in a project
ProjectNotificationSchema.index({ projectId: 1, recipientId: 1, readAt: 1 });

module.exports = mongoose.model("ProjectNotification", ProjectNotificationSchema);
