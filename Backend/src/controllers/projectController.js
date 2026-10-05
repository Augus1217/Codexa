const mongoose = require("mongoose");
const Project = require("../models/project");
const Issue = require("../models/issue");
const { handleRouteError } = require("../utils/handleRouteError");
const { broadcastService } = require("../Socket/Services/BroadcastService");
const Message = require("../models/message");
const Conversation = require("../models/conversation");
const Team = require("../models/team");
const crypto = require("crypto");
const GithubInstallState = require("../models/githubInstallState");

async function createProject(req, res) {
  try {
    const { teamId } = req.params;
    const { title, description, status, priority } = req.body;

    const project = await Project.create({
      teamId,
      title,
      description,
      status: status || 'planning',
      priority: priority || 'medium',
      createdBy: req.user._id
    });
    const populatedProject = await Project.findById(project._id).populate('createdBy', 'firstName lastName photoUrl');

    res.status(201).json({ project: populatedProject });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function listProjects(req, res) {
  try {
    const { teamId } = req.params;
    const { status, priority } = req.query;

    const filter = { teamId, archivedAt: null };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const projects = await Project.find(filter).sort({ createdAt: -1 }).populate('createdBy', 'firstName lastName photoUrl');
    res.json({ projects });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getProjectDetails(req, res) {
  try {
    const { projectId, teamId } = req.params;
    const project = await Project.findOne({ _id: projectId, teamId, archivedAt: null }).populate('createdBy', 'firstName lastName photoUrl');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const Repository = require('../models/repository');
    const repository = await Repository.findOne({ projectId: project._id });

    res.json({ project, repository });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function updateProject(req, res) {
  try {
    const { projectId, teamId } = req.params;

    const projectExists = await Project.findOne({ _id: projectId, teamId, archivedAt: null });
    if (!projectExists) return res.status(404).json({ error: 'Project not found' });

    if (req.body.githubRepo !== undefined) {
      if (projectExists.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'Only the creator of this project has permission to link it with GitHub.' });
      }
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'links', 'githubRepo', 'visibility', 'banner'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (updates.visibility === 'public' && !projectExists.publicSlug) {
      // Generate a new public slug based on the title
      const baseSlug = (projectExists.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const randomStr = crypto.randomBytes(4).toString('hex');
      updates.publicSlug = `${baseSlug}-${randomStr}`;
    }

    const project = await Project.findOneAndUpdate(
      { _id: projectId, teamId, archivedAt: null },
      updates,
      { returnDocument: 'after', runValidators: true }
    ).populate('createdBy', 'firstName lastName photoUrl');

    res.json({ project });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function archiveProject(req, res) {
  try {
    const { projectId, teamId } = req.params;
    const project = await Project.findOneAndUpdate(
      { _id: projectId, teamId, archivedAt: null },
      { archivedAt: new Date() },
      { returnDocument: 'after' }
    );
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function deleteProject(req, res) {
  try {
    const { projectId, teamId } = req.params;
    const project = await Project.findOneAndDelete({ _id: projectId, teamId });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    await Issue.deleteMany({ projectId, teamId });
    res.json({ success: true });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function notifyLeaderToLink(req, res) {
  try {
    const { teamId, projectId } = req.params;

    const project = await Project.findOne({ _id: projectId, teamId, archivedAt: null });
    if (!project) return res.status(404).json({ error: 'Project not found or archived' });

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ error: 'Team not found' });

    if (!team.generalConversationId) {
      return res.status(400).json({ error: 'Team general chat is not configured' });
    }

    const conversation = await Conversation.findById(team.generalConversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'General conversation not found' });
    }

    const sender = req.user;

    const content = `[GITHUB_NOTIFICATION]:${JSON.stringify({
      projectId: project._id,
      projectName: project.title,
      senderName: `${sender.firstName} ${sender.lastName}`
    })}`;

    const messageStored = new Message({
      conversation_id: conversation._id,
      sender_id: sender._id,
      content: content,
      messageType: 'text',
      status: "sent"
    });

    await messageStored.save();

    conversation.lastMessage = messageStored._id;
    conversation.updatedAt = new Date();
    conversation.unreadCounts.forEach(item => {
      if (item.user.toString() !== sender._id.toString()) {
        item.count++;
      }
    });
    await conversation.save();

    const populatedMessage = await Message.findById(messageStored._id).populate(
      "sender_id",
      "firstName lastName photoUrl gmail username profession college about middleName skills isVerified"
    );

    const payload = {
      type: "message",
      conversation,
      message: populatedMessage
    };

    broadcastService(conversation.members, payload);

    res.json({ success: true, message: 'Leader notified successfully.' });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

const startGithubInstall = async (req, res) => {
  try {

    const { projectId } = req.query;
    const userId = req.user._id.toString();

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: "projectId is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid projectId format",
      });
    }

    // 1. Verify project belongs to / is accessible by current user (creator)
    const project = await Project.findOne({
      _id: projectId,
      createdBy: userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // 2. Generate secure state
    const state = crypto.randomBytes(32).toString("hex");

    // 3. Save state ↔ project ↔ user
    await GithubInstallState.create({
      state,
      userId,
      projectId: project._id,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      used: false,
    });

    // 4. Build GitHub installation URL
    const githubUrl = new URL(
      `https://github.com/apps/${process.env.GITHUB_APP_SLUG}/installations/new`
    );

    githubUrl.searchParams.set("state", state);

    // 5. Send user to GitHub (JSON for AJAX/JSON requests, redirect for direct navigation)
    if (req.xhr || (req.headers.accept && req.headers.accept.includes("json"))) {
      return res.status(200).json({
        success: true,
        url: githubUrl.toString()
      });
    }
    return res.redirect(githubUrl.toString());

  } catch (error) {
    console.error("GitHub installation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start GitHub connection",
    });
  }
};


const gitHubAccSetup = async (req, res) => {
  try {
    const { installation_id, state } = req.query;

    console.log("installation_id:", installation_id);
    console.log("state:", state);

    if (!installation_id) {
      return res.status(400).json({
        success: false,
        message: "installation_id is required"
      });
    }

    let installState;
    if (state) {
      // Find the specific state we created
      installState = await GithubInstallState.findOne({
        state,
        used: false,
        expiresAt: { $gt: new Date() }
      });
    } else {
      // Fallback: Find the latest active and unused install state
      installState = await GithubInstallState.findOne({
        used: false,
        expiresAt: { $gt: new Date() }
      }).sort({ createdAt: -1 });
    }

    if (!installState) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired GitHub installation state"
      });
    }

    console.log("Matched install state:", installState);

    const project = await Project.findById(installState.projectId);
    if (project) {
      project.githubInstallationId = Number(installation_id);
      await project.save();
    }

    installState.used = true;
    await installState.save();

    const frontendUrl = process.env.AT_SYSTEM_API || "http://localhost:5173";
    const redirectUsername = installState.userId || "user";
    return res.redirect(`${frontendUrl}/app/projects/${redirectUsername}/${installState.projectId}?githubConnected=true`);

  } catch (err) {
    console.error("GitHub installation error:", err);

    return res.status(500).json({
      success: false,
      message: "Unable to complete GitHub connection"
    });
  }
};

const getGithubRepositories = async (req, res) => {
  try {
    const { projectId } = req.query;
    const userId = req.user._id.toString();

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: "projectId is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid projectId format",
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Verify authorization
    if (project.teamId) {
      const TeamMember = require("../models/teamMember");
      const membership = await TeamMember.findOne({
        teamId: project.teamId,
        userId: req.user._id,
        status: 'active'
      });
      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to access this project",
        });
      }
    } else {
      // Independent project
      if (project.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to access this independent project",
        });
      }
    }

    if (!project.githubInstallationId) {
      return res.status(200).json({
        success: true,
        repositories: []
      });
    }

    // Fetch repositories
    const githubService = require("../services/githubService");
    const repositories = await githubService.getInstallationRepositories(project.githubInstallationId);

    return res.status(200).json({
      success: true,
      repositories
    });
  } catch (error) {
    console.error("Failed to load repositories:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load GitHub repositories",
    });
  }
};

const connectProjectRepository = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { repositoryId, repositoryUrl } = req.body;
    const userId = req.user._id.toString();

    if (!projectId || (!repositoryId && !repositoryUrl)) {
      return res.status(400).json({
        success: false,
        message: "projectId and repositoryId or repositoryUrl are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid projectId format",
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Verify authorization
    if (project.teamId) {
      const TeamMember = require("../models/teamMember");
      const membership = await TeamMember.findOne({
        teamId: project.teamId,
        userId: req.user._id,
        status: 'active'
      });
      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to access this project",
        });
      }
    } else {
      // Independent project
      if (project.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to access this independent project",
        });
      }
    }

    if (!project.githubInstallationId && !repositoryUrl) {
      return res.status(400).json({
        success: false,
        message: "GitHub installation not connected for this project",
      });
    }

    const githubService = require("../services/githubService");
    let selectedRepo;

    if (repositoryUrl) {
      const cleanUrl = repositoryUrl.replace(/\/$/, "");
      const parts = cleanUrl.replace("https://github.com/", "").split("/");
      const owner = parts[0];
      const name = parts[1];

      if (!owner || !name) {
        return res.status(400).json({
          success: false,
          message: "Invalid GitHub repository URL format",
        });
      }

      selectedRepo = {
        id: Math.floor(Math.random() * 10000000) + 10000000,
        name,
        owner: { login: owner },
        html_url: cleanUrl,
        description: `Simulated connection for repository: ${owner}/${name}`,
        default_branch: "main"
      };
    } else {
      const repositories = await githubService.getInstallationRepositories(project.githubInstallationId);
      selectedRepo = repositories.find(r => r.id === Number(repositoryId));
      if (!selectedRepo) {
        return res.status(400).json({
          success: false,
          message: "Repository does not belong to the authorized installation",
        });
      }
    }

    // Create or update the Repository record in Codexa
    const RepositoryModel = require("../models/repository");
    const repositoryRecord = await RepositoryModel.findOneAndUpdate(
      { githubRepositoryId: selectedRepo.id },
      {
        teamId: project.teamId,
        projectId: project._id,
        owner: selectedRepo.owner.login,
        name: selectedRepo.name,
        description: selectedRepo.description || null,
        defaultBranch: selectedRepo.default_branch || 'main',
        installationId: project.githubInstallationId || 99999
      },
      { upsert: true, returnDocument: 'after' }
    );

    // Save Project <-> Repository connection
    project.githubRepo = selectedRepo.html_url;
    await project.save();

    return res.status(200).json({
      success: true,
      message: "Repository connected successfully",
      project,
      repository: repositoryRecord
    });
  } catch (error) {
    console.error("Failed to connect repository:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to connect repository",
    });
  }
};

const syncProjectRepository = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user._id.toString();

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: "projectId is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid projectId format",
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Verify team membership
    const TeamMember = require("../models/teamMember");
    const membership = await TeamMember.findOne({
      teamId: project.teamId,
      userId: req.user._id,
      status: 'active'
    });
    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this project",
      });
    }

    // Verify repository is connected
    const RepositoryModel = require("../models/repository");
    const repository = await RepositoryModel.findOne({ projectId: project._id });
    if (!repository) {
      return res.status(400).json({
        success: false,
        message: "No connected GitHub repository found for this project",
      });
    }

    // Update repository sync status to QUEUED
    repository.syncStatus = 'QUEUED';
    await repository.save();

    // Create Outbox Event for synchronization
    const EventOutbox = require("../models/eventOutbox");
    const outboxEvent = await EventOutbox.create({
      type: 'GITHUB_REPO_SYNC',
      payload: {
        projectId: project._id,
        repositoryId: repository._id
      }
    });

    // Run outbox processor asynchronously to trigger the sync immediately
    const { processOutbox } = require("../workers/outboxProcessor");
    processOutbox().catch(err => console.error("Async outbox process error:", err));

    return res.status(202).json({
      success: true,
      message: "Initial repository synchronization enqueued",
      syncStatus: repository.syncStatus
    });

  } catch (error) {
    console.error("Failed to enqueue repository sync:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to start repository sync",
    });
  }
};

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
        folder: "Codexa-ProjectBanners",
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
        const htmlRes = await axios.get(`https://github.com/${owner}/${repoName}`);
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

async function regeneratePublicSlug(req, res) {
  try {
    const { projectId, teamId } = req.params;

    const projectExists = await Project.findOne({ _id: projectId, teamId, archivedAt: null });
    if (!projectExists) return res.status(404).json({ error: 'Project not found' });
    
    if (projectExists.visibility !== 'public') {
      return res.status(400).json({ error: 'Project must be public to have a slug' });
    }

    const baseSlug = (projectExists.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const randomStr = crypto.randomBytes(4).toString('hex');
    const newSlug = `${baseSlug}-${randomStr}`;

    const project = await Project.findOneAndUpdate(
      { _id: projectId, teamId, archivedAt: null },
      { publicSlug: newSlug },
      { returnDocument: 'after', runValidators: true }
    ).populate('createdBy', 'firstName lastName photoUrl');

    res.json({ project });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getPublicProjectDetails(req, res) {
  try {
    const { slug } = req.params;

    const project = await Project.findOne({ publicSlug: slug, visibility: 'public', archivedAt: null })
      .select('title description status priority banner githubRepo createdAt teamId createdBy')
      .populate('createdBy', 'firstName lastName photoUrl');

    if (!project) {
      return res.status(404).json({ error: 'Project not found or is private' });
    }

    let teamName = 'Independent';
    let members = [];
    if (project.teamId) {
      const team = await Team.findById(project.teamId).select('name');
      if (team) {
        teamName = team.name;
        
        // Fetch safe member info (name, role, photoUrl)
        const TeamMember = require('../models/teamMember');
        const teamMembers = await TeamMember.find({ teamId: project.teamId })
          .populate('userId', 'firstName lastName photoUrl');
        
        members = teamMembers.map(tm => ({
          role: tm.role,
          user: tm.userId ? {
            firstName: tm.userId.firstName,
            lastName: tm.userId.lastName,
            photoUrl: tm.userId.photoUrl
          } : null
        })).filter(tm => tm.user);
      }
    } else {
       members = [{
           role: 'leader',
           user: project.createdBy ? {
               firstName: project.createdBy.firstName,
               lastName: project.createdBy.lastName,
               photoUrl: project.createdBy.photoUrl
           } : null
       }];
    }

    // Fetch aggregated issue statistics
    const issues = await Issue.find({ projectId: project._id, archivedAt: null }).select('status type');
    
    const taskStats = {
      total: issues.length,
      done: issues.filter(i => i.status === 'done').length,
      inProgress: issues.filter(i => i.status === 'in_progress').length,
      open: issues.filter(i => i.status === 'open').length
    };

    res.json({
      project: {
        title: project.title,
        description: project.description,
        status: project.status,
        priority: project.priority,
        banner: project.banner,
        githubRepo: project.githubRepo,
        createdAt: project.createdAt,
        teamName
      },
      teamMembers: members,
      taskStats
    });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getPublicProjectIssues(req, res) {
  try {
    const { slug } = req.params;
    const project = await Project.findOne({ publicSlug: slug, visibility: 'public', archivedAt: null }).select('_id');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const issues = await Issue.find({ projectId: project._id, archivedAt: null })
      .populate('createdBy', 'firstName lastName photoUrl')
      .populate('assignedTo', 'firstName lastName photoUrl')
      .sort({ createdAt: -1 });

    res.json({ success: true, issues });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getPublicProjectCommits(req, res) {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 30, search } = req.query;

    const project = await Project.findOne({ publicSlug: slug, visibility: 'public', archivedAt: null });
    if (!project || !project.githubRepo) return res.status(404).json({ error: 'Project not found or no repository linked' });

    const Repository = require('../models/repository');
    let repository = await Repository.findOne({ projectId: project._id });
    
    let owner = repository?.owner;
    let name = repository?.name;

    if (!owner && project.githubRepo) {
      const cleanUrl = project.githubRepo.replace(/\/$/, "");
      const parts = cleanUrl.replace("https://github.com/", "").split("/");
      if (parts.length >= 2) {
        owner = parts[0];
        name = parts[1];
      }
    }

    if (!owner || !name) {
      return res.status(404).json({ error: 'No connected GitHub repository found for this project' });
    }

    const { getInstallationCommits } = require("../services/githubService");
    const pageSize = parseInt(limit) || 30;
    const pageNum = parseInt(page) || 1;

    const { commits: fetchedCommits } = await getInstallationCommits(
      project.githubInstallationId || repository?.installationId || 99999,
      owner,
      name,
      undefined, // All branches
      pageNum,
      pageSize
    );

    let finalCommits = [];
    if (fetchedCommits && fetchedCommits.length > 0) {
      finalCommits = fetchedCommits.map(c => ({
        sha: c.sha,
        author: {
          name: c.commit?.author?.name || c.author?.login || "Developer",
          email: c.commit?.author?.email || "",
          username: c.author?.login || c.commit?.author?.name || ""
        },
        message: c.commit?.message || "Commit",
        timestamp: c.commit?.author?.date || c.commit?.committer?.date || new Date().toISOString()
      }));

      // Filter by search if provided
      if (search && search.trim() !== '') {
        const query = search.toLowerCase().trim();
        finalCommits = finalCommits.filter(c => 
          c.message.toLowerCase().includes(query) || 
          c.author.name.toLowerCase().includes(query) || 
          c.sha.toLowerCase().includes(query)
        );
      }
    }

    res.json({
      success: true,
      data: {
        commits: finalCommits,
        pagination: {
          hasNextPage: fetchedCommits && fetchedCommits.length === pageSize,
          hasPreviousPage: pageNum > 1,
          total: finalCommits.length
        }
      }
    });

  } catch (err) {
    return handleRouteError(err, res);
  }
}

const getProjectSyncStatus = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { projectTasksQueue } = require('../workers/projectTasksWorker');
        
        // Get all active and waiting jobs
        const activeJobs = await projectTasksQueue.getJobs(['active', 'waiting', 'delayed']);
        
        // Find if there's any job for this project
        const syncJob = activeJobs.find(j => j.name === 'post-sync-pipeline' && j.data.projectId === projectId);
        
        if (syncJob) {
            return res.json({ 
                isSyncing: true, 
                progress: syncJob.progress || { percentage: 0, message: 'Queued' } 
            });
        }
        
        return res.json({ isSyncing: false });
    } catch(err) {
        console.error("Failed to fetch sync status", err);
        return res.status(500).json({ error: err.message });
    }
};

module.exports = {
  uploadProjectBanner,
  fetchGithubBanner,
  removeProjectBanner,
  createProject,
  listProjects,
  getProjectDetails,
  updateProject,
  archiveProject,
  deleteProject,
  notifyLeaderToLink,
  startGithubInstall,
  gitHubAccSetup,
  getGithubRepositories,
  connectProjectRepository,
  syncProjectRepository,
  regeneratePublicSlug,
  getPublicProjectDetails,
  getPublicProjectIssues,
  getPublicProjectCommits,
  getProjectSyncStatus
};
