const { Worker, Queue } = require('bullmq');
const { connection } = require('../configs/queue');
const architectureService = require('../services/architectureService');
const ArchitectureAnalysis = require("../models/architectureAnalysis");
const { runPostSyncPipeline } = require('./postSyncPipelineWorker');

const projectTasksQueue = new Queue('projectTasks', { connection });

const projectTasksWorker = new Worker('projectTasks', async (job) => {
    console.log(`[ProjectTasks] Processing job: ${job.name} (${job.id})`);
    
    if (job.name === 'architecture-analysis') {
        const { analysisId, owner, name, installationId, defaultBranch, repositoryId } = job.data;
        const analysis = await ArchitectureAnalysis.findById(analysisId);
        if (!analysis) throw new Error("Analysis record not found");
        
        // Re-validate repository
        const Repository = require('../models/repository');
        const repo = await Repository.findById(repositoryId);
        if (!repo || repo.syncStatus !== 'COMPLETED') {
            analysis.status = 'failed';
            analysis.error = 'Repository is not established or synced. Generation cancelled.';
            await analysis.save();
            console.log(`[ProjectTasks] Architecture job cancelled: generationId=${analysisId} repositoryStatus=${repo ? repo.syncStatus : 'DISCONNECTED'}`);
            throw new Error("REPOSITORY_NOT_ESTABLISHED");
        }
        
        analysis.status = 'running';
        await analysis.save();
        
        await architectureService.runAnalysis(analysis, owner, name, installationId, defaultBranch);
        
        return { success: true };
    } 
    else if (job.name === 'post-sync-pipeline') {
        const { projectId, repositoryId } = job.data;
        // Optionally pass job to update progress
        await runPostSyncPipeline(projectId, repositoryId, job);
        return { success: true };
    }
}, { connection, concurrency: 5 });

projectTasksWorker.on('failed', async (job, err) => {
    console.error(`[ProjectTasks] Job ${job.name} failed:`, err);
    if (job.name === 'architecture-analysis') {
        try {
            await ArchitectureAnalysis.updateOne(
                { _id: job.data.analysisId },
                { $set: { status: 'failed', error: err.message || 'Unknown error occurred.' } }
            );
        } catch (e) {
            console.error("Failed to update analysis failure state", e);
        }
    }
});

module.exports = { projectTasksQueue, projectTasksWorker };
