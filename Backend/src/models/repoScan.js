const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const toolResultSchema = new Schema({
  tool: { type: String, required: true }, // semgrep, gitleaks, eslint, osv-scanner
  status: {
    type: String,
    enum: ["pending", "running", "completed", "failed", "skipped"],
    default: "pending"
  },
  findingsCount: { type: Number, default: 0 },
  duration: { type: Number, default: null }, // ms
  error: { type: String, default: null },
  version: { type: String, default: null }
}, { _id: false });

const scanStageSchema = new Schema({
  name: {
    type: String,
    enum: ["preparing", "detecting", "scanning", "normalizing", "triaging", "finalizing"],
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "running", "completed", "failed", "skipped"],
    default: "pending"
  },
  startedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  message: { type: String, default: null }
}, { _id: false });

const RepoScanSchema = new Schema({
  // Ownership / authorization
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  teamId: { type: Schema.Types.ObjectId, ref: "Team", default: null },
  projectId: { type: Schema.Types.ObjectId, ref: "Project", default: null },

  // Repository info
  repositoryId: { type: Schema.Types.ObjectId, ref: "Repository", default: null },
  repoOwner: { type: String, required: true, trim: true },
  repoName: { type: String, required: true, trim: true },
  branch: { type: String, default: "main", trim: true },
  commitSha: { type: String, default: null, trim: true },
  installationId: { type: Number, default: null },

  // Scan lifecycle
  status: {
    type: String,
    enum: ["queued", "running", "completed", "failed", "cancelled"],
    default: "queued"
  },
  stages: [scanStageSchema],
  toolResults: [toolResultSchema],

  // Detected info
  languages: [{ type: String }],
  frameworks: [{ type: String }],

  // Summary
  summary: {
    total: { type: Number, default: 0 },
    critical: { type: Number, default: 0 },
    high: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    low: { type: Number, default: 0 },
    informational: { type: Number, default: 0 }
  },

  // Timing
  startedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  duration: { type: Number, default: null }, // total ms

  // AI triage
  aiTriageEnabled: { type: Boolean, default: false },

  // Caching
  contentHash: { type: String, default: null },

  // Error info
  error: { type: String, default: null }
}, { timestamps: true });

RepoScanSchema.index({ userId: 1, createdAt: -1 });
RepoScanSchema.index({ repositoryId: 1, createdAt: -1 });
RepoScanSchema.index({ status: 1 });
RepoScanSchema.index({ contentHash: 1 });

module.exports = mongoose.model("RepoScan", RepoScanSchema);
