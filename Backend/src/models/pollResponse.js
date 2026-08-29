const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PollResponseSchema = new Schema(
  {
    communicationId: {
      type: Schema.Types.ObjectId,
      ref: "ProjectCommunication",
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
        type: Schema.Types.ObjectId, // Refers to the option _id in ProjectCommunication.poll.options
        required: true,
      }
    ]
  },
  {
    timestamps: true,
  }
);

// Ensure a user can only vote once per poll
PollResponseSchema.index({ communicationId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("PollResponse", PollResponseSchema);
