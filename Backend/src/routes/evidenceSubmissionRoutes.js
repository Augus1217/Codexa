const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const { 
    submitEvidence, 
    getEvidenceSubmissions, 
    getEvidenceSubmissionDetails,
    getLatestVerification,
    runVerification
} = require("../controllers/evidenceSubmissionController");

// Evidence Submission routes
router.post("/:issueId/evidence", userAuth, submitEvidence);
router.get("/:issueId/evidence", userAuth, getEvidenceSubmissions);
router.get("/:issueId/evidence/:submissionId", userAuth, getEvidenceSubmissionDetails);

// Verification routes
router.get("/:issueId/verification", userAuth, getLatestVerification);
router.post("/:issueId/verification/run", userAuth, runVerification);

module.exports = router;
