const Project = require("../models/project");
const Repository = require("../models/repository");
const ArchitectureAnalysis = require("../models/architectureAnalysis");
const architectureService = require("../services/architectureService");

/**
 * Resolve repository owner/name from a project
 */
function resolveRepoFromProject(project, repository) {
  let owner = repository?.owner;
  let name = repository?.name;

  if (project.githubRepo) {
    const cleanUrl = project.githubRepo.replace(/\/$/, "");
    const parts = cleanUrl.replace("https://github.com/", "").split("/");
    if (parts.length >= 2) {
      owner = parts[0];
      name = parts[1];
    }
  }

  return { owner, name };
}

/**
 * Helper to determine unified repository status
 */
function getRepositoryStatus(project, repository) {
  if (!repository) return 'NOT_CONNECTED';
  switch (repository.syncStatus) {
    case 'QUEUED':
    case 'SYNCING':
      return 'SYNCING';
    case 'FAILED':
      return 'SYNC_FAILED';
    case 'COMPLETED':
      return 'SYNCED';
    default:
      return 'NOT_CONNECTED';
  }
}

/**
 * Helper to determine if generation is allowed
 */
function isGenerationAllowed(repoStatus) {
  return repoStatus === 'SYNCED';
}

/**
 * GET /projects/:projectId/architecture
 * Get the latest completed architecture analysis for a project
 */
exports.getArchitecture = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, error: "Project not found" });
    }

    const repository = await Repository.findOne({ projectId: project._id });
    const repoStatus = getRepositoryStatus(project, repository);
    const generationAllowed = isGenerationAllowed(repoStatus);
    const { owner, name } = resolveRepoFromProject(project, repository);

    // Find latest analysis
    const analysis = await ArchitectureAnalysis.findOne({
      projectId: project._id,
      status: { $in: ['completed', 'running', 'queued', 'failed'] }
    }).sort({ createdAt: -1 });

    // Timeout check (3 minutes = 180000 ms)
    if (analysis && ['queued', 'running'].includes(analysis.status)) {
      const now = new Date();
      if (now - new Date(analysis.updatedAt) > 3 * 60 * 1000) {
        await require('../models/architectureAnalysis').updateOne(
          { _id: analysis._id },
          { $set: { status: 'failed', error: 'Analysis timed out after 3 minutes. Please try again.' } }
        );
        analysis.status = 'failed';
        analysis.error = 'Analysis timed out after 3 minutes. Please try again.';
      }
    }

    let isStale = false;
    if (analysis && analysis.status === 'completed' && repository && repository.lastSyncAt) {
        if (new Date(repository.lastSyncAt) > new Date(analysis.analyzedAt)) {
            isStale = true;
        }
    }

    return res.status(200).json({
      success: true,
      data: {
        architecture: analysis && analysis.status === 'completed' ? analysis.architecture : null,
        repository: {
          connected: !!repository,
          status: repoStatus,
          owner: owner || null,
          name: name || null
        },
        generationAllowed,
        isStale,
        analysisStatus: analysis ? analysis.status : 'none',
        progress: analysis ? analysis.progress : null,
        commitSha: analysis ? analysis.commitSha : null,
        analyzedAt: analysis ? analysis.analyzedAt : null,
        error: analysis && analysis.status === 'failed' ? analysis.error : null
      }
    });

  } catch (error) {
    console.error("Failed to get architecture:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * POST /projects/:projectId/architecture/analyze
 * Start a new architecture analysis
 */
exports.startAnalysis = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, error: "Project not found" });
    }

    const repository = await Repository.findOne({ projectId: project._id });
    const repoStatus = getRepositoryStatus(project, repository);
    const generationAllowed = isGenerationAllowed(repoStatus);

    if (!generationAllowed) {
      return res.status(409).json({
        success: false,
        code: "REPOSITORY_NOT_ESTABLISHED",
        message: "Repository is not established. Connect and sync a repository before generating the architecture."
      });
    }

    const { owner, name } = resolveRepoFromProject(project, repository);
    if (!owner || !name) {
      return res.status(409).json({
        success: false,
        code: "REPOSITORY_NOT_ESTABLISHED",
        message: "No GitHub repository connected to this project."
      });
    }

    const installationId = project.githubInstallationId || repository?.installationId || 99999;
    const defaultBranch = repository?.defaultBranch || 'main';

    const { force } = req.query;

    // Check if analysis is already running
    const existingRunning = await ArchitectureAnalysis.findOne({
      projectId: project._id,
      status: { $in: ['queued', 'running'] }
    });

    if (existingRunning) {
      const now = new Date();
      if (now - new Date(existingRunning.updatedAt) > 3 * 60 * 1000) {
        // Timed out, mark as failed so we can start a new one
        await require('../models/architectureAnalysis').updateOne(
          { _id: existingRunning._id },
          { $set: { status: 'failed', error: 'Analysis timed out after 3 minutes. Please try again.' } }
        );
      } else {
        return res.status(200).json({
          success: true,
          data: {
             analysisStatus: existingRunning.status,
             message: 'Analysis is already in progress.',
             progress: existingRunning.progress,
             analysisId: existingRunning._id
          }
        });
      }
    }

    // Check SHA-based cache — skip re-analysis if HEAD hasn't changed
    if (force !== 'true') {
      try {
        const { getInstallationCommits } = require("../services/githubService");
        const headResult = await getInstallationCommits(installationId, owner, name, defaultBranch, 1, 1);
        const headSha = headResult.commits?.[0]?.sha;

        if (headSha) {
          const cachedAnalysis = await ArchitectureAnalysis.findOne({
            projectId: project._id,
            commitSha: headSha,
            status: 'completed'
          });

          if (cachedAnalysis) {
            return res.status(200).json({
              success: true,
              data: {
                analysisStatus: 'completed',
                message: 'Analysis is already up-to-date for the current HEAD.',
                architecture: cachedAnalysis.architecture,
                repositoryMeta: cachedAnalysis.repositoryMeta,
                commitSha: cachedAnalysis.commitSha,
                analyzedAt: cachedAnalysis.analyzedAt,
                cached: true
              }
            });
          }
        }
      } catch (e) {
        // Non-critical — proceed with analysis anyway
      }
    }

    // Create new analysis record
    const analysis = await ArchitectureAnalysis.create({
      projectId: project._id,
      repositoryId: repository._id,
      status: 'queued',
      progress: {
        currentStep: 'queued',
        completedSteps: [],
        totalSteps: 8,
        percentage: 0
      }
    });

    const { projectTasksQueue } = require('../workers/projectTasksWorker');
    await projectTasksQueue.add('architecture-analysis', {
      analysisId: analysis._id,
      owner,
      name,
      installationId,
      defaultBranch,
      repositoryId: repository._id
    });

    return res.status(202).json({
      success: true,
      data: {
        analysisStatus: 'queued',
        message: 'Architecture analysis has been queued.',
        analysisId: analysis._id,
        progress: analysis.progress
      }
    });

  } catch (error) {
    console.error("Failed to start architecture analysis:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * GET /projects/:projectId/architecture/status
 * Poll analysis status
 */
exports.getAnalysisStatus = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    const repository = await Repository.findOne({ projectId });
    const repoStatus = getRepositoryStatus(project, repository);

    const analysis = await ArchitectureAnalysis.findOne({
      projectId
    }).sort({ createdAt: -1 }).select('status progress commitSha analyzedAt error repositoryMeta updatedAt');

    if (!analysis) {
      return res.status(200).json({ 
        success: true, 
        data: { 
            analysisStatus: 'none',
            repository: { status: repoStatus, connected: !!repository }
        } 
      });
    }

    // Timeout check (3 minutes = 180000 ms)
    if (['queued', 'running'].includes(analysis.status)) {
      const now = new Date();
      if (now - new Date(analysis.updatedAt) > 3 * 60 * 1000) {
        await ArchitectureAnalysis.updateOne(
          { _id: analysis._id },
          { $set: { status: 'failed', error: 'Analysis timed out after 3 minutes. Please try again.' } }
        );
        analysis.status = 'failed';
        analysis.error = 'Analysis timed out after 3 minutes. Please try again.';
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        analysisStatus: analysis.status,
        progress: analysis.progress,
        commitSha: analysis.commitSha,
        analyzedAt: analysis.analyzedAt,
        error: analysis.status === 'failed' ? analysis.error : null,
        repository: { status: repoStatus, connected: !!repository }
      }
    });

  } catch (error) {
    console.error("Failed to get analysis status:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * GET /projects/:projectId/architecture/files
 * Get file tree from latest analysis
 */
exports.getArchitectureFiles = async (req, res) => {
  try {
    const { projectId } = req.params;

    const analysis = await ArchitectureAnalysis.findOne({
      projectId,
      status: 'completed'
    }).sort({ createdAt: -1 }).select('architecture.files');

    if (!analysis) {
      return res.status(404).json({ error: 'No completed analysis found' });
    }

    return res.status(200).json({
      files: analysis.architecture?.files || []
    });

  } catch (error) {
    console.error("Failed to get architecture files:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * GET /projects/:projectId/architecture/dependencies
 * Get dependencies from latest analysis
 */
exports.getArchitectureDependencies = async (req, res) => {
  try {
    const { projectId } = req.params;

    const analysis = await ArchitectureAnalysis.findOne({
      projectId,
      status: 'completed'
    }).sort({ createdAt: -1 }).select('architecture.dependencies architecture.applications');

    if (!analysis) {
      return res.status(404).json({ error: 'No completed analysis found' });
    }

    return res.status(200).json({
      dependencies: analysis.architecture?.dependencies || [],
      applications: analysis.architecture?.applications || []
    });

  } catch (error) {
    console.error("Failed to get architecture dependencies:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * GET /projects/:projectId/architecture/languages
 * Get language composition from latest analysis
 */
exports.getArchitectureLanguages = async (req, res) => {
  try {
    const { projectId } = req.params;

    const analysis = await ArchitectureAnalysis.findOne({
      projectId,
      status: 'completed'
    }).sort({ createdAt: -1 }).select('architecture.languages');

    if (!analysis) {
      return res.status(404).json({ error: 'No completed analysis found' });
    }

    return res.status(200).json({
      languages: analysis.architecture?.languages || []
    });

  } catch (error) {
    console.error("Failed to get architecture languages:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
