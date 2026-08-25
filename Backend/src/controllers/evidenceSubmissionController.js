const EvidenceSubmission = require("../models/evidenceSubmission");
const Issue = require("../models/issue");
const VerificationContract = require("../models/verificationContract");
const Commit = require("../models/commit");
const { Queue } = require('bullmq');
const { connection } = require('../configs/queue');

const evidenceQueue = new Queue('evidence-collection', { connection });

exports.submitEvidence = async (req, res) => {
    try {
        const { issueId } = req.params;
        const { contractVersion, artifacts, note } = req.body;
        const userId = req.user._id;

        // Verify issue exists
        const issue = await Issue.findById(issueId);
        if (!issue) return res.status(404).json({ error: "Issue not found" });

        // Verify issue is assigned
        if (!issue.assignedTo) {
            return res.status(400).json({ error: "Cannot submit evidence for an unassigned issue. The issue must be claimed or assigned first." });
        }

        // Verify contract exists and is active/approved/draft
        const contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
        if (!contract) return res.status(400).json({ error: "No verification contract found for this issue" });
        if (contract.status !== 'ACTIVE' && contract.status !== 'APPROVED' && contract.status !== 'DRAFT') {
            return res.status(400).json({ error: "Cannot submit evidence until the verification contract is issued" });
        }

        // Basic authorization check - you must be a member of the team to submit evidence
        // For now, we trust the auth middleware, but we can enforce it strictly later

        // Create the submission
        const submission = new EvidenceSubmission({
            issueId,
            contractId: contract._id,
            contractVersion,
            submittedBy: userId,
            repositoryId: artifacts.length > 0 ? artifacts[0].repositoryId : null,
            artifacts,
            status: 'QUEUED',
            notes: note
        });

        await submission.save();

        // Enqueue the worker job
        await evidenceQueue.add('collect-evidence', {
            submissionId: submission._id,
            issueId,
            artifacts
        });

        res.status(201).json({
            success: true,
            status: 'QUEUED',
            submissionId: submission._id
        });

    } catch (error) {
        console.error("Submit evidence error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.getEvidenceSubmissions = async (req, res) => {
    try {
        const { issueId } = req.params;
        const submissions = await EvidenceSubmission.find({ issueId })
            .populate('submittedBy', 'firstName lastName photoUrl')
            .sort({ createdAt: -1 });

        res.json({ success: true, submissions });
    } catch (error) {
        console.error("Get submissions error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.getEvidenceSubmissionDetails = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const submission = await EvidenceSubmission.findById(submissionId)
            .populate('submittedBy', 'firstName lastName photoUrl');

        if (!submission) return res.status(404).json({ error: "Submission not found" });

        res.json({ success: true, submission });
    } catch (error) {
        console.error("Get submission details error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
