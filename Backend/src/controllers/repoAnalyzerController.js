/**
 * Repo Analyzer Controller
 * 
 * Handles all API endpoints for the Repo Analyzer feature.
 * Authorization: Users can only access repositories and scans they own
 * or repositories connected to their teams/projects.
 */

const { Queue } = require("bullmq");
const { connection } = require("../configs/queue");
const RepoScan = require("../models/repoScan");
const ScanFinding = require("../models/scanFinding");
const Repository = require("../models/repository");
const TeamMember = require("../models/teamMember");
const { initializeStages } = require("../services/repoAnalyzer/scanPipeline");

// Create queue instance
const repoScanQueue = new Queue("repo-scan", { connection });

/**
 * GET /api/repo-analyzer/repositories
 * List repositories the user has access to (via team membership).
 */
const getRepositories = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find teams the user is a member of
    const memberships = await TeamMember.find({ userId }).select("teamId");
    const teamIds = memberships.map(m => m.teamId);

    // Find repositories linked to those teams
    const repos = await Repository.find({ teamId: { $in: teamIds } })
      .sort({ updatedAt: -1 })
      .lean();

    // Attach last scan info
    const repoIds = repos.map(r => r._id);
    const lastScans = await RepoScan.aggregate([
      { $match: { repositoryId: { $in: repoIds } } },
      { $sort: { createdAt: -1 } },
      { $group: {
        _id: "$repositoryId",
        lastScanId: { $first: "$_id" },
        lastScanStatus: { $first: "$status" },
        lastScanAt: { $first: "$createdAt" },
        lastSummary: { $first: "$summary" }
      }}
    ]);

    const scanMap = new Map(lastScans.map(s => [s._id.toString(), s]));

    const result = repos.map(repo => ({
      ...repo,
      lastScan: scanMap.get(repo._id.toString()) || null
    }));

    res.json({ repositories: result });
  } catch (error) {
    console.error("[RepoAnalyzer] getRepositories error:", error.message);
    res.status(500).json({ error: "Failed to fetch repositories" });
  }
};

/**
 * POST /api/repo-analyzer/scans
 * Start a new scan for a repository.
 */
const startScan = async (req, res) => {
  try {
    const userId = req.user._id;
    const { repositoryId, branch, aiTriageEnabled = false } = req.body;

    if (!repositoryId) {
      return res.status(400).json({ error: "repositoryId is required" });
    }

    // Verify access
    const repo = await Repository.findById(repositoryId);
    if (!repo) {
      return res.status(404).json({ error: "Repository not found" });
    }

    const membership = await TeamMember.findOne({ userId, teamId: repo.teamId });
    if (!membership) {
      return res.status(403).json({ error: "You don't have access to this repository" });
    }

    // Check for already running scan (prevent duplicates)
    const existingScan = await RepoScan.findOne({
      repositoryId: repo._id,
      status: { $in: ["queued", "running"] }
    });
    if (existingScan) {
      return res.status(409).json({
        error: "A scan is already in progress for this repository",
        scanId: existingScan._id
      });
    }

    // Create scan document
    const scan = new RepoScan({
      userId,
      teamId: repo.teamId,
      projectId: repo.projectId,
      repositoryId: repo._id,
      repoOwner: repo.owner,
      repoName: repo.name,
      branch: branch || repo.defaultBranch || "main",
      installationId: repo.installationId,
      status: "queued",
      stages: initializeStages(),
      aiTriageEnabled
    });

    await scan.save();

    // Enqueue the job
    await repoScanQueue.add("scan", { scanId: scan._id.toString() }, {
      jobId: `scan-${scan._id}`,
      attempts: 1,
      removeOnComplete: true,
      removeOnFail: false
    });

    console.log(`[RepoAnalyzer] Scan ${scan._id} queued for ${repo.owner}/${repo.name}`);

    res.status(202).json({
      message: "Scan queued",
      scanId: scan._id,
      status: scan.status
    });
  } catch (error) {
    console.error("[RepoAnalyzer] startScan error:", error.message);
    res.status(500).json({ error: "Failed to start scan" });
  }
};

/**
 * GET /api/repo-analyzer/scans/:scanId
 * Get scan status and details.
 */
const getScan = async (req, res) => {
  try {
    const { scanId } = req.params;
    const userId = req.user._id;

    const scan = await RepoScan.findById(scanId).lean();
    if (!scan) {
      return res.status(404).json({ error: "Scan not found" });
    }

    // Authorization check
    if (scan.userId.toString() !== userId.toString()) {
      const membership = await TeamMember.findOne({ userId, teamId: scan.teamId });
      if (!membership) {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    res.json({ scan });
  } catch (error) {
    console.error("[RepoAnalyzer] getScan error:", error.message);
    res.status(500).json({ error: "Failed to fetch scan" });
  }
};

/**
 * GET /api/repo-analyzer/scans/:scanId/findings
 * Get findings for a specific scan.
 */
const getScanFindings = async (req, res) => {
  try {
    const { scanId } = req.params;
    const userId = req.user._id;
    const { severity, scanner, status, page = 1, limit = 50 } = req.query;

    // Verify scan access
    const scan = await RepoScan.findById(scanId).lean();
    if (!scan) {
      return res.status(404).json({ error: "Scan not found" });
    }

    if (scan.userId.toString() !== userId.toString()) {
      const membership = await TeamMember.findOne({ userId, teamId: scan.teamId });
      if (!membership) {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    // Build query
    const query = { scanId };
    if (severity) query.severity = severity;
    if (scanner) query.scanner = scanner;
    if (status) query.status = status;
    else query.status = { $ne: "ignored" }; // Hide ignored by default

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const findings = await ScanFinding.find(query)
      .sort({ severity: 1, confidence: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await ScanFinding.countDocuments(query);

    // Custom sort: severity order
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, informational: 4 };
    findings.sort((a, b) => (severityOrder[a.severity] || 4) - (severityOrder[b.severity] || 4));

    res.json({
      findings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error("[RepoAnalyzer] getScanFindings error:", error.message);
    res.status(500).json({ error: "Failed to fetch findings" });
  }
};

/**
 * PATCH /api/repo-analyzer/findings/:findingId
 * Update a finding (dismiss, mark as false positive, etc.)
 */
const updateFinding = async (req, res) => {
  try {
    const { findingId } = req.params;
    const userId = req.user._id;
    const { status, dismissReason } = req.body;

    const validStatuses = ["open", "ignored", "false_positive", "fixed"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(", ")}` });
    }

    const finding = await ScanFinding.findById(findingId);
    if (!finding) {
      return res.status(404).json({ error: "Finding not found" });
    }

    if (finding.userId.toString() !== userId.toString()) {
      // Check team access via the scan
      const scan = await RepoScan.findById(finding.scanId);
      if (scan) {
        const membership = await TeamMember.findOne({ userId, teamId: scan.teamId });
        if (!membership) {
          return res.status(403).json({ error: "Access denied" });
        }
      }
    }

    if (status) finding.status = status;
    if (dismissReason !== undefined) finding.dismissReason = dismissReason;
    if (status === "ignored" || status === "false_positive") {
      finding.dismissedBy = userId;
      finding.dismissedAt = new Date();
      if (!dismissReason) {
        return res.status(400).json({ error: "A reason is required when dismissing a finding" });
      }
    }
    if (status === "open") {
      finding.dismissedBy = null;
      finding.dismissedAt = null;
      finding.dismissReason = null;
    }

    await finding.save();
    res.json({ finding });
  } catch (error) {
    console.error("[RepoAnalyzer] updateFinding error:", error.message);
    res.status(500).json({ error: "Failed to update finding" });
  }
};

/**
 * GET /api/repo-analyzer/repositories/:repoId/scans
 * Get scan history for a repository.
 */
const getRepoScans = async (req, res) => {
  try {
    const { repoId } = req.params;
    const userId = req.user._id;
    const { page = 1, limit = 10 } = req.query;

    const repo = await Repository.findById(repoId);
    if (!repo) {
      return res.status(404).json({ error: "Repository not found" });
    }

    const membership = await TeamMember.findOne({ userId, teamId: repo.teamId });
    if (!membership) {
      return res.status(403).json({ error: "Access denied" });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const scans = await RepoScan.find({ repositoryId: repoId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await RepoScan.countDocuments({ repositoryId: repoId });

    res.json({
      scans,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error("[RepoAnalyzer] getRepoScans error:", error.message);
    res.status(500).json({ error: "Failed to fetch scan history" });
  }
};

/**
 * POST /api/repo-analyzer/scans/:scanId/cancel
 * Cancel a running scan.
 */
const cancelScan = async (req, res) => {
  try {
    const { scanId } = req.params;
    const userId = req.user._id;

    const scan = await RepoScan.findById(scanId);
    if (!scan) {
      return res.status(404).json({ error: "Scan not found" });
    }

    if (scan.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: "Only the scan initiator can cancel" });
    }

    if (!["queued", "running"].includes(scan.status)) {
      return res.status(400).json({ error: "Only queued or running scans can be cancelled" });
    }

    scan.status = "cancelled";
    scan.completedAt = new Date();
    if (scan.startedAt) {
      scan.duration = Date.now() - scan.startedAt.getTime();
    }
    await scan.save();

    // Try to remove from queue
    try {
      const job = await repoScanQueue.getJob(`scan-${scanId}`);
      if (job) await job.remove();
    } catch {}

    res.json({ message: "Scan cancelled", scan });
  } catch (error) {
    console.error("[RepoAnalyzer] cancelScan error:", error.message);
    res.status(500).json({ error: "Failed to cancel scan" });
  }
};

/**
 * GET /api/repo-analyzer/scans/:scanId/progress
 * SSE endpoint for real-time scan progress.
 */
const getScanProgress = async (req, res) => {
  const { scanId } = req.params;

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no"); // Disable NGINX buffering
  res.flushHeaders();

  let lastStatus = null;
  let lastStagesHash = null;

  const sendUpdate = async () => {
    try {
      const scan = await RepoScan.findById(scanId).lean();
      if (!scan) {
        res.write(`data: ${JSON.stringify({ error: "Scan not found" })}\n\n`);
        clearInterval(interval);
        res.end();
        return;
      }

      // Only send if data changed
      const stagesHash = JSON.stringify(scan.stages) + scan.status;
      if (stagesHash !== lastStagesHash) {
        lastStagesHash = stagesHash;
        res.write(`data: ${JSON.stringify({
          status: scan.status,
          stages: scan.stages,
          toolResults: scan.toolResults,
          summary: scan.summary,
          languages: scan.languages,
          frameworks: scan.frameworks,
          error: scan.error,
          startedAt: scan.startedAt,
          completedAt: scan.completedAt,
          duration: scan.duration
        })}\n\n`);
      }

      // Stop polling when scan is complete
      if (["completed", "failed", "cancelled"].includes(scan.status)) {
        clearInterval(interval);
        setTimeout(() => res.end(), 500);
      }
    } catch (err) {
      console.error("[SSE] Error:", err.message);
    }
  };

  // Poll every 1.5 seconds
  const interval = setInterval(sendUpdate, 1500);
  sendUpdate(); // Send immediately

  // Cleanup on disconnect
  req.on("close", () => {
    clearInterval(interval);
  });
};

module.exports = {
  getRepositories,
  startScan,
  getScan,
  getScanFindings,
  updateFinding,
  getRepoScans,
  cancelScan,
  getScanProgress
};
