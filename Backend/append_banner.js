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

    // Fetch directly from GitHub repo page to extract the Social Preview (og:image)
    let rawUrl;
    try {
        const htmlRes = await axios.get(\`https://github.com/\${owner}/\${repoName}\`);
        const html = htmlRes.data;
        const ogImageMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
        
        if (ogImageMatch && ogImageMatch[1]) {
            rawUrl = ogImageMatch[1];
        } else {
             return res.status(404).json({ error: 'No social preview image found for this repository.' });
        }
    } catch(err) {
        return res.status(404).json({ error: 'Could not fetch repository page. It might be private.' });
    }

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
