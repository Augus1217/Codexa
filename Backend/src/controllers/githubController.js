const Project = require("../models/project");
const Repository = require("../models/repository");
const Commit = require("../models/commit");
const { getInstallationAccessToken, getPrivateKey } = require("../services/githubService");
const axios = require("axios");

exports.getProjectCommits = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { page = 1, limit = 30, branch, author, search } = req.query;

        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ error: "Project not found" });
        }

        // Find connected repository
        let repository = await Repository.findOne({ projectId: project._id });
        let owner = repository?.owner;
        let name = repository?.name;

        if (project.githubRepo) {
            const cleanUrl = project.githubRepo.replace(/\/$/, "");
            const parts = cleanUrl.replace("https://github.com/", "").split("/");
            if (parts.length >= 2) {
                owner = parts[0];
                name = parts[1];
                if (!repository) {
                    repository = await Repository.findOne({ owner, name });
                    if (!repository) {
                        repository = await Repository.create({
                            teamId: project.teamId,
                            projectId: project._id,
                            githubRepositoryId: Math.floor(Math.random() * 10000000) + 10000000,
                            owner,
                            name,
                            defaultBranch: 'main',
                            installationId: project.githubInstallationId || 99999
                        });
                    } else if (!repository.projectId) {
                        repository.projectId = project._id;
                        await repository.save();
                    }
                }
            }
        }

        if (!owner || !name) {
            return res.status(404).json({ error: "No connected GitHub repository found for this project" });
        }

        const pageSize = parseInt(limit) || 30;
        const pageNum = parseInt(page) || 1;
        const targetBranch = (branch && branch !== 'All') ? branch : undefined;

        // Fetch live commits from GitHub REST API
        const { getInstallationCommits } = require("../services/githubService");
        const fetchedCommits = await getInstallationCommits(
            project.githubInstallationId || repository?.installationId || 99999,
            owner,
            name,
            targetBranch,
            pageNum,
            pageSize
        );

        let finalCommits = [];

        if (fetchedCommits && fetchedCommits.length > 0) {
            finalCommits = fetchedCommits.map(c => ({
                sha: c.sha,
                repositoryId: repository?._id,
                author: {
                    name: c.commit?.author?.name || c.author?.login || "Developer",
                    email: c.commit?.author?.email || "",
                    username: c.author?.login || c.commit?.author?.name || ""
                },
                message: c.commit?.message || "Commit",
                timestamp: c.commit?.author?.date || c.commit?.committer?.date || new Date().toISOString()
            }));

            // Save to database in background using single batch operation
            if (repository && finalCommits.length > 0) {
                const bulkOps = finalCommits.map(c => ({
                    updateOne: {
                        filter: { repositoryId: repository._id, sha: c.sha },
                        update: {
                            $set: {
                                repositoryId: repository._id,
                                sha: c.sha,
                                author: c.author,
                                message: c.message,
                                timestamp: new Date(c.timestamp)
                            }
                        },
                        upsert: true
                    }
                }));

                Commit.bulkWrite(bulkOps, { ordered: false })
                    .catch(err => console.error("Error caching commits:", err.message || err));
            }
        } else if (repository) {
            // Fallback to database query if GitHub API returned no new commits
            const query = { repositoryId: repository._id };
            if (search) {
                query['$or'] = [
                    { 'message': new RegExp(search, 'i') },
                    { 'sha': new RegExp(search, 'i') }
                ];
            }
            const skip = (pageNum - 1) * pageSize;
            finalCommits = await Commit.find(query)
                .sort({ timestamp: -1 })
                .skip(skip)
                .limit(pageSize)
                .lean();
        }

        // Apply in-memory search or author filter if present
        if (search) {
            const s = search.toLowerCase();
            finalCommits = finalCommits.filter(c => 
                c.message?.toLowerCase().includes(s) || 
                c.sha?.toLowerCase().includes(s)
            );
        }

        if (author && author !== 'All') {
            const a = author.toLowerCase();
            finalCommits = finalCommits.filter(c => 
                c.author?.name?.toLowerCase().includes(a) || 
                c.author?.username?.toLowerCase().includes(a)
            );
        }

        const hasNextPage = finalCommits.length >= pageSize;

        res.json({
            success: true,
            data: {
                commits: finalCommits,
                pagination: {
                    page: pageNum,
                    limit: pageSize,
                    total: hasNextPage ? (pageNum * pageSize) + 30 : ((pageNum - 1) * pageSize) + finalCommits.length,
                    hasNextPage,
                    hasPreviousPage: pageNum > 1
                }
            }
        });
    } catch (error) {
        console.error("Failed to fetch project commits:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.getProjectCommitDetails = async (req, res) => {
    const { projectId, sha } = req.params;
    try {
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ error: "Project not found" });
        }

        let repo = await Repository.findOne({ projectId: project._id });
        let owner = repo?.owner;
        let name = repo?.name;

        if (project.githubRepo) {
            const cleanUrl = project.githubRepo.replace(/\/$/, "");
            const parts = cleanUrl.replace("https://github.com/", "").split("/");
            if (parts.length >= 2) {
                owner = parts[0];
                name = parts[1];
                if (!repo) {
                    repo = await Repository.findOne({ owner, name });
                }
            }
        }

        const installationId = project.githubInstallationId || repo?.installationId;
        const { getCommitDetails } = require("../services/githubService");

        let commitData = null;
        if (owner && name) {
            commitData = await getCommitDetails(installationId, owner, name, sha);
        }

        if (commitData) {
            return res.json({
                success: true,
                data: {
                    ...commitData,
                    repository: {
                        name: name,
                        owner: owner,
                        fullName: `${owner}/${name}`,
                        defaultBranch: repo?.defaultBranch || 'main'
                    },
                    hasFullDiff: true
                }
            });
        }

        // Fallback to locally cached commit metadata if Git provider API cannot be reached
        const cachedCommit = await Commit.findOne({ sha });
        if (cachedCommit) {
            return res.json({
                success: true,
                data: {
                    sha: cachedCommit.sha,
                    commit: {
                        message: cachedCommit.message,
                        author: {
                            name: cachedCommit.author?.name || cachedCommit.author?.username || "Developer",
                            email: cachedCommit.author?.email || "",
                            date: cachedCommit.timestamp
                        },
                        verification: { verified: false, reason: "unsigned" }
                    },
                    author: {
                        login: cachedCommit.author?.username || cachedCommit.author?.name || "Developer",
                        avatar_url: null
                    },
                    repository: {
                        name: name || project.name,
                        owner: owner || "Repository",
                        fullName: owner && name ? `${owner}/${name}` : project.name,
                        defaultBranch: repo?.defaultBranch || 'main'
                    },
                    stats: {
                        total: 0,
                        additions: 0,
                        deletions: 0
                    },
                    files: [],
                    hasFullDiff: false,
                    diffError: "Unable to retrieve the complete diff from the Git provider. The commit metadata was found, but line-by-line file changes could not be fetched from GitHub."
                }
            });
        }

        return res.status(404).json({
            success: false,
            error: `Commit ${sha} could not be found.`
        });
    } catch (error) {
        console.error("Failed to fetch commit details:", error);
        return res.status(500).json({
            success: false,
            error: "Internal server error fetching commit details."
        });
    }
};
