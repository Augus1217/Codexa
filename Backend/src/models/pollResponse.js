const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PollResponseSchema = new Schema(
  {
    announcementId: {
      type: Schema.Types.ObjectId,
      ref: "Announcement",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
    selectedOptions: [
      {
        type: Schema.Types.ObjectId, // Refers to the option _id in Announcement.poll.options
        required: true,
      }
    ]
  },
  {
    timestamps: true,
  }
);

// Ensure a user can only vote once per poll
PollResponseSchema.index({ announcementId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("PollResponse", PollResponseSchema);
