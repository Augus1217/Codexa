const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const EvidenceSubmissionSchema = new Schema({
  issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
  contractId: { type: Schema.Types.ObjectId, ref: 'VerificationContract', required: true },
  contractVersion: { type: Number, required: true },
  submittedBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  repositoryId: { type: Schema.Types.ObjectId, ref: 'Repository', required: true },
  artifacts: [{
    type: { type: String, enum: ['commit'], required: true, default: 'commit' },
    sha: { type: String, required: true },
    repositoryId: { type: Schema.Types.ObjectId, ref: 'Repository' },
    parentSha: { type: String, default: null }
  }],
  status: {
    type: String,
    enum: [
      'DRAFT',
      'SUBMITTED',
      'QUEUED',
      'COLLECTING_EVIDENCE',
      'ANALYZING',
      'VERIFIED',
      'PARTIALLY_VERIFIED',
      'NOT_VERIFIED',
      'NEEDS_HUMAN_REVIEW',
      'UNVERIFIABLE',
      'STALE',
      'FAILED',
      'CANCELLED'
    ],
    default: 'SUBMITTED'
  },
  evidencePackage: { type: Schema.Types.Mixed, default: null },
  verificationResultId: { type: Schema.Types.ObjectId, ref: 'VerificationResult', default: null },
  verificationRunId: { type: String, default: null },
  inputHash: { type: String, default: null },
  snapshot: { type: Schema.Types.Mixed, default: null },
  notes: { type: String, maxlength: 2000, default: '' },
  verdictSummary: {
    overallStatus: { type: String, default: null },
    confidence: { type: Number, default: 0 },
    totalCheckpoints: { type: Number, default: 0 },
    verifiedCount: { type: Number, default: 0 },
    summary: { type: String, default: '' }
  }
}, { timestamps: true });

EvidenceSubmissionSchema.index({ issueId: 1, createdAt: -1 });
EvidenceSubmissionSchema.index({ contractId: 1, contractVersion: 1 });

module.exports = mongoose.model("EvidenceSubmission", EvidenceSubmissionSchema);
