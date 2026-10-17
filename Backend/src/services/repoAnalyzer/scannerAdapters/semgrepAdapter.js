const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const { normalizeFinding } = require("../findingNormalizer");

const SCANNER_NAME = "semgrep";
const TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OUTPUT_SIZE = 50 * 1024 * 1024; // 50 MB

/**
 * CWE mapping for common semgrep rule patterns.
 */
const CWE_MAP = {
  "sql-injection": "CWE-89",
  "xss": "CWE-79",
  "command-injection": "CWE-78",
  "path-traversal": "CWE-22",
  "ssrf": "CWE-918",
  "open-redirect": "CWE-601",
  "deserialization": "CWE-502",
  "xxe": "CWE-611",
  "hardcoded-secret": "CWE-798",
  "insecure-hash": "CWE-328",
  "weak-crypto": "CWE-327"
};

const OWASP_MAP = {
  "CWE-89": "A03:2021 Injection",
  "CWE-79": "A03:2021 Injection",
  "CWE-78": "A03:2021 Injection",
  "CWE-22": "A01:2021 Broken Access Control",
  "CWE-918": "A10:2021 SSRF",
  "CWE-601": "A01:2021 Broken Access Control",
  "CWE-502": "A08:2021 Software and Data Integrity Failures",
  "CWE-611": "A05:2021 Security Misconfiguration",
  "CWE-798": "A07:2021 Identification and Authentication Failures",
  "CWE-328": "A02:2021 Cryptographic Failures",
  "CWE-327": "A02:2021 Cryptographic Failures"
};

/**
 * Infer CWE from semgrep rule ID patterns.
 */
function inferCwe(ruleId) {
  if (!ruleId) return null;
  const lower = ruleId.toLowerCase();
  for (const [pattern, cwe] of Object.entries(CWE_MAP)) {
    if (lower.includes(pattern)) return cwe;
  }
  return null;
}

/**
 * Run Semgrep on a directory and return normalized findings.
 * @param {string} targetDir - Path to the repository directory to scan
 * @returns {Promise<{findings: Array, error: string|null, version: string|null}>}
 */
async function runSemgrep(targetDir) {
  // Check if semgrep is available
  const semgrepAvailable = await checkSemgrepAvailable();
  if (!semgrepAvailable) {
    return {
      findings: [],
      error: "semgrep is not installed or not in PATH",
      version: null,
      status: "skipped"
    };
  }

  const version = await getSemgrepVersion();

  return new Promise((resolve) => {
    const args = [
      "scan",
      "--config", "auto",
      "--json",
      "--no-git",
      "--timeout", "300",
      "--max-target-bytes", "1000000",
      targetDir
    ];

    const child = execFile("semgrep", args, {
      timeout: TIMEOUT_MS,
      maxBuffer: MAX_OUTPUT_SIZE,
      env: {
        ...process.env,
        SEMGREP_SEND_METRICS: "off",
        SEMGREP_ENABLE_VERSION_CHECK: "0"
      }
    }, (error, stdout, stderr) => {
      if (error && !stdout) {
        console.error(`[SemgrepAdapter] Error:`, error.message);
        resolve({
          findings: [],
          error: error.message,
          version,
          status: "failed"
        });
        return;
      }

      try {
        const result = JSON.parse(stdout);
        const findings = (result.results || []).map(r => {
          const cweId = inferCwe(r.check_id);
          return normalizeFinding({
            title: formatRuleTitle(r.check_id),
            description: r.extra?.message || "",
            severity: r.extra?.severity || r.severity || "WARNING",
            confidence: mapSemgrepConfidence(r.extra?.metadata?.confidence),
            filePath: path.relative(targetDir, r.path),
            startLine: r.start?.line,
            endLine: r.end?.line,
            codeSnippet: r.extra?.lines || "",
            evidence: r.extra?.lines || "",
            impact: r.extra?.metadata?.impact || null,
            suggestedFix: r.extra?.fix || r.extra?.metadata?.fix || null,
            fixDiff: r.extra?.fixed_lines || null,
            cweId: cweId || r.extra?.metadata?.cwe?.[0] || null,
            owaspCategory: (cweId && OWASP_MAP[cweId]) || r.extra?.metadata?.owasp?.[0] || null,
            ruleId: r.check_id,
            reachability: "unknown"
          }, SCANNER_NAME);
        });

        resolve({
          findings,
          error: null,
          version,
          status: "completed"
        });
      } catch (parseError) {
        console.error(`[SemgrepAdapter] Parse error:`, parseError.message);
        resolve({
          findings: [],
          error: `Failed to parse semgrep output: ${parseError.message}`,
          version,
          status: "failed"
        });
      }
    });
  });
}

function formatRuleTitle(ruleId) {
  if (!ruleId) return "Unknown Rule";
  // "javascript.express.security.sql-injection" -> "SQL Injection"
  const parts = ruleId.split(".");
  const lastPart = parts[parts.length - 1];
  return lastPart
    .replace(/-/g, " ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase());
}

function mapSemgrepConfidence(confidence) {
  if (!confidence) return "medium";
  const lower = String(confidence).toLowerCase();
  if (lower === "high" || lower === "very_high") return "high";
  if (lower === "medium") return "medium";
  return "low";
}

async function checkSemgrepAvailable() {
  return new Promise((resolve) => {
    execFile("semgrep", ["--version"], { timeout: 10000 }, (error) => {
      resolve(!error);
    });
  });
}

async function getSemgrepVersion() {
  return new Promise((resolve) => {
    execFile("semgrep", ["--version"], { timeout: 10000 }, (error, stdout) => {
      resolve(error ? null : stdout.trim());
    });
  });
}

module.exports = { runSemgrep, SCANNER_NAME };
