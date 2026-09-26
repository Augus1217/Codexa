const { Worker } = require('bullmq');
const { connection } = require('../configs/queue');
const EvidenceSubmission = require('../models/evidenceSubmission');
const VerificationResult = require('../models/verificationResult');
const { collectEvidencePackage } = require('../services/evidencePackageService');
const { verifyEvidence } = require('../services/verificationEngine');
const { dispatchEvent } = require('../services/notificationDispatcher');
const { handleVerificationVerdict } = require('../services/verificationLifecycleService');

// Initialize the worker
const evidenceCollectorWorker = new Worker('evidence-collection', async job => {
    const { submissionId, issueId, artifacts = [], note = '' } = job.data;
    console.log(`[EvidenceCollectorWorker] Processing submission ${submissionId} for issue ${issueId}`);

    try {
        // 1. Find the submission
        const submission = await EvidenceSubmission.findById(submissionId);
        if (!submission) {
            console.error(`[EvidenceCollectorWorker] Submission ${submissionId} not found`);
            return;
        }

        // 2. Mark as COLLECTING_EVIDENCE
        submission.status = 'COLLECTING_EVIDENCE';
        await submission.save();

        // 3. Gather full Evidence Package
        const evidencePackage = await collectEvidencePackage({
            submissionId: submission._id,
            issueId,
            artifacts: submission.artifacts || artifacts,
            developerNote: submission.notes || note,
            submittedBy: submission.submittedBy
        });

        // Save immutable snapshot and hash
        submission.snapshot = evidencePackage;
        submission.inputHash = evidencePackage.inputHash;

        // 4. Check for idempotency/cached verification result
        let verdictData = null;
        let isCached = false;
        // TEMPORARILY DISABLED TO FORCE A FRESH RUN
        // if (evidencePackage.inputHash) {
        //     const cachedResult = await VerificationResult.findOne({ inputHash: evidencePackage.inputHash }).sort({ createdAt: -1 });
        //     if (cachedResult) {
        //         console.log(`[EvidenceCollectorWorker] Found cached verification result for inputHash ${evidencePackage.inputHash}. Skipping AI passes.`);
        //         verdictData = cachedResult.toObject();
        //         isCached = true;
        //     }
        // }

        // 5. Mark as ANALYZING
        submission.status = 'ANALYZING';
        submission.evidencePackage = evidencePackage; // Keep for backwards compatibility
        await submission.save();

        // 6. Execute Three-Agent Verification Engine if not cached
        if (!isCached) {
            console.log(`[EvidenceCollectorWorker] Running three-agent adversarial verification for submission ${submissionId}...`);
            verdictData = await verifyEvidence(evidencePackage);
        }

        // 7. Save Immutable Verification Result Record (or reuse if cached)
        let savedResult;
        if (isCached) {
            savedResult = verdictData;
        } else {
            const verificationResult = new VerificationResult({
                issueId: submission.issueId,
                submissionId: submission._id,
                contractId: submission.contractId,
                contractVersion: submission.contractVersion,
                repositoryId: submission.repositoryId,

                // Run identification
                verificationRunId: verdictData.verificationRunId,
                inputHash: verdictData.inputHash,
                policyVersion: verdictData.policyVersion,

                // Model and prompt versions
                modelVersions: verdictData.modelVersions,
                promptVersions: verdictData.promptVersions,

                // Core verdict
                status: verdictData.status,
                verdict: verdictData.verdict,
                confidence: verdictData.confidence,
                confidenceReason: verdictData.confidenceReason,
                summary: verdictData.summary,

                // Three-agent full outputs (immutable audit trail)
                claimantAnalysis: verdictData.claimantAnalysis,
                skepticAnalysis: verdictData.skepticAnalysis,
                judgeVerdict: verdictData.judgeVerdict,
                diagnosticianAnalysis: verdictData.diagnosticianAnalysis || null,

                // Backward-compatible pass signals
                pass1_intent: verdictData.pass1_intent,
                pass2_behavior: verdictData.pass2_behavior,
                pass3_adversarial: verdictData.pass3_adversarial,
                pass4_testReality: verdictData.pass4_testReality,
                pass5_consistency: verdictData.pass5_consistency,
                pass6_scopeAndRegression: verdictData.pass6_scopeAndRegression,

                // Checkpoint verdicts
                checkpointVerdicts: verdictData.checkpointVerdicts,

                // Stats and quality
                stats: verdictData.stats,
                qualityMetrics: verdictData.qualityMetrics,

                // Observability
                agentObservability: verdictData.agentObservability,
                pipelineDurationMs: verdictData.pipelineDurationMs,

                // Diff handling
                diffHandling: verdictData.diffHandling,

                // Evidence and blocking
                evidenceFacts: verdictData.evidenceFacts,
                blockingIssues: verdictData.blockingIssues,
                humanReviewRequired: verdictData.humanReviewRequired,

                executedAt: new Date()
            });
            savedResult = await verificationResult.save();
        }

        // 8. Update Submission with final Verdict
        submission.status = verdictData.status;
        submission.verificationResultId = savedResult._id;
        submission.verificationRunId = verdictData.verificationRunId;
        submission.verdictSummary = {
            overallStatus: verdictData.status,
            confidence: verdictData.confidence,
            totalCheckpoints: verdictData.stats?.totalCheckpoints || 0,
            verifiedCount: verdictData.stats?.verifiedCount || 0,
            summary: verdictData.summary
        };

        await submission.save();

        // 9. Update Issue with the Verification Status and Log Activity via Lifecycle Service
        await handleVerificationVerdict(savedResult);

        console.log(`[EvidenceCollectorWorker] Verification finished for submission ${submissionId}. Verdict: ${verdictData.verdict || verdictData.status} | Confidence: ${verdictData.confidence} | ${verdictData.stats?.verifiedCount || 0}/${verdictData.stats?.totalCheckpoints || 0} verified | RunID: ${verdictData.verificationRunId}`);

        // Dispatch domain event for project notifications
        const submissionObj = await EvidenceSubmission.findById(submissionId).populate({
            path: 'issueId',
            populate: [
                { path: 'assignedTo', select: 'firstName lastName' },
                { path: 'projectId', select: 'title' }
            ]
        });
        if (submissionObj && submissionObj.issueId) {
            let assigneeName = 'Unassigned';
            if (submissionObj.issueId.assignedTo) {
                assigneeName = `${submissionObj.issueId.assignedTo.firstName} ${submissionObj.issueId.assignedTo.lastName}`.trim();
            }
            const projectId = submissionObj.issueId.projectId._id || submissionObj.issueId.projectId;
            const projectTitle = submissionObj.issueId.projectId.title || '';

            await dispatchEvent("VERIFICATION_COMPLETED", {
                submissionId: submissionObj._id,
                issueId: submissionObj.issueId._id,
                projectId: projectId,
                projectTitle: projectTitle,
                status: verdictData.status,
                verdict: verdictData.verdict,
                confidence: verdictData.confidence,
                stats: verdictData.stats,
                summary: verdictData.summary,
                issueTitle: submissionObj.issueId.title,
                assigneeName: assigneeName,
                verificationRunId: verdictData.verificationRunId,
                humanReviewRequired: verdictData.humanReviewRequired
            });
        }

        return {
            submissionId: submission._id,
            status: verdictData.status,
            verdict: verdictData.verdict,
            verificationResultId: savedResult._id,
            verificationRunId: verdictData.verificationRunId
        };

    } catch (error) {
        console.error(`[EvidenceCollectorWorker] Error processing submission ${submissionId}:`, error);
        
        // Handle gracefully, defer to NEEDS_HUMAN_REVIEW or FAILED
        const status = error.message.includes('timeout') ? 'NEEDS_HUMAN_REVIEW' : 'FAILED';
        
        await EvidenceSubmission.findByIdAndUpdate(submissionId, { 
            status,
            'verdictSummary.summary': 'Worker failed: ' + error.message,
            'verdictSummary.overallStatus': status
        });
        throw error;
    }
}, { connection, skipConfigCheck: true });

evidenceCollectorWorker.on('completed', job => {
    console.log(`[EvidenceCollectorWorker] Job ${job.id} completed successfully`);
});

evidenceCollectorWorker.on('failed', (job, err) => {
    console.error(`[EvidenceCollectorWorker] Job ${job.id} failed with error:`, err);
});

module.exports = evidenceCollectorWorker;
