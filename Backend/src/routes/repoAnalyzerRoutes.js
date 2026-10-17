const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const {
  getRepositories,
  startScan,
  getScan,
  getScanFindings,
  updateFinding,
  getRepoScans,
  cancelScan,
  getScanProgress
} = require("../controllers/repoAnalyzerController");

// All routes require authentication
router.use(userAuth);

// Repository listing
router.get("/repositories", getRepositories);

// Scan lifecycle
router.post("/scans", startScan);
router.get("/scans/:scanId", getScan);
router.get("/scans/:scanId/findings", getScanFindings);
router.get("/scans/:scanId/progress", getScanProgress);
router.post("/scans/:scanId/cancel", cancelScan);

// Finding management
router.patch("/findings/:findingId", updateFinding);

// Scan history
router.get("/repositories/:repoId/scans", getRepoScans);

module.exports = router;
