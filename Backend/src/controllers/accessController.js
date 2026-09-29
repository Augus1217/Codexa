/**
 * Access Controller — Environment access management (grant, revoke, update permissions).
 */

const EnvironmentAccess = require('../models/EnvironmentAccess');
const { VALID_PERMISSIONS } = require('../models/EnvironmentAccess');
const TeamMember = require('../models/teamMember');
const User = require('../models/user');
const auditService = require('../services/secrets/auditService');
const environmentService = require('../services/secrets/environmentService');
const { handleRouteError } = require('../utils/handleRouteError');

/**
 * GET /api/projects/:projectId/environments/:environmentId/access
 * List all access grants for an environment.
 */
async function listAccess(req, res) {
  try {
    const grants = await EnvironmentAccess.find({
      environmentId: req.environment._id,
    }).populate('userId', 'firstName lastName photoUrl gmail')
      .populate('grantedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, access: grants });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments/:environmentId/access
 * Grant access to a user for this environment.
 */
async function grantAccess(req, res) {
  try {
    const { userId, permissions } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID is required' });
    }

    if (!permissions || !Array.isArray(permissions) || permissions.length === 0) {
      return res.status(400).json({ success: false, message: 'Permissions are required' });
    }

    // Validate all permissions
    const invalidPerms = permissions.filter(p => !VALID_PERMISSIONS.includes(p));
    if (invalidPerms.length > 0) {
      return res.status(400).json({ success: false, message: `Invalid permissions: ${invalidPerms.join(', ')}` });
    }

    // Verify the target user is a team member
    const targetMembership = await TeamMember.findOne({
      teamId: req.teamId,
      userId,
      status: 'active',
    });

    if (!targetMembership) {
      return res.status(400).json({ success: false, message: 'User is not a member of this team' });
    }

    // Check if access already exists
    const existing = await EnvironmentAccess.findOne({
      environmentId: req.environment._id,
      userId,
    });

    if (existing) {
      return res.status(409).json({ success: false, message: 'User already has access to this environment. Use update instead.' });
    }

    const access = await EnvironmentAccess.create({
      teamId: req.teamId,
      projectId: req.project._id,
      environmentId: req.environment._id,
      userId,
      permissions,
      grantedBy: req.user._id,
    });

    // Update member count
    await environmentService.refreshCounts(req.environment._id);

    // Audit
    auditService.recordAuditEvent({
      teamId: req.teamId,
      projectId: req.project._id,
      environmentId: req.environment._id,
      actorId: req.user._id,
      action: 'ACCESS_GRANTED',
      resourceType: 'access',
      resourceId: access._id,
      metadata: { targetUserId: userId, permissions },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    const populated = await EnvironmentAccess.findById(access._id)
      .populate('userId', 'firstName lastName photoUrl gmail')
      .populate('grantedBy', 'firstName lastName');

    res.status(201).json({ success: true, access: populated });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * PATCH /api/projects/:projectId/environments/:environmentId/access/:accessId
 * Update a user's permissions.
 */
async function updateAccess(req, res) {
  try {
    const { permissions } = req.body;

    if (!permissions || !Array.isArray(permissions) || permissions.length === 0) {
      return res.status(400).json({ success: false, message: 'Permissions are required' });
    }

    const invalidPerms = permissions.filter(p => !VALID_PERMISSIONS.includes(p));
    if (invalidPerms.length > 0) {
      return res.status(400).json({ success: false, message: `Invalid permissions: ${invalidPerms.join(', ')}` });
    }

    const access = await EnvironmentAccess.findOneAndUpdate(
      { _id: req.params.accessId, environmentId: req.environment._id },
      { $set: { permissions } },
      { new: true }
    ).populate('userId', 'firstName lastName photoUrl gmail')
     .populate('grantedBy', 'firstName lastName');

    if (!access) {
      return res.status(404).json({ success: false, message: 'Access grant not found' });
    }

    auditService.recordAuditEvent({
      teamId: req.teamId,
      projectId: req.project._id,
      environmentId: req.environment._id,
      actorId: req.user._id,
      action: 'ACCESS_UPDATED',
      resourceType: 'access',
      resourceId: access._id,
      metadata: { targetUserId: access.userId._id, permissions },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    res.json({ success: true, access });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * DELETE /api/projects/:projectId/environments/:environmentId/access/:accessId
 * Revoke a user's access.
 */
async function revokeAccess(req, res) {
  try {
    const access = await EnvironmentAccess.findOneAndDelete({
      _id: req.params.accessId,
      environmentId: req.environment._id,
    });

    if (!access) {
      return res.status(404).json({ success: false, message: 'Access grant not found' });
    }

    // Update member count
    await environmentService.refreshCounts(req.environment._id);

    auditService.recordAuditEvent({
      teamId: req.teamId,
      projectId: req.project._id,
      environmentId: req.environment._id,
      actorId: req.user._id,
      action: 'ACCESS_REVOKED',
      resourceType: 'access',
      resourceId: access._id,
      metadata: { targetUserId: access.userId },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    res.json({ success: true, message: 'Access revoked' });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * GET /api/projects/:projectId/environments/:environmentId/access/members
 * List team members available for access grant (those without existing access).
 */
async function listAvailableMembers(req, res) {
  try {
    // Get all team members
    const teamMembers = await TeamMember.find({
      teamId: req.teamId,
      status: 'active',
    }).populate('userId', 'firstName lastName photoUrl gmail');

    // Get existing access grants
    const existingAccess = await EnvironmentAccess.find({
      environmentId: req.environment._id,
    }).select('userId');

    const existingUserIds = new Set(existingAccess.map(a => String(a.userId)));

    // Filter out users who already have access (but still include leaders/admins)
    const available = teamMembers.filter(m => !existingUserIds.has(String(m.userId._id)));

    res.json({
      success: true,
      members: available.map(m => ({
        _id: m.userId._id,
        firstName: m.userId.firstName,
        lastName: m.userId.lastName,
        photoUrl: m.userId.photoUrl,
        gmail: m.userId.gmail,
        role: m.role,
      })),
    });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

module.exports = {
  listAccess,
  grantAccess,
  updateAccess,
  revokeAccess,
  listAvailableMembers,
};
