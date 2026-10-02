/**
 * Environment Controller — CRUD for project environments.
 */

const environmentService = require('../services/secrets/environmentService');
const accessPolicyService = require('../services/secrets/accessPolicyService');
const auditService = require('../services/secrets/auditService');
const { handleRouteError } = require('../utils/handleRouteError');

/**
 * GET /api/projects/:projectId/environments
 * List all active environments for a project.
 */
async function listEnvironments(req, res) {
  try {
    const environments = await environmentService.listEnvironments(req.project._id);

    // For each environment, get the user's permissions
    const envWithPermissions = await Promise.all(
      environments.map(async (env) => {
        const permissions = await accessPolicyService.getUserPermissions(
          req.user._id, env._id, req.membership
        );
        return { ...env, userPermissions: permissions };
      })
    );

    res.json({ success: true, environments: envWithPermissions });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments
 * Create a new environment.
 */
async function createEnvironment(req, res) {
  try {
    const { name, type, description } = req.body;

    if (!name || !type) {
      return res.status(400).json({ success: false, message: 'Name and type are required' });
    }

    const validTypes = ['development', 'staging', 'production', 'custom'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid environment type' });
    }

    if (name.length > 80) {
      return res.status(400).json({ success: false, message: 'Name must be 80 characters or less' });
    }

    // Only leaders/admins can create environments
    if (req.membership.role !== 'leader' && req.membership.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only team leaders or admins can create environments' });
    }

    const slug = environmentService.generateSlug(name);
    if (!slug) {
      return res.status(400).json({ success: false, message: 'Invalid environment name' });
    }

    const environment = await environmentService.createEnvironment({
      projectId: req.project._id,
      teamId: req.teamId,
      name,
      slug,
      type,
      description: description || '',
      createdBy: req.user._id,
    });

    // Audit
    auditService.recordAuditEvent({
      teamId: req.teamId,
      projectId: req.project._id,
      environmentId: environment._id,
      actorId: req.user._id,
      action: 'ENV_CREATED',
      resourceType: 'environment',
      resourceId: environment._id,
      metadata: { name, type, slug },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    const permissions = await accessPolicyService.getUserPermissions(
      req.user._id, environment._id, req.membership
    );
    const envWithPermissions = { ...environment.toObject(), userPermissions: permissions };

    res.status(201).json({ success: true, environment: envWithPermissions });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'An environment with this name already exists in this project' });
    }
    return handleRouteError(err, res);
  }
}

/**
 * GET /api/projects/:projectId/environments/:environmentId
 * Get environment details.
 */
async function getEnvironment(req, res) {
  try {
    const environment = req.environment;
    const permissions = await accessPolicyService.getUserPermissions(
      req.user._id, environment._id, req.membership
    );

    res.json({
      success: true,
      environment: {
        ...environment.toObject(),
        userPermissions: permissions,
      },
    });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * PATCH /api/projects/:projectId/environments/:environmentId
 * Update environment metadata.
 */
async function updateEnvironment(req, res) {
  try {
    const { name, description } = req.body;

    // Leader can edit any. Admin can edit if they created it.
    if (req.membership.role !== 'leader') {
      if (req.membership.role === 'admin') {
        if (req.environment.createdBy.toString() !== req.user._id.toString()) {
          return res.status(403).json({ success: false, message: 'Admins can only edit environments they created' });
        }
      } else {
        return res.status(403).json({ success: false, message: 'Only team leaders or admins who created the environment can edit it' });
      }
    }

    const updated = await environmentService.updateEnvironment(
      req.environment._id, req.project._id, { name, description }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Environment not found' });
    }

    auditService.recordAuditEvent({
      teamId: req.teamId,
      projectId: req.project._id,
      environmentId: req.environment._id,
      actorId: req.user._id,
      action: 'ENV_UPDATED',
      resourceType: 'environment',
      resourceId: req.environment._id,
      metadata: { name, description },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    res.json({ success: true, environment: updated });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * DELETE /api/projects/:projectId/environments/:environmentId
 * Soft-delete an environment and its secrets.
 */
async function deleteEnvironment(req, res) {
  try {
    // Leader can delete any. Admin can delete if they created it.
    if (req.membership.role !== 'leader') {
      if (req.membership.role === 'admin') {
        if (req.environment.createdBy.toString() !== req.user._id.toString()) {
          return res.status(403).json({ success: false, message: 'Admins can only delete environments they created' });
        }
      } else {
        return res.status(403).json({ success: false, message: 'Only team leaders or admins who created the environment can delete it' });
      }
    }

    await environmentService.deleteEnvironment(req.environment._id, req.project._id);

    auditService.recordAuditEvent({
      teamId: req.teamId,
      projectId: req.project._id,
      environmentId: req.environment._id,
      actorId: req.user._id,
      action: 'ENV_DELETED',
      resourceType: 'environment',
      resourceId: req.environment._id,
      metadata: { name: req.environment.name, type: req.environment.type },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    res.json({ success: true, message: 'Environment deleted' });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

module.exports = {
  listEnvironments,
  createEnvironment,
  getEnvironment,
  updateEnvironment,
  deleteEnvironment,
};
