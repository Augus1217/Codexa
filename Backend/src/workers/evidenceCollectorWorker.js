const { Worker } = require('bullmq');
const { connection } = require('../configs/queue');
const EvidenceSubmission = require('../models/evidenceSubmission');
const VerificationResult = require('../models/verificationResult');
const { collectEvidencePackage } = require('../services/evidencePackageService');
const { verifyEvidence } = require('../services/verificationEngine');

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

        // 4. Mark as ANALYZING
        submission.status = 'ANALYZING';
        submission.evidencePackage = evidencePackage;
        await submission.save();

        // 5. Execute Multi-Pass Verification Engine
        console.log(`[EvidenceCollectorWorker] Running multi-pass verification engine for submission ${submissionId}...`);
        const verdictData = await verifyEvidence(evidencePackage);

        // 6. Save Immutable Verification Result Record
        const verificationResult = new VerificationResult({
            issueId: submission.issueId,
            submissionId: submission._id,
            contractId: submission.contractId,
            contractVersion: submission.contractVersion,
            repositoryId: submission.repositoryId,
            status: verdictData.status,
            confidence: verdictData.confidence,
            summary: verdictData.summary,
            pass1_intent: verdictData.pass1_intent,
            pass2_behavior: verdictData.pass2_behavior,
            pass3_adversarial: verdictData.pass3_adversarial,
            pass4_testReality: verdictData.pass4_testReality,
            pass5_consistency: verdictData.pass5_consistency,
            pass6_scopeAndRegression: verdictData.pass6_scopeAndRegression,
            checkpointVerdicts: verdictData.checkpointVerdicts,
            stats: verdictData.stats,
            executedAt: new Date()
        });

        const savedResult = await verificationResult.save();

        // 7. Update Submission with final Verdict
        submission.status = verdictData.status;
        submission.verificationResultId = savedResult._id;
        submission.verdictSummary = {
            overallStatus: verdictData.status,
            confidence: verdictData.confidence,
            totalCheckpoints: verdictData.stats.totalCheckpoints,
            verifiedCount: verdictData.stats.verifiedCount,
            summary: verdictData.summary
        };

        await submission.save();

        // 8. Update Issue with the Verification Status
        const Issue = require('../models/issue');
        await Issue.findByIdAndUpdate(submission.issueId, {
            verificationStatus: verdictData.status,
            lastVerifiedAt: new Date()
        });

        console.log(`[EvidenceCollectorWorker] Verification finished for submission ${submissionId}. Verdict: ${verdictData.status} (${verdictData.stats.verifiedCount}/${verdictData.stats.totalCheckpoints} verified)`);

        return {
            submissionId: submission._id,
            status: verdictData.status,
            verificationResultId: savedResult._id
        };

    } catch (error) {
        console.error(`[EvidenceCollectorWorker] Error processing submission ${submissionId}:`, error);
        await EvidenceSubmission.findByIdAndUpdate(submissionId, { 
            status: 'FAILED',
            'verdictSummary.summary': error.message
        });
        throw error;
    }
}, { connection });

evidenceCollectorWorker.on('completed', job => {
    console.log(`[EvidenceCollectorWorker] Job ${job.id} completed successfully`);
});

evidenceCollectorWorker.on('failed', (job, err) => {
    console.error(`[EvidenceCollectorWorker] Job ${job.id} failed with error:`, err);
});

module.exports = evidenceCollectorWorker;
