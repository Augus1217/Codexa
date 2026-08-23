const { Worker } = require('bullmq');
const { connection } = require('../configs/queue');
const EvidenceSubmission = require('../models/evidenceSubmission');

// Initialize the worker
const evidenceCollectorWorker = new Worker('evidence-collection', async job => {
    const { submissionId, issueId, artifacts } = job.data;
    console.log(`[EvidenceCollectorWorker] Processing submission ${submissionId} for issue ${issueId}`);

    try {
        // Find the submission
        const submission = await EvidenceSubmission.findById(submissionId);
        if (!submission) {
            console.error(`[EvidenceCollectorWorker] Submission ${submissionId} not found`);
            return;
        }

        // 1. Mark as ANALYZING
        submission.status = 'ANALYZING';
        await submission.save();

        // Broadcast status update (removed to prevent crash, can be implemented later)

        // 2. Here we would normally collect the detailed diffs and package them up for Phase 9
        // This is simulated delay for now
        await new Promise(resolve => setTimeout(resolve, 3000));

        // 3. Keep in analyzing state or move to verification queue (for Phase 9)
        // For now, we will just leave it in ANALYZING or transition to a pseudo state
        // The prompt says "Later Phase 9 replaces the queued state with the actual verification result."
        
        console.log(`[EvidenceCollectorWorker] Finished collecting evidence for submission ${submissionId}`);
    } catch (error) {
        console.error(`[EvidenceCollectorWorker] Error processing submission ${submissionId}:`, error);
        
        // Mark as FAILED on error
        await EvidenceSubmission.findByIdAndUpdate(submissionId, { status: 'FAILED' });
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
