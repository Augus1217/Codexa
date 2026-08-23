const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const { 
    submitEvidence, 
    getEvidenceSubmissions, 
    getEvidenceSubmissionDetails 
} = require("../controllers/evidenceSubmissionController");

router.post("/:issueId/evidence", userAuth, submitEvidence);
router.get("/:issueId/evidence", userAuth, getEvidenceSubmissions);
router.get("/:issueId/evidence/:submissionId", userAuth, getEvidenceSubmissionDetails);

module.exports = router;
