const { execFile } = require("child_process");
const path = require("path");
const { normalizeFinding } = require("../findingNormalizer");

const SCANNER_NAME = "gitleaks";
const TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes

/**
 * Severity mapping based on rule types.
 * Secrets are always at least high severity.
 */
const SECRET_TYPE_SEVERITY = {
  "aws-access-key": "critical",
  "aws-secret-key": "critical",
  "github-pat": "critical",
  "github-oauth": "critical",
  "private-key": "critical",
  "generic-api-key": "high",
  "slack-webhook": "high",
  "stripe-api-key": "critical",
  "twilio-api-key": "high",
  "sendgrid-api-key": "high",
  "mailgun-api-key": "high",
  "jwt": "high",
  "password-in-url": "critical",
  "database-url": "critical"
};

/**
 * Run Gitleaks on a directory and return normalized findings.
 * @param {string} targetDir - Path to the repository directory
 * @returns {Promise<{findings: Array, error: string|null, version: string|null, status: string}>}
 */
async function runGitleaks(targetDir) {
  const available = await checkGitleaksAvailable();
  if (!available) {
    return {
      findings: [],
      error: "gitleaks is not installed or not in PATH",
      version: null,
      status: "skipped"
    };
  }

  const version = await getGitleaksVersion();

  return new Promise((resolve) => {
    const args = [
      "detect",
      "--source", targetDir,
      "--report-format", "json",
      "--report-path", "/dev/stdout",
      "--no-git",
      "--exit-code", "0"
    ];

    execFile("gitleaks", args, {
      timeout: TIMEOUT_MS,
      maxBuffer: 20 * 1024 * 1024
    }, (error, stdout, stderr) => {
      if (error && !stdout) {
        // Exit code 1 means leaks found, which is expected
        if (error.code !== 1) {
          console.error(`[GitleaksAdapter] Error:`, error.message);
          resolve({
            findings: [],
            error: error.message,
            version,
            status: "failed"
          });
          return;
        }
      }

      try {
        const results = stdout.trim() ? JSON.parse(stdout) : [];
        const findings = (Array.isArray(results) ? results : []).map(r => {
          const ruleId = r.RuleID || r.ruleID || "unknown-secret";
          const severity = SECRET_TYPE_SEVERITY[ruleId] || "high";

          return normalizeFinding({
            title: `Exposed Secret: ${formatSecretType(ruleId)}`,
            description: `A ${formatSecretType(ruleId)} was found exposed in the codebase. This secret should be immediately rotated and removed from version control.`,
            severity,
            confidence: "high",
            filePath: r.File || r.file || "",
            startLine: r.StartLine || r.startLine || null,
            endLine: r.EndLine || r.endLine || null,
            codeSnippet: maskSecret(r.Match || r.match || ""),
            evidence: maskSecret(r.Match || r.match || ""),
            impact: "Exposed credentials can lead to unauthorized access, data breaches, and account compromise.",
            suggestedFix: "1. Immediately rotate this secret.\n2. Remove it from the codebase.\n3. Use environment variables or a secret manager.\n4. Add the pattern to .gitignore.",
            cweId: "CWE-798",
            owaspCategory: "A07:2021 Identification and Authentication Failures",
            ruleId: ruleId,
            reachability: "reachable" // Secrets in code are always reachable
          }, SCANNER_NAME);
        });

        resolve({
          findings,
          error: null,
          version,
          status: "completed"
        });
      } catch (parseError) {
        console.error(`[GitleaksAdapter] Parse error:`, parseError.message);
        resolve({
          findings: [],
          error: `Failed to parse gitleaks output: ${parseError.message}`,
          version,
          status: "failed"
        });
      }
    });
  });
}

/**
 * Mask secret values to avoid leaking them in findings.
 * Shows first 4 and last 4 characters with * in between.
 */
function maskSecret(value) {
  if (!value || value.length < 10) return "****";
  return value.slice(0, 4) + "*".repeat(Math.min(value.length - 8, 20)) + value.slice(-4);
}

function formatSecretType(ruleId) {
  if (!ruleId) return "Unknown Secret";
  return ruleId
    .replace(/-/g, " ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase());
}

async function checkGitleaksAvailable() {
  return new Promise((resolve) => {
    execFile("gitleaks", ["version"], { timeout: 10000 }, (error) => {
      resolve(!error);
    });
  });
}

async function getGitleaksVersion() {
  return new Promise((resolve) => {
    execFile("gitleaks", ["version"], { timeout: 10000 }, (error, stdout) => {
      resolve(error ? null : stdout.trim());
    });
  });
}

module.exports = { runGitleaks, SCANNER_NAME };
