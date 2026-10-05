const Project = require("../models/project");
const Repository = require("../models/repository");
const DocumentationSuggestion = require("../models/documentationSuggestion");
const githubService = require("../services/githubService");

async function runPostSyncPipeline(projectId, repositoryId) {
  console.log(`Starting POST-SYNC PIPELINE for Project ${projectId}`);
  try {
    const repository = await Repository.findById(repositoryId);
    if (!repository) throw new Error("Repository not found");

    const { owner, name, installationId, defaultBranch } = repository;
    
    // 1. Refresh Architecture
    // We assume there's a way to refresh architecture or we can trigger it. 
    // Currently architectureAnalysis.js exists. Let's see if there is an architectureService.
    console.log(`Step 1: Refresh Architecture for ${owner}/${name}`);
    try {
        const { analyzeArchitecture } = require("../services/architectureService") || {};
        if (analyzeArchitecture) {
            await analyzeArchitecture(projectId, repositoryId);
        }
    } catch(err) {
        console.error("Architecture refresh failed or not available:", err.message);
    }

    // 2. Scan Repository for Markdown files
    console.log(`Step 2: Scan Repository for Markdown files on branch ${defaultBranch}`);
    
    let markdownFiles = [];

    // Helper for manual recursive traversal if truncated
    async function traverseTree(sha, currentPath = '') {
        const treeData = await githubService.getRepositoryTree(installationId, owner, name, sha, false);
        if (!treeData || !treeData.tree) return;
        
        for (const item of treeData.tree) {
            const itemPath = currentPath ? `${currentPath}/${item.path}` : item.path;
            if (item.type === 'blob' && itemPath.toLowerCase().endsWith('.md')) {
                markdownFiles.push({ ...item, path: itemPath });
            } else if (item.type === 'tree') {
                // To avoid rate limiting, we could do this sequentially or batch them
                await traverseTree(item.sha, itemPath);
            }
        }
    }

    try {
        const rootTreeData = await githubService.getRepositoryTree(installationId, owner, name, defaultBranch, true);
        if (rootTreeData && rootTreeData.tree) {
            if (rootTreeData.truncated) {
                console.log('Tree truncated. Falling back to manual recursive traversal...');
                await traverseTree(defaultBranch);
            } else {
                markdownFiles = rootTreeData.tree
                    .filter(item => item.type === 'blob' && item.path.toLowerCase().endsWith('.md'))
                    .map(item => ({ ...item, path: item.path })); // Ensure path is kept
            }
        }
    } catch(err) {
        console.error("Failed to fetch repository tree:", err.message);
    }
        
    console.log(`Found ${markdownFiles.length} Markdown files. Fetching content...`);
    for (const file of markdownFiles) {
            try {
                // Check if suggestion already exists
                const existing = await DocumentationSuggestion.findOne({ projectId, path: file.path });
                if (existing && existing.status !== 'pending') {
                    continue; // Skip if already handled
                }

                const contentData = await githubService.getFileContent(installationId, owner, name, file.path, defaultBranch);
                if (contentData) {
                    await DocumentationSuggestion.findOneAndUpdate(
                        { projectId, path: file.path },
                        {
                            repositoryId,
                            name: file.path.split('/').pop(),
                            content: contentData,
                            status: existing ? existing.status : 'pending'
                        },
                        { upsert: true }
                    );
                }
            } catch(fileErr) {
                console.error(`Failed to fetch/save markdown for ${file.path}:`, fileErr.message);
            }
        }

    console.log(`POST-SYNC PIPELINE completed for Project ${projectId}`);
  } catch (error) {
    console.error(`Post-sync pipeline failed for Project ${projectId}:`, error);
  }
}

module.exports = { runPostSyncPipeline };
