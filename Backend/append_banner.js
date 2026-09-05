const fs = require('fs');

let content = fs.readFileSync('src/controllers/projectController.js', 'utf8');

const bannerLogic = `
const cloudinary = require("cloudinary").v2;
const getDataUrl = require("../utils/buffer");
const Repository = require("../models/repository");
const axios = require("axios");

async function uploadProjectBanner(req, res) {
  try {
    const { projectId } = req.params;
    const teamId = req.params.teamId || null;
    
    // Authorization check
    const query = { _id: projectId, archivedAt: null };
    if (teamId) {
        query.teamId = teamId;
    } else {
        query.teamId = null;
        query.createdBy = req.user._id;
    }

    const project = await Project.findOne(query);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const fileBuffer = getDataUrl(file);

    // Delete old banner if it exists and is from cloudinary
    if (project.banner && project.banner.source === 'cloudinary' && project.banner.public_id) {
        try {
            await cloudinary.uploader.destroy(project.banner.public_id);
        } catch (err) {
            console.error("Failed to delete old cloudinary banner:", err.message);
        }
    }

    const cloud = await cloudinary.uploader.upload(fileBuffer.content, {
        folder: "CodeSarthi-ProjectBanners",
        resource_type: "image",
        transformation: [
            { width: 1200, height: 400, crop: "fill", gravity: "center", quality: "auto", fetch_format: "auto" }
        ]
    });

    project.banner = {
        url: cloud.secure_url,
        source: 'cloudinary',
        public_id: cloud.public_id
    };

    await project.save();
    res.json({ project });

  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function fetchGithubBanner(req, res) {
  try {
    const { projectId } = req.params;
    const teamId = req.params.teamId || null;
    
    const query = { _id: projectId, archivedAt: null };
    if (teamId) {
        query.teamId = teamId;
    } else {
        query.teamId = null;
        query.createdBy = req.user._id;
    }

    const project = await Project.findOne(query);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (!project.githubRepo) {
        return res.status(400).json({ error: 'Project is not linked to a GitHub repository' });
    }

    // Attempt to find repo using github integration models if available
    const repository = await Repository.findOne({ projectId: project._id });
    
    // Extract owner and repo
    let owner, repoName;
    if (repository) {
        owner = repository.owner;
        repoName = repository.name;
    } else {
        const parts = project.githubRepo.replace('https://github.com/', '').split('/');
        owner = parts[0];
        repoName = parts[1];
    }
    
    if (!owner || !repoName) {
         return res.status(400).json({ error: 'Invalid GitHub repository URL' });
    }

    // Fallback: Fetch directly via public API (this works for public repos without token)
    // First, fetch the repo details to get default branch
    let defaultBranch = 'main';
    try {
        const repoRes = await axios.get(\`https://api.github.com/repos/\${owner}/\${repoName}\`);
        defaultBranch = repoRes.data.default_branch || 'main';
    } catch(err) {
        // Ignore and fallback to main
    }

    // Try finding a banner image in the root of the default branch
    let treeRes;
    try {
        treeRes = await axios.get(\`https://api.github.com/repos/\${owner}/\${repoName}/git/trees/\${defaultBranch}\`);
    } catch(err) {
        return res.status(404).json({ error: 'Could not fetch repository contents.' });
    }
    
    const tree = treeRes.data.tree;
    const bannerRegex = /^(banner|cover|hero|thumbnail|preview)\\.(png|jpg|jpeg|webp)$/i;
    
    const bannerFile = tree.find(file => bannerRegex.test(file.path));
    
    if (!bannerFile) {
        return res.status(404).json({ error: 'No suitable banner image found in the repository root (e.g. banner.png, cover.jpg)' });
    }

    // Construct raw URL
    const rawUrl = \`https://raw.githubusercontent.com/\${owner}/\${repoName}/\${defaultBranch}/\${bannerFile.path}\`;

    // Save to project
    // Don't delete cloudinary asset here, wait for remove banner action to do that, 
    // or if we overwrite, we should delete the old one. Let's delete if it exists
    if (project.banner && project.banner.source === 'cloudinary' && project.banner.public_id) {
        try {
            await cloudinary.uploader.destroy(project.banner.public_id);
        } catch (err) {
            console.error("Failed to delete old cloudinary banner:", err.message);
        }
    }

    project.banner = {
        url: rawUrl,
        source: 'github',
        public_id: null
    };

    await project.save();
    res.json({ project });

  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function removeProjectBanner(req, res) {
  try {
    const { projectId } = req.params;
    const teamId = req.params.teamId || null;
    
    const query = { _id: projectId, archivedAt: null };
    if (teamId) {
        query.teamId = teamId;
    } else {
        query.teamId = null;
        query.createdBy = req.user._id;
    }

    const project = await Project.findOne(query);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.banner && project.banner.source === 'cloudinary' && project.banner.public_id) {
        try {
            await cloudinary.uploader.destroy(project.banner.public_id);
        } catch (err) {
            console.error("Failed to delete cloudinary banner:", err.message);
        }
    }

    project.banner = {
        url: null,
        source: null,
        public_id: null
    };

    await project.save();
    res.json({ project });

  } catch (err) {
    return handleRouteError(err, res);
  }
}
`;

// Insert the new logic before module.exports
content = content.replace('module.exports = {', bannerLogic + '\nmodule.exports = {\n  uploadProjectBanner,\n  fetchGithubBanner,\n  removeProjectBanner,');
fs.writeFileSync('src/controllers/projectController.js', content);
