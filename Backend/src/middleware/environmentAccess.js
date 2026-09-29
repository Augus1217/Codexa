/**
 * Environment Access Middleware — Authorization guards for environment routes.
 * 
 * Enforces the full security chain:
 * authentication → team membership → project isolation → environment isolation → permission
 * 
 * SECURITY: All checks are server-side. Frontend checks are cosmetic only.
 */

const mongoose = require('mongoose');
const TeamMember = require('../models/teamMember');
const Project = require('../models/project');
const ProjectEnvironment = require('../models/ProjectEnvironment');
const { checkPermission, getUserPermissions } = require('../services/secrets/accessPolicyService');
const auditService = require('../services/secrets/auditService');

/**
 * Validate that a string is a valid MongoDB ObjectId.
 */
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === String(id);
}

/**
 * Verify team membership and attach membership to request.
 * Must run after userAuth middleware.
 */
function requireProjectAccess() {
  return async (req, res, next) => {
    try {
      const { projectId } = req.params;

      if (!isValidObjectId(projectId)) {
        return res.status(400).json({ success: false, message: 'Invalid project ID' });
      }

      // Find the project first
      const project = await Project.findOne({ _id: projectId, archivedAt: null });
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      // Verify team membership
      const membership = await TeamMember.findOne({
        teamId: project.teamId,
        userId: req.user._id,
        status: 'active',
      });

      if (!membership) {
        return res.status(403).json({ success: false, message: 'Not a member of this project\'s team' });
      }

      // Attach context for downstream handlers
      req.project = project;
      req.teamId = project.teamId;
      req.membership = membership;

      next();
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Authorization check failed' });
    }
  };
}

/**
 * Verify environment belongs to the project and is active.
 * Must run after requireProjectAccess.
 */
function requireEnvironmentAccess() {
  return async (req, res, next) => {
    try {
      const { environmentId } = req.params;

      if (!isValidObjectId(environmentId)) {
        return res.status(400).json({ success: false, message: 'Invalid environment ID' });
      }

      const environment = await ProjectEnvironment.findOne({
        _id: environmentId,
        projectId: req.project._id,
        isActive: true,
      });

      if (!environment) {
        return res.status(404).json({ success: false, message: 'Environment not found' });
      }

      // Verify environment belongs to the same team
      if (String(environment.teamId) !== String(req.teamId)) {
        return res.status(403).json({ success: false, message: 'Environment access denied' });
      }

      req.environment = environment;
      next();
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Authorization check failed' });
    }
  };
}

/**
 * Check specific environment permission.
 * Must run after requireEnvironmentAccess.
 * 
 * @param {string} permission - Required permission (e.g., 'ENV_READ', 'ENV_WRITE')
 */
function requireEnvironmentPermission(permission) {
  return async (req, res, next) => {
    try {
      const { allowed } = await checkPermission(
        req.user._id,
        req.environment._id,
        permission,
        req.membership
      );

      if (!allowed) {
        // Record denied access attempt
        auditService.recordAuditEvent({
          teamId: req.teamId,
          projectId: req.project._id,
          environmentId: req.environment._id,
          actorId: req.user._id,
          action: 'ACCESS_DENIED',
          resourceType: 'environment',
          resourceId: req.environment._id,
          metadata: { requiredPermission: permission },
          ipAddress: auditService.getClientIp(req),
          userAgent: auditService.getUserAgent(req),
          success: false,
        });

        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions for this environment',
        });
      }

      req.envPermission = permission;
      next();
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Permission check failed' });
    }
  };
}

/**
 * Attach user's full permission set for the environment.
 * Useful for conditional UI rendering based on permissions.
 * Must run after requireEnvironmentAccess.
 */
function attachPermissions() {
  return async (req, res, next) => {
    try {
      const permissions = await getUserPermissions(
        req.user._id,
        req.environment._id,
        req.membership
      );
      req.userPermissions = permissions;
      next();
    } catch (err) {
      req.userPermissions = [];
      next();
    }
  };
}

/**
 * Validate secretId parameter.
 */
function validateSecretId() {
  return (req, res, next) => {
    const { secretId } = req.params;
    if (!isValidObjectId(secretId)) {
      return res.status(400).json({ success: false, message: 'Invalid secret ID' });
    }
    next();
  };
}

module.exports = {
  requireProjectAccess,
  requireEnvironmentAccess,
  requireEnvironmentPermission,
  attachPermissions,
  validateSecretId,
  isValidObjectId,
};
