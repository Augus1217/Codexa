const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const { normalizeFinding } = require("../findingNormalizer");

const SCANNER_NAME = "osv-scanner";
const TIMEOUT_MS = 3 * 60 * 1000;

/**
 * CVSS score to severity mapping.
 */
function cvssToSeverity(score) {
  if (score >= 9.0) return "critical";
  if (score >= 7.0) return "high";
  if (score >= 4.0) return "medium";
  if (score >= 0.1) return "low";
  return "informational";
}

/**
 * Run OSV-Scanner on a directory to find vulnerable dependencies.
 * @param {string} targetDir - Path to the repository directory
 * @returns {Promise<{findings: Array, error: string|null, version: string|null, status: string}>}
 */
async function runOsvScanner(targetDir) {
  // Check for lockfiles / manifests
  const manifestFiles = findManifests(targetDir);
  if (manifestFiles.length === 0) {
    return {
      findings: [],
      error: null,
      version: null,
      status: "skipped"
    };
  }

  const available = await checkOsvAvailable();
  if (!available) {
    return {
      findings: [],
      error: "osv-scanner is not installed or not in PATH",
      version: null,
      status: "skipped"
    };
  }

  const version = await getOsvVersion();

  return new Promise((resolve) => {
    const args = [
      "scan",
      "--format", "json",
      "--recursive",
      targetDir
    ];

    execFile("osv-scanner", args, {
      timeout: TIMEOUT_MS,
      maxBuffer: 20 * 1024 * 1024
    }, (error, stdout, stderr) => {
      // Exit code 1 = vulnerabilities found (expected)
      if (error && error.code !== 1 && !stdout) {
        console.error(`[OSVAdapter] Error:`, error.message);
        resolve({
          findings: [],
          error: error.message,
          version,
          status: "failed"
        });
        return;
      }

      try {
        const result = stdout.trim() ? JSON.parse(stdout) : { results: [] };
        const findings = [];

        for (const r of (result.results || [])) {
          const source = r.source?.path ? path.relative(targetDir, r.source.path) : "unknown";

          for (const pkg of (r.packages || [])) {
            const pkgInfo = pkg.package || {};
            const pkgName = pkgInfo.name || "unknown";
            const pkgVersion = pkgInfo.version || "unknown";

            for (const vuln of (pkg.vulnerabilities || [])) {
              const severity = vuln.database_specific?.severity
                || cvssToSeverity(vuln.database_specific?.cvss_score || 0);
              const aliases = (vuln.aliases || []).join(", ");
              const fixedVersions = (vuln.affected || [])
                .flatMap(a => (a.ranges || []).flatMap(r => (r.events || []).filter(e => e.fixed).map(e => e.fixed)))
                .filter(Boolean);

              findings.push(normalizeFinding({
                title: `Vulnerable Dependency: ${pkgName}@${pkgVersion}`,
                description: vuln.summary || vuln.details || `Known vulnerability in ${pkgName}`,
                severity: typeof severity === "string" ? severity : cvssToSeverity(severity),
                confidence: "high",
                filePath: source,
                startLine: null,
                endLine: null,
                codeSnippet: `"${pkgName}": "${pkgVersion}"`,
                evidence: `${vuln.id}${aliases ? ` (${aliases})` : ""}`,
                impact: vuln.summary || `This version of ${pkgName} has a known security vulnerability.`,
                suggestedFix: fixedVersions.length > 0
                  ? `Upgrade ${pkgName} to version ${fixedVersions[fixedVersions.length - 1]} or later.`
                  : `Check ${vuln.id} for mitigation guidance. Consider upgrading to the latest version.`,
                cweId: vuln.database_specific?.cwe_ids?.[0] || null,
                owaspCategory: "A06:2021 Vulnerable and Outdated Components",
                ruleId: vuln.id,
                reachability: "unknown"
              }, SCANNER_NAME));
            }
          }
        }

        resolve({
          findings,
          error: null,
          version,
          status: "completed"
        });
      } catch (parseError) {
        console.error(`[OSVAdapter] Parse error:`, parseError.message);
        resolve({
          findings: [],
          error: `Failed to parse osv-scanner output: ${parseError.message}`,
          version,
          status: "failed"
        });
      }
    });
  });
}

/**
 * Find lockfiles and manifests in the target directory (non-recursive, top-level).
 */
function findManifests(dir) {
  const manifests = [
    "package.json", "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
    "requirements.txt", "Pipfile.lock", "poetry.lock",
    "go.sum", "Cargo.lock", "Gemfile.lock", "composer.lock"
  ];
  try {
    const entries = fs.readdirSync(dir);
    return entries.filter(e => manifests.includes(e));
  } catch { return []; }
}

async function checkOsvAvailable() {
  return new Promise((resolve) => {
    execFile("osv-scanner", ["--version"], { timeout: 10000 }, (error) => {
      resolve(!error);
    });
  });
}

async function getOsvVersion() {
  return new Promise((resolve) => {
    execFile("osv-scanner", ["--version"], { timeout: 10000 }, (error, stdout) => {
      resolve(error ? null : stdout.trim());
    });
  });
}

module.exports = { runOsvScanner, SCANNER_NAME };
