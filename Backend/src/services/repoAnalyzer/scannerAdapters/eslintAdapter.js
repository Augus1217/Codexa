const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const { normalizeFinding } = require("../findingNormalizer");

const SCANNER_NAME = "eslint";
const TIMEOUT_MS = 3 * 60 * 1000;

/**
 * ESLint rule-to-severity overrides for security-relevant rules.
 */
const SECURITY_RULES = {
  "no-eval": "high",
  "no-implied-eval": "high",
  "no-new-func": "high",
  "no-script-url": "medium",
  "no-unsafe-innerhtml": "high",
  "security/detect-object-injection": "medium",
  "security/detect-non-literal-regexp": "low",
  "security/detect-unsafe-regex": "medium",
  "security/detect-buffer-noassert": "medium",
  "security/detect-child-process": "high",
  "security/detect-disable-mustache-escape": "high",
  "security/detect-eval-with-expression": "high",
  "security/detect-no-csrf-before-method-override": "high",
  "security/detect-non-literal-fs-filename": "medium",
  "security/detect-non-literal-require": "medium",
  "security/detect-possible-timing-attacks": "medium",
  "security/detect-pseudoRandomBytes": "low"
};

/**
 * Run ESLint on a directory and return normalized findings.
 * Uses npx to avoid requiring global install.
 * @param {string} targetDir - Path to the repository directory
 * @returns {Promise<{findings: Array, error: string|null, version: string|null, status: string}>}
 */
async function runEslint(targetDir) {
  // Check for JS/TS files
  const hasJsFiles = await hasJavaScriptFiles(targetDir);
  if (!hasJsFiles) {
    return {
      findings: [],
      error: null,
      version: null,
      status: "skipped"
    };
  }

  const available = await checkEslintAvailable(targetDir);
  if (!available) {
    return {
      findings: [],
      error: "eslint is not installed or not available via npx",
      version: null,
      status: "skipped"
    };
  }

  return new Promise((resolve) => {
    const args = [
      "-y", "eslint",
      "--no-eslintrc",
      "--rule", JSON.stringify({
        "no-eval": "error",
        "no-implied-eval": "error",
        "no-new-func": "error",
        "no-script-url": "warn",
        "no-debugger": "warn",
        "no-alert": "warn",
        "no-unused-vars": "warn",
        "no-undef": "error",
        "no-unreachable": "error",
        "no-constant-condition": "warn",
        "no-empty-pattern": "warn",
        "no-fallthrough": "warn",
        "use-isnan": "error",
        "valid-typeof": "error",
        "no-shadow-restricted-names": "error",
        "no-self-assign": "warn",
        "no-self-compare": "warn",
        "no-template-curly-in-string": "warn",
        "no-loss-of-precision": "warn"
      }),
      "--format", "json",
      "--ext", ".js,.jsx,.ts,.tsx,.mjs,.cjs",
      "--no-error-on-unmatched-pattern",
      targetDir
    ];

    execFile("npx", args, {
      timeout: TIMEOUT_MS,
      maxBuffer: 30 * 1024 * 1024,
      cwd: targetDir
    }, (error, stdout, stderr) => {
      // ESLint exits with code 1 when it finds issues — that's expected
      if (error && error.code !== 1 && !stdout) {
        console.error(`[ESLintAdapter] Error:`, error.message);
        resolve({
          findings: [],
          error: error.message,
          version: null,
          status: "failed"
        });
        return;
      }

      try {
        const results = stdout.trim() ? JSON.parse(stdout) : [];
        const findings = [];

        for (const file of results) {
          if (!file.messages || file.messages.length === 0) continue;

          for (const msg of file.messages) {
            const ruleId = msg.ruleId || "unknown";
            const overrideSeverity = SECURITY_RULES[ruleId];
            const severity = overrideSeverity || (msg.severity === 2 ? "medium" : "low");

            findings.push(normalizeFinding({
              title: `${formatRuleName(ruleId)}: ${msg.message}`,
              description: msg.message || "",
              severity,
              confidence: overrideSeverity ? "high" : "medium",
              filePath: path.relative(targetDir, file.filePath),
              startLine: msg.line || null,
              endLine: msg.endLine || null,
              codeSnippet: msg.source || null,
              evidence: msg.source || null,
              impact: overrideSeverity
                ? "This pattern can lead to security vulnerabilities."
                : "Code quality issue that may indicate a bug.",
              suggestedFix: msg.fix ? `Apply auto-fix: replace with "${msg.fix.text}"` : null,
              ruleId: ruleId,
              reachability: "unknown"
            }, SCANNER_NAME));
          }
        }

        resolve({
          findings,
          error: null,
          version: null,
          status: "completed"
        });
      } catch (parseError) {
        console.error(`[ESLintAdapter] Parse error:`, parseError.message);
        resolve({
          findings: [],
          error: `Failed to parse eslint output: ${parseError.message}`,
          version: null,
          status: "failed"
        });
      }
    });
  });
}

function formatRuleName(ruleId) {
  if (!ruleId) return "Unknown Rule";
  return ruleId
    .replace(/\//g, ": ")
    .replace(/-/g, " ")
    .replace(/\b\w/g, c => c.toUpperCase());
}

async function hasJavaScriptFiles(dir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && /\.(js|jsx|ts|tsx|mjs|cjs)$/.test(entry.name)) return true;
      if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
        if (await hasJavaScriptFiles(path.join(dir, entry.name))) return true;
      }
    }
  } catch { /* ignore */ }
  return false;
}

async function checkEslintAvailable(cwd) {
  return new Promise((resolve) => {
    execFile("npx", ["-y", "eslint", "--version"], {
      timeout: 30000,
      cwd
    }, (error) => {
      resolve(!error);
    });
  });
}

module.exports = { runEslint, SCANNER_NAME };
