/**
 * Repo Scan Worker
 * 
 * BullMQ worker that processes scan jobs from the 'repo-scan' queue.
 * Follows the same pattern as evidenceCollectorWorker.js.
 */

const { Worker } = require("bullmq");
const { connection } = require("../configs/queue");
const { executeScanPipeline } = require("../services/repoAnalyzer/scanPipeline");
const RepoScan = require("../models/repoScan");

const repoScanWorker = new Worker("repo-scan", async (job) => {
  const { scanId } = job.data;
  console.log(`[RepoScanWorker] Processing scan ${scanId}`);

  try {
    await executeScanPipeline(scanId);
    console.log(`[RepoScanWorker] Scan ${scanId} completed`);
  } catch (error) {
    console.error(`[RepoScanWorker] Scan ${scanId} failed:`, error.message);

    // Update scan status to failed
    try {
      await RepoScan.findByIdAndUpdate(scanId, {
        status: "failed",
        error: error.message,
        completedAt: new Date()
      });
    } catch (updateErr) {
      console.error(`[RepoScanWorker] Failed to update scan status:`, updateErr.message);
    }

    throw error; // Re-throw for BullMQ retry logic
  }
}, {
  connection,
  concurrency: 2, // Allow 2 concurrent scans
  limiter: {
    max: 5,
    duration: 60000 // Max 5 scans per minute
  }
});

repoScanWorker.on("completed", (job) => {
  console.log(`[RepoScanWorker] Job ${job.id} completed`);
});

repoScanWorker.on("failed", (job, error) => {
  console.error(`[RepoScanWorker] Job ${job?.id} failed:`, error.message);
});

repoScanWorker.on("error", (error) => {
  console.error("[RepoScanWorker] Worker error:", error.message);
});

module.exports = repoScanWorker;
