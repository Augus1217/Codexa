const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const CheckpointVerdictSchema = new Schema({
  checkpointId: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['CRITICAL', 'HIGH', 'NORMAL', 'OPTIONAL', 'Required', 'Suggested'], default: 'NORMAL' },
  status: { 
    type: String, 
    enum: ['VERIFIED', 'PARTIALLY_VERIFIED', 'NOT_ADDRESSED', 'UNVERIFIABLE', 'NEEDS_HUMAN_REVIEW'], 
    required: true 
  },
  confidence: { type: Number, min: 0, max: 1, default: 0.8 },
  reason: { type: String, required: true },
  supportingEvidence: [{ type: String }],
  contradictingEvidence: [{ type: String }],
  needsHumanReview: { type: Boolean, default: false }
}, { _id: false });

const VerificationResultSchema = new Schema({
  issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
  submissionId: { type: Schema.Types.ObjectId, ref: 'EvidenceSubmission', required: true },
  contractId: { type: Schema.Types.ObjectId, ref: 'VerificationContract', required: true },
  contractVersion: { type: Number, required: true },
  repositoryId: { type: Schema.Types.ObjectId, ref: 'Repository', required: true },
  
  inputHash: { type: String, required: false },
  policyVersion: { type: String, required: false },
  modelVersions: { type: Schema.Types.Mixed, required: false },
  evidenceFacts: [{ type: Schema.Types.Mixed }],
  
  status: {
    type: String,
    enum: ['VERIFIED', 'PARTIALLY_VERIFIED', 'NOT_VERIFIED', 'NEEDS_HUMAN_REVIEW', 'UNVERIFIABLE', 'FAILED'],
    required: true
  },
  confidence: { type: Number, min: 0, max: 1, default: 0.85 },
  summary: { type: String, required: true },

  // Multi-pass audit details
  pass1_intent: {
    status: { type: String, enum: ['PASSED', 'FAILED', 'PARTIAL', 'SKIPPED'], default: 'PASSED' },
    confidence: { type: Number, default: 0.9 },
    reason: { type: String, default: '' },
    relevantFiles: [{ type: String }],
    irrelevantFiles: [{ type: String }]
  },

  pass2_behavior: {
    summary: { type: String, default: '' }
  },

  pass3_adversarial: {
    skepticAgrees: { type: Boolean, default: true },
    challenges: [{ type: String }],
    skepticReasoning: { type: String, default: '' }
  },

  pass4_testReality: {
    testsAnalyzed: [{ type: String }],
    meaningfulTestFound: { type: Boolean, default: false },
    details: { type: String, default: '' }
  },

  pass5_consistency: {
    claimMatchesDiff: { type: Boolean, default: true },
    inconsistencies: [{ type: String }],
    notes: { type: String, default: '' }
  },

  pass6_scopeAndRegression: {
    scopeFlagged: { type: Boolean, default: false },
    unrelatedChanges: [{ type: String }],
    regressionRisks: [{ type: String }]
  },

  checkpointVerdicts: [CheckpointVerdictSchema],

  stats: {
    totalCheckpoints: { type: Number, default: 0 },
    verifiedCount: { type: Number, default: 0 },
    partialCount: { type: Number, default: 0 },
    notAddressedCount: { type: Number, default: 0 },
    needsReviewCount: { type: Number, default: 0 },
    unverifiableCount: { type: Number, default: 0 }
  },

  executedAt: { type: Date, default: Date.now }
}, { timestamps: true });

VerificationResultSchema.index({ issueId: 1, createdAt: -1 });
VerificationResultSchema.index({ submissionId: 1 }, { unique: true });

module.exports = mongoose.model("VerificationResult", VerificationResultSchema);
