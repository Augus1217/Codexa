const crypto = require("crypto");

/**
 * Severity mapping from various scanner formats to our unified scale.
 */
const SEVERITY_MAP = {
  // Semgrep
  ERROR: "high",
  WARNING: "medium",
  INFO: "low",
  // Gitleaks
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
  // ESLint
  2: "medium",  // error
  1: "low",     // warning
  // OSV
  MODERATE: "medium",
  // Generic
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low",
  informational: "informational",
  info: "informational"
};

/**
 * Normalize severity string to our enum values.
 */
function normalizeSeverity(raw) {
  if (!raw) return "medium";
  const key = String(raw).toUpperCase();
  return SEVERITY_MAP[key] || SEVERITY_MAP[raw] || "medium";
}

/**
 * Generate a stable fingerprint for deduplication.
 * Uses ruleId + filePath + startLine + scanner as the dedup key.
 */
function generateFingerprint(finding) {
  const data = [
    finding.ruleId || "",
    finding.filePath || "",
    String(finding.startLine || ""),
    finding.scanner || "",
    finding.title || ""
  ].join("||");
  return crypto.createHash("sha256").update(data).digest("hex").slice(0, 32);
}

/**
 * Normalize a raw scanner finding into our unified schema.
 */
function normalizeFinding(raw, scanner) {
  const finding = {
    title: raw.title || raw.message || raw.ruleId || "Unknown Issue",
    description: raw.description || raw.message || "",
    severity: normalizeSeverity(raw.severity || raw.level),
    confidence: raw.confidence || "medium",
    filePath: raw.filePath || raw.file || raw.location?.file || "",
    startLine: raw.startLine || raw.line || raw.location?.startLine || null,
    endLine: raw.endLine || raw.endLine || raw.location?.endLine || null,
    codeSnippet: raw.codeSnippet || raw.snippet || raw.extra?.lines || null,
    evidence: raw.evidence || raw.match || null,
    impact: raw.impact || null,
    suggestedFix: raw.suggestedFix || raw.fix || null,
    fixDiff: raw.fixDiff || null,
    cweId: raw.cweId || raw.cwe || null,
    owaspCategory: raw.owaspCategory || raw.owasp || null,
    ruleId: raw.ruleId || raw.rule || raw.check_id || null,
    scanner: scanner,
    verification: "scanner_detected",
    reachability: raw.reachability || "unknown"
  };

  finding.fingerprint = generateFingerprint(finding);
  return finding;
}

/**
 * Deduplicate findings by fingerprint.
 * When duplicates exist, keep the one with highest severity.
 */
function deduplicateFindings(findings) {
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, informational: 4 };
  const map = new Map();

  for (const f of findings) {
    const existing = map.get(f.fingerprint);
    if (!existing || (severityOrder[f.severity] || 4) < (severityOrder[existing.severity] || 4)) {
      map.set(f.fingerprint, f);
    }
  }

  return Array.from(map.values());
}

/**
 * Sort findings by severity (critical first) then confidence.
 */
function rankFindings(findings) {
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, informational: 4 };
  const confidenceOrder = { high: 0, medium: 1, low: 2 };

  return findings.sort((a, b) => {
    const sevDiff = (severityOrder[a.severity] || 4) - (severityOrder[b.severity] || 4);
    if (sevDiff !== 0) return sevDiff;
    return (confidenceOrder[a.confidence] || 2) - (confidenceOrder[b.confidence] || 2);
  });
}

/**
 * Compute summary counts from findings.
 */
function computeSummary(findings) {
  const summary = { total: findings.length, critical: 0, high: 0, medium: 0, low: 0, informational: 0 };
  for (const f of findings) {
    if (summary[f.severity] !== undefined) summary[f.severity]++;
  }
  return summary;
}

module.exports = {
  normalizeSeverity,
  generateFingerprint,
  normalizeFinding,
  deduplicateFindings,
  rankFindings,
  computeSummary
};
