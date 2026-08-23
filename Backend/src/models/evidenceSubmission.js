const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const EvidenceSubmissionSchema = new Schema({
  issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
  contractId: { type: Schema.Types.ObjectId, ref: 'VerificationContract', required: true },
  contractVersion: { type: Number, required: true },
  submittedBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  repositoryId: { type: Schema.Types.ObjectId, ref: 'Repository', required: true },
  artifacts: [{
    type: { type: String, enum: ['commit'], required: true },
    sha: { type: String, required: true },
    repositoryId: { type: Schema.Types.ObjectId, ref: 'Repository' }
  }],
  status: {
    type: String,
    enum: [
      'DRAFT', 'SUBMITTED', 'QUEUED', 'ANALYZING',
      'VERIFIED', 'PARTIALLY_VERIFIED', 'FAILED',
      'NEEDS_REVIEW', 'CANCELLED', 'STALE'
    ],
    default: 'SUBMITTED'
  },
  verificationRunId: { type: String, default: null },
  notes: { type: String, maxlength: 2000, default: '' }
}, { timestamps: true });

EvidenceSubmissionSchema.index({ issueId: 1, createdAt: -1 });

module.exports = mongoose.model("EvidenceSubmission", EvidenceSubmissionSchema);
