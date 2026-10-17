const mongoose = require("mongoose");
const crypto = require("crypto");
const Schema = mongoose.Schema;

const ScanFindingSchema = new Schema({
  // Link to scan
  scanId: { type: Schema.Types.ObjectId, ref: "RepoScan", required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },

  // Stable fingerprint for dedup across scans
  fingerprint: { type: String, required: true, index: true },

  // Issue details
  title: { type: String, required: true },
  description: { type: String, default: "" },

  // Severity & confidence
  severity: {
    type: String,
    enum: ["critical", "high", "medium", "low", "informational"],
    required: true
  },
  confidence: {
    type: String,
    enum: ["high", "medium", "low"],
    default: "medium"
  },

  // Location
  filePath: { type: String, required: true },
  startLine: { type: Number, default: null },
  endLine: { type: Number, default: null },

  // Evidence
  codeSnippet: { type: String, default: null },
  evidence: { type: String, default: null },

  // Impact & fix
  impact: { type: String, default: null },
  suggestedFix: { type: String, default: null },
  fixDiff: { type: String, default: null },

  // Classification
  cweId: { type: String, default: null },
  owaspCategory: { type: String, default: null },
  ruleId: { type: String, default: null },

  // Provenance
  scanner: { type: String, required: true }, // semgrep, gitleaks, eslint, osv-scanner
  verification: {
    type: String,
    enum: ["scanner_detected", "ai_confirmed", "ai_disputed", "needs_review"],
    default: "scanner_detected"
  },

  // Developer actions
  status: {
    type: String,
    enum: ["open", "ignored", "false_positive", "fixed"],
    default: "open"
  },
  dismissReason: { type: String, default: null },
  dismissedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  dismissedAt: { type: Date, default: null },

  // AI triage data
  aiExplanation: { type: String, default: null },
  aiConfidence: { type: Number, default: null }, // 0-1

  // Reachability
  reachability: {
    type: String,
    enum: ["reachable", "unreachable", "unknown"],
    default: "unknown"
  }
}, { timestamps: true });

// Compound index for finding dedup
ScanFindingSchema.index({ scanId: 1, fingerprint: 1 }, { unique: true });
ScanFindingSchema.index({ userId: 1, status: 1 });
ScanFindingSchema.index({ severity: 1 });

/**
 * Generate a stable fingerprint from finding properties.
 * Used to identify recurring findings across scans.
 */
ScanFindingSchema.statics.generateFingerprint = function (finding) {
  const data = [
    finding.ruleId || "",
    finding.filePath || "",
    String(finding.startLine || ""),
    finding.scanner || "",
    finding.title || ""
  ].join("||");
  return crypto.createHash("sha256").update(data).digest("hex").slice(0, 32);
};

module.exports = mongoose.model("ScanFinding", ScanFindingSchema);
