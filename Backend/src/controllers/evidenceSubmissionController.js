const EvidenceSubmission = require("../models/evidenceSubmission");
const DeveloperCapacity = require("../models/developerCapacity");
const VerificationResult = require("../models/verificationResult");
const Issue = require("../models/issue");
const VerificationContract = require("../models/verificationContract");
const Repository = require("../models/repository");
const { Queue } = require('bullmq');
const { connection } = require('../configs/queue');
const { processHumanReview } = require('../services/verificationLifecycleService');
const TeamMember = require('../models/teamMember');

const evidenceQueue = new Queue('evidence-collection', { connection, skipConfigCheck: true });

exports.submitEvidence = async (req, res) => {
    try {
        const { issueId } = req.params;
        const { contractVersion, artifacts = [], note = '' } = req.body;
        const userId = req.user._id;

        if (!artifacts || artifacts.length === 0) {
            return res.status(400).json({ error: "At least one commit artifact must be selected as evidence" });
        }

        // Verify issue exists
        const issue = await Issue.findById(issueId).populate('projectId');
        if (!issue) return res.status(404).json({ error: "Issue not found" });

        // Verify issue is assigned
        if (!issue.assignedTo) {
            return res.status(400).json({ error: "Cannot submit evidence for an unassigned issue. The issue must be claimed or assigned first." });
        }

        // Verify contract exists and is active/approved/draft
        const contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
        if (!contract) {
            return res.status(400).json({ error: "No verification contract found for this issue. A contract is required to define 'done'." });
        }

        // Determine repositoryId
        let repositoryId = artifacts[0].repositoryId;
        if (!repositoryId && issue.projectId?.githubRepositoryId) {
            repositoryId = issue.projectId.githubRepositoryId;
        }
        if (!repositoryId) {
            const fallbackRepo = await Repository.findOne().sort({ createdAt: -1 });
            repositoryId = fallbackRepo?._id;
        }

        // Format artifacts with parent SHAs if available
        const normalizedArtifacts = artifacts.map(art => ({
            type: 'commit',
            sha: art.sha,
            repositoryId: art.repositoryId || repositoryId,
            parentSha: art.parentSha || null
        }));

        // Create the submission snapshotting the contract version and commit SHAs
        const submission = new EvidenceSubmission({
            issueId,
            contractId: contract._id,
            contractVersion: contractVersion || contract.version,
            submittedBy: userId,
            repositoryId,
            artifacts: normalizedArtifacts,
            status: 'QUEUED',
            notes: note
        });

        await submission.save();

        // Enqueue the background BullMQ worker job
        // Update ledgerStatus directly since issue is already fetched
        issue.ledgerStatus = 'PENDING_VERIFICATION';
        await issue.save();
        if (issue.assignedTo) {
            await DeveloperCapacity.updateOne(
                { developerId: issue.assignedTo },
                { lastActivityAt: new Date() }
            );
        }

        await evidenceQueue.add('collect-evidence', {
            submissionId: submission._id,
            issueId,
            artifacts: normalizedArtifacts,
            note
        });

        res.status(201).json({
            success: true,
            status: 'QUEUED',
            submissionId: submission._id,
            contractVersion: submission.contractVersion
        });

    } catch (error) {
        console.error("Submit evidence error:", error);
        res.status(500).json({ error: error.message || "Internal server error" });
    }
};

exports.getEvidenceSubmissions = async (req, res) => {
    try {
        const { issueId } = req.params;
        const submissions = await EvidenceSubmission.find({ issueId })
            .populate('submittedBy', 'firstName lastName photoUrl gmail')
            .populate('verificationResultId')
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
            .populate('submittedBy', 'firstName lastName photoUrl gmail')
            .populate('contractId')
            .populate('verificationResultId');

        if (!submission) return res.status(404).json({ error: "Submission not found" });

        // If verification result is stored separately, populate it
        let verificationResult = null;
        if (submission.verificationResultId) {
            verificationResult = submission.verificationResultId;
        } else {
            verificationResult = await VerificationResult.findOne({ submissionId });
        }

        res.json({ 
            success: true, 
            submission,
            verificationResult
        });
    } catch (error) {
        console.error("Get submission details error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.getLatestVerification = async (req, res) => {
    try {
        const { issueId } = req.params;
        const latestResult = await VerificationResult.findOne({ issueId })
            .sort({ createdAt: -1 })
            .populate('submissionId');

        if (!latestResult) {
            return res.json({ 
                success: true, 
                hasVerification: false,
                message: "No verification runs yet for this issue." 
            });
        }

        res.json({ 
            success: true, 
            hasVerification: true,
            verificationResult: latestResult 
        });
    } catch (error) {
        console.error("Get latest verification error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.runVerification = async (req, res) => {
    try {
        const { issueId } = req.params;
        const latestSubmission = await EvidenceSubmission.findOne({ issueId }).sort({ createdAt: -1 });
        if (!latestSubmission) {
            return res.status(400).json({ error: "No evidence submission available to verify. Please submit evidence first." });
        }

        latestSubmission.status = 'QUEUED';
        await latestSubmission.save();

        const Issue = require('../models/issue');
        const issue = await Issue.findById(issueId);
        if (issue) {
            issue.ledgerStatus = 'PENDING_VERIFICATION';
            await issue.save();
            
            if (issue.assignedTo) {
                await DeveloperCapacity.updateOne(
                    { developerId: issue.assignedTo },
                    { lastActivityAt: new Date() }
                );
            }
        }

        await evidenceQueue.add('collect-evidence', {
            submissionId: latestSubmission._id,
            issueId,
            artifacts: latestSubmission.artifacts,
            note: latestSubmission.notes
        });

        res.json({ 
            success: true, 
            status: 'QUEUED',
            message: "Verification queued successfully", 
            submissionId: latestSubmission._id 
        });
    } catch (error) {
        console.error("Run verification error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.resolveSubmission = async (req, res) => {
    try {
        const { issueId, submissionId } = req.params;
        const { status, note } = req.body; 
        const userId = req.user._id;

        let action;
        if (status === 'VERIFIED') action = 'APPROVE';
        else if (status === 'FAILED') action = 'OVERRIDE_REJECT';
        else return res.status(400).json({ error: "Invalid resolution status" });

        const submission = await EvidenceSubmission.findById(submissionId).populate('verificationResultId');
        if (!submission) return res.status(404).json({ error: "Submission not found" });

        const issue = await Issue.findById(issueId).populate('projectId');
        if (!issue) return res.status(404).json({ error: "Issue not found" });

        // Authorization check: Project owner or Team admin/leader
        let isAuthorized = false;
        if (issue.projectId.createdBy.toString() === userId.toString()) {
            isAuthorized = true;
        } else if (issue.teamId) {
            const teamMember = await TeamMember.findOne({ teamId: issue.teamId, userId });
            if (teamMember && ['admin', 'leader'].includes(teamMember.role)) {
                isAuthorized = true;
            }
        }

        if (!isAuthorized) {
            return res.status(403).json({ error: "Not authorized to perform human review on this issue." });
        }

        let verificationResultId = submission.verificationResultId;
        
        // If there is no verification result yet (e.g. AI verification failed completely or is stuck), create a dummy one
        if (!verificationResultId) {
            const newResult = new VerificationResult({
                issueId: issue._id,
                submissionId: submission._id,
                contractId: submission.contractId,
                contractVersion: submission.contractVersion,
                repositoryId: submission.repositoryId || issue.projectId.githubRepositoryId,
                verificationRunId: 'manual-override-' + Date.now(),
                verdict: 'Needs Human Review',
                status: 'NEEDS_HUMAN_REVIEW',
                confidence: 1.0,
                summary: 'Manual resolution applied by human reviewer.',
                humanReviewRequired: true
            });
            await newResult.save();
            verificationResultId = newResult._id;
            submission.verificationResultId = newResult._id;
            await submission.save();
        } else {
            verificationResultId = verificationResultId._id || verificationResultId;
        }

        await processHumanReview(
            verificationResultId,
            userId,
            action,
            note || `Manually marked as ${status} by human reviewer.`
        );

        res.json({ success: true, message: `Submission manually marked as ${status}` });
    } catch (error) {
        console.error("Resolve submission error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
