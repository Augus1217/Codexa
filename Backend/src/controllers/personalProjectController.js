const Project = require('../models/project');
const handleRouteError = require('../utils/handleRouteError');

async function createPersonalProject(req, res) {
  try {
    const { title, description, status, priority } = req.body;

    const project = await Project.create({
      teamId: null,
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

async function listPersonalProjects(req, res) {
  try {
    const { status, priority } = req.query;

    const filter = { teamId: null, createdBy: req.user._id, archivedAt: null };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const projects = await Project.find(filter).sort({ createdAt: -1 }).populate('createdBy', 'firstName lastName photoUrl');
    res.json({ projects });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getPersonalProjectDetails(req, res) {
  try {
    const { projectId } = req.params;
    const project = await Project.findOne({ _id: projectId, teamId: null, createdBy: req.user._id, archivedAt: null }).populate('createdBy', 'firstName lastName photoUrl');
    
    if (!project) return res.status(404).json({ error: 'Personal project not found' });

    const Repository = require('../models/repository');
    const repository = await Repository.findOne({ projectId: project._id });

    res.json({ project, repository });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function updatePersonalProject(req, res) {
  try {
    const { projectId } = req.params;
    
    const project = await Project.findOne({ _id: projectId, teamId: null, createdBy: req.user._id, archivedAt: null });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const updates = req.body;
    
    // Prevent re-assigning teamId through this route
    if ('teamId' in updates) delete updates.teamId;

    Object.assign(project, updates);
    await project.save();
    
    const populatedProject = await Project.findById(project._id).populate('createdBy', 'firstName lastName photoUrl');
    res.json({ project: populatedProject });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function deletePersonalProject(req, res) {
  try {
    const { projectId } = req.params;
    const project = await Project.findOneAndDelete({ _id: projectId, teamId: null, createdBy: req.user._id });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

module.exports = {
  createPersonalProject,
  listPersonalProjects,
  getPersonalProjectDetails,
  updatePersonalProject,
  deletePersonalProject
};
