const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// ─── Evidence Reference Schema (structured, traceable) ─────────────────────
const EvidenceRefSchema = new Schema({
  type: { type: String, enum: ['file', 'diff', 'commit', 'test', 'log', 'metadata'], default: 'file' },
  reference: { type: String, required: true },
  location: { type: String, default: '' }
}, { _id: false });

// ─── Checkpoint Verdict Schema (backward-compatible + three-agent fields) ──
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
  needsHumanReview: { type: Boolean, default: false },
  // Three-agent fields
  claimantSatisfied: { type: Boolean, default: null },
  claimantSummary: { type: String, default: '' },
  skepticDisputed: { type: Boolean, default: null },
  skepticSummary: { type: String, default: '' },
  judgeDecision: { type: String, enum: ['Satisfied', 'Not Satisfied', 'Uncertain', null], default: null },
  judgeReasoning: { type: String, default: '' },
  resolvedByEvidence: { type: Boolean, default: null }
}, { _id: false });

// ─── Agent Observability Schema ────────────────────────────────────────────
const AgentObservabilitySchema = new Schema({
  agent: { type: String, required: true },
  model: { type: String, default: '' },
  startTime: { type: String, default: '' },
  endTime: { type: String, default: '' },
  durationMs: { type: Number, default: 0 },
  success: { type: Boolean, default: false },
  schemaValid: { type: Boolean, default: null },
  error: { type: String, default: null },
  retryCount: { type: Number, default: 0 }
}, { _id: false });

// ─── Quality Metrics Schema ────────────────────────────────────────────────
const QualityMetricsSchema = new Schema({
  claimant_contract_items_satisfied: { type: Number, default: 0 },
  skeptic_contract_items_disputed: { type: Number, default: 0 },
  judge_items_verified: { type: Number, default: 0 },
  judge_items_rejected: { type: Number, default: 0 },
  judge_items_uncertain: { type: Number, default: 0 },
  claimant_skeptic_agreement_rate: { type: Number, default: 0 },
  number_of_blocking_issues: { type: Number, default: 0 },
  human_review_required: { type: Boolean, default: false },
  final_confidence: { type: Number, default: 0 },
  agent_failure_count: { type: Number, default: 0 }
}, { _id: false });

// ─── Diff Handling Info Schema ─────────────────────────────────────────────
const DiffHandlingSchema = new Schema({
  threshold: { type: Number, default: 0 },
  chunking_occurred: { type: Boolean, default: false },
  files_chunked: [{ type: String }],
  files_summarized: [{ type: String }],
  evidence_omitted: { type: Boolean, default: false },
  total_diff_chars: { type: Number, default: 0 }
}, { _id: false });

// ─── Human Review Decision Schema ──────────────────────────────────────────
const HumanReviewDecisionSchema = new Schema({
  reviewerId: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  action: { type: String, enum: ['APPROVE', 'OVERRIDE_REJECT'], required: true },
  justification: { type: String, required: true, minlength: 10 },
  decidedAt: { type: Date, default: Date.now },
  previousAutomatedVerdict: { type: String }
}, { _id: false });

// ─── Main Verification Result Schema ───────────────────────────────────────
const VerificationResultSchema = new Schema({
  issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
  submissionId: { type: Schema.Types.ObjectId, ref: 'EvidenceSubmission', required: true },
  contractId: { type: Schema.Types.ObjectId, ref: 'VerificationContract', required: true },
  contractVersion: { type: Number, required: true },
  repositoryId: { type: Schema.Types.ObjectId, ref: 'Repository', required: true },
  
  // Run identification
  verificationRunId: { type: String, required: false },
  inputHash: { type: String, required: false },
  policyVersion: { type: String, required: false },
  
  // Model and prompt versions
  modelVersions: { type: Schema.Types.Mixed, required: false },
  promptVersions: {
    claimant: { type: String, default: null },
    skeptic: { type: String, default: null },
    judge: { type: String, default: null },
    diagnostician: { type: String, default: null }
  },
  
  // Deterministic facts
  evidenceFacts: { type: Schema.Types.Mixed, default: null },
  rawAgentPayload: { type: Schema.Types.Mixed, default: null },
  
  // Core verdict
  status: {
    type: String,
    enum: ['VERIFIED', 'PARTIALLY_VERIFIED', 'NOT_VERIFIED', 'NEEDS_HUMAN_REVIEW', 'UNVERIFIABLE', 'FAILED'],
    required: true
  },
  verdict: { type: String, enum: ['Verified', 'Rejected', 'Needs Human Review', null], default: null },
  confidence: { type: Number, min: 0, max: 1, default: 0.85 },
  confidenceReason: { type: String, default: '' },
  summary: { type: String, required: true },

  // ─── Four-agent full outputs (immutable audit trail) ────────────────
  claimantAnalysis: { type: Schema.Types.Mixed, default: null },
  skepticAnalysis: { type: Schema.Types.Mixed, default: null },
  judgeVerdict: { type: Schema.Types.Mixed, default: null },
  diagnosticianAnalysis: { type: Schema.Types.Mixed, default: null },

  // ─── Backward-compatible multi-pass audit details ────────────────────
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

  // Checkpoint verdicts (enhanced with three-agent fields)
  checkpointVerdicts: [CheckpointVerdictSchema],

  // Stats
  stats: {
    totalCheckpoints: { type: Number, default: 0 },
    verifiedCount: { type: Number, default: 0 },
    partialCount: { type: Number, default: 0 },
    notAddressedCount: { type: Number, default: 0 },
    needsReviewCount: { type: Number, default: 0 },
    unverifiableCount: { type: Number, default: 0 }
  },

  // Quality metrics
  qualityMetrics: QualityMetricsSchema,

  // Observability
  agentObservability: [AgentObservabilitySchema],
  pipelineDurationMs: { type: Number, default: 0 },

  // Diff handling info
  diffHandling: DiffHandlingSchema,

  // Blocking issues
  blockingIssues: [{ type: String }],
  humanReviewRequired: { type: Boolean, default: false },

  // Human review decision (Phase 2 Section 7.2)
  humanReviewDecision: HumanReviewDecisionSchema,
  finalStatus: {
    type: String,
    enum: ['VERIFIED', 'NOT_VERIFIED', 'NEEDS_HUMAN_REVIEW', 'HUMAN_APPROVED', 'HUMAN_REJECTED', null],
    default: null
  },

  executedAt: { type: Date, default: Date.now }
}, { timestamps: true });

VerificationResultSchema.index({ issueId: 1, createdAt: -1 });
VerificationResultSchema.index({ submissionId: 1 }, { unique: true });
VerificationResultSchema.index({ verificationRunId: 1 });
VerificationResultSchema.index({ 'humanReviewRequired': 1, 'humanReviewDecision': 1 });

module.exports = mongoose.model("VerificationResult", VerificationResultSchema);
