const Project = require("../models/project");
const Repository = require("../models/repository");
const Commit = require("../models/commit");
const { getInstallationAccessToken, getPrivateKey } = require("../services/githubService");
const axios = require("axios");

exports.getProjectCommits = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { page = 1, limit = 20, branch, author, search } = req.query;

        const project = await Project.findById(projectId);
        if (!project || !project.repositoryId) {
            return res.status(404).json({ error: "Project or connected repository not found" });
        }

        // Build query for MongoDB Commit collection
        const query = { repositoryId: project.repositoryId };

        if (author && author !== 'All') {
            // we can filter by name, username or email based on the author object in Commit schema
            // A simple regex approach or exact match if you stored exact IDs
            query['author.name'] = new RegExp(author, 'i');
        }

        if (search) {
            query['message'] = new RegExp(search, 'i');
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const commits = await Commit.find(query)
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .lean();

        const total = await Commit.countDocuments(query);
        const hasNextPage = skip + commits.length < total;

        res.json({
            success: true,
            data: {
                commits,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    hasNextPage,
                    hasPreviousPage: parseInt(page) > 1
                }
            }
        });
    } catch (error) {
        console.error("Failed to fetch project commits:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.getProjectCommitDetails = async (req, res) => {
    try {
        const { projectId, sha } = req.params;
        const project = await Project.findById(projectId).populate('repositoryId');
        if (!project || !project.repositoryId) {
            return res.status(404).json({ error: "Project or connected repository not found" });
        }

        const repo = project.repositoryId;
        const installationId = project.githubInstallationId;

        if (!installationId || !getPrivateKey()) {
            // Mock response if GitHub app not configured
            return res.json({
                success: true,
                data: {
                    sha,
                    files: [
                        { filename: 'src/example.js', status: 'modified', additions: 10, deletions: 2, patch: '@@ -1,5 +1,10 @@\n+ // mock patch' }
                    ],
                    stats: { total: 12, additions: 10, deletions: 2 }
                }
            });
        }

        const token = await getInstallationAccessToken(installationId);
        
        const response = await axios.get(
            `https://api.github.com/repos/${repo.owner}/${repo.name}/commits/${sha}`,
            {
                headers: {
                    Authorization: `token ${token}`,
                    Accept: "application/vnd.github+json",
                    "User-Agent": "CodeSarthi-App",
                },
            }
        );

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error("Failed to fetch commit details:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
