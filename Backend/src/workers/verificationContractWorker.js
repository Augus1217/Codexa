const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');
const VerificationContractGeneration = require('../models/verificationContractGeneration');
const VerificationContract = require('../models/verificationContract');
const Issue = require('../models/issue');
const TeamMember = require('../models/teamMember');
const { generateContractForIssue } = require('../services/contractGenerationService');
const { getSockets } = require('../Socket/Services/OnlineUserManager');

const connection = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null // Required by BullMQ
});

const verificationQueue = new Queue('verification-contract-generation', { connection, skipConfigCheck: true });

// Helper to emit websocket events to team members or issue creator
async function emitToWatchers(issue, event, payload) {
    try {
        // Find team members
        const teamMembers = await TeamMember.find({ teamId: issue.teamId, status: 'active' });
        const userIds = teamMembers.map(m => m.userId.toString());
        // Always include the issue creator
        if (issue.createdBy && !userIds.includes(issue.createdBy.toString())) {
            userIds.push(issue.createdBy.toString());
        }

        const rawMessage = JSON.stringify({
            does: event,
            data: payload
        });

        for (const userId of userIds) {
            const sockets = getSockets(userId);
            if (sockets && sockets.size > 0) {
                sockets.forEach(socket => {
                    if (socket.readyState === 1) { // OPEN
                        socket.send(rawMessage);
                    }
                });
            }
        }
    } catch (err) {
        console.error("Error emitting to watchers:", err);
    }
}

async function updateState(generationId, updateFields, issue) {
    const updated = await VerificationContractGeneration.findByIdAndUpdate(
        generationId,
        { $set: updateFields },
        { returnDocument: 'after' }
    );
    if (updated && issue) {
        // Payload expected by frontend
        const payload = {
            generationId: updated._id,
            issueId: updated.issueId,
            status: updated.status,
            stage: updated.stage,
            stages: updated.stages
        };
        await emitToWatchers(issue, 'verification:generation:stage', payload);
    }
    return updated;
}

const worker = new Worker('verification-contract-generation', async (job) => {
    const { generationId, issueId } = job.data;
    const issue = await Issue.findById(issueId);

    try {
        // Mark as processing
        await updateState(generationId, { 
            status: 'processing', 
            stage: 'issue_analysis',
            'stages.issueAnalysis': 'processing',
            startedAt: new Date()
        }, issue);

        // Analyze issue
        await new Promise(r => setTimeout(r, 1000)); // Simulate async stage progress for UI
        await updateState(generationId, { 
            stage: 'repository_analysis',
            'stages.issueAnalysis': 'completed',
            'stages.repositoryAnalysis': 'processing'
        }, issue);

        // Analyze repository
        await new Promise(r => setTimeout(r, 1000));
        await updateState(generationId, { 
            stage: 'subtask_generation',
            'stages.repositoryAnalysis': 'completed',
            'stages.subtaskGeneration': 'processing'
        }, issue);

        // Generate contract logic (this handles subtasks, effort estimation, and contract assembly)
        // Since contractGenerationService.js generates everything in one shot via Gemini API,
        // we'll update stage to effort estimation after we call it (or just during).
        await updateState(generationId, { 
            stage: 'effort_estimation',
            'stages.subtaskGeneration': 'completed',
            'stages.effortEstimation': 'processing'
        }, issue);

        // This calls the AI and persists the contract in VerificationContract collection
        const finalContract = await generateContractForIssue(issueId);

        await updateState(generationId, { 
            stage: 'contract_assembly',
            'stages.effortEstimation': 'completed',
            'stages.contractAssembly': 'processing'
        }, issue);

        await new Promise(r => setTimeout(r, 1000)); // final flush

        // Completed
        await updateState(generationId, { 
            status: 'completed',
            stage: 'completed',
            'stages.contractAssembly': 'completed',
            completedAt: new Date()
        }, issue);

        // Emit final completion event
        await emitToWatchers(issue, 'verification:generation:completed', {
            generationId,
            issueId,
            status: 'completed',
            contractId: finalContract._id
        });

    } catch (err) {
        console.error("Worker failed for generation", generationId, err);
        const errMessage = err.message || "An unknown error occurred during AI generation.";
        
        await updateState(generationId, {
            status: 'failed',
            error: { code: "GENERATION_FAILED", message: errMessage },
            completedAt: new Date()
        }, issue);

        await emitToWatchers(issue, 'verification:generation:failed', {
            generationId,
            issueId,
            status: 'failed',
            error: errMessage
        });

        // Let BullMQ handle retry if transient, but we explicitly throw
        throw err;
    }
}, { 
    connection,
    concurrency: 1, // prevent hitting rate limits too aggressively
    skipConfigCheck: true
});

worker.on('failed', (job, err) => {
    console.error(`Verification Generation Job ${job.id} failed:`, err.message);
});

module.exports = {
    verificationQueue
};
