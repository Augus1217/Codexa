/**
 * Access Policy Service — Environment-level authorization enforcement.
 * 
 * Implements the defense-in-depth authorization chain:
 * user → organization/team → project → environment → permission
 * 
 * SECURITY: Authorization is ALWAYS enforced on the backend.
 * Frontend checks are cosmetic only.
 */

const EnvironmentAccess = require('../../models/EnvironmentAccess');
const TeamMember = require('../../models/teamMember');
const ProjectEnvironment = require('../../models/ProjectEnvironment');
const Project = require('../../models/project');
const { VALID_PERMISSIONS } = require('../../models/EnvironmentAccess');

/**
 * Check if user is an active member of the team.
 */
async function isTeamMember(userId, teamId) {
  const membership = await TeamMember.findOne({
    teamId,
    userId,
    status: 'active',
  });
  return membership;
}

/**
 * Verify that a project belongs to the specified team and is not archived.
 */
async function verifyProjectOwnership(projectId, teamId) {
  const project = await Project.findOne({
    _id: projectId,
    teamId,
    archivedAt: null,
  });
  return project;
}

/**
 * Verify that an environment belongs to the specified project.
 */
async function verifyEnvironmentOwnership(environmentId, projectId) {
  const env = await ProjectEnvironment.findOne({
    _id: environmentId,
    projectId,
    isActive: true,
  });
  return env;
}

/**
 * Check if user has a specific permission on an environment.
 * Team leaders and admins get automatic full access.
 * 
 * @param {string} userId
 * @param {string} environmentId
 * @param {string} permission - One of VALID_PERMISSIONS
 * @param {Object} [membership] - Pre-fetched team membership (optional)
 * @returns {{ allowed: boolean, access?: Object, role?: string }}
 */
async function checkPermission(userId, environmentId, permission, membership = null) {
  // Team leaders get full access to all environments
  if (membership && membership.role === 'leader') {
    return { allowed: true, role: membership.role };
  }

  // Admins get full access ONLY to environments they created
  if (membership && membership.role === 'admin') {
    const env = await ProjectEnvironment.findById(environmentId);
    if (env && env.createdBy.toString() === userId.toString()) {
      return { allowed: true, role: membership.role };
    }
  }

  const access = await EnvironmentAccess.findOne({
    environmentId,
    userId,
  });

  if (!access) {
    return { allowed: false };
  }

  if (!access.permissions.includes(permission)) {
    return { allowed: false, access };
  }

  return { allowed: true, access };
}

/**
 * Get all permissions a user has on an environment.
 */
async function getUserPermissions(userId, environmentId, membership = null) {
  // Leaders get all permissions
  if (membership && membership.role === 'leader') {
    return VALID_PERMISSIONS;
  }

  // Admins get all permissions ONLY if they created the environment
  if (membership && membership.role === 'admin') {
    const env = await ProjectEnvironment.findById(environmentId);
    if (env && env.createdBy.toString() === userId.toString()) {
      return VALID_PERMISSIONS;
    }
  }

  const access = await EnvironmentAccess.findOne({
    environmentId,
    userId,
  });

  return access ? access.permissions : [];
}

/**
 * Full authorization chain check.
 * Verifies: team membership → project ownership → environment ownership → permission.
 * 
 * @returns {{ allowed: boolean, error?: string, statusCode?: number, environment?: Object, membership?: Object }}
 */
async function authorizeEnvironmentAction(userId, teamId, projectId, environmentId, permission) {
  // Step 1: Team membership
  const membership = await isTeamMember(userId, teamId);
  if (!membership) {
    return { allowed: false, error: 'Not a member of this team', statusCode: 403 };
  }

  // Step 2: Project ownership
  const project = await verifyProjectOwnership(projectId, teamId);
  if (!project) {
    return { allowed: false, error: 'Project not found', statusCode: 404 };
  }

  // Step 3: Environment ownership
  const environment = await verifyEnvironmentOwnership(environmentId, projectId);
  if (!environment) {
    return { allowed: false, error: 'Environment not found', statusCode: 404 };
  }

  // Step 4: Permission check
  const { allowed, role } = await checkPermission(userId, environmentId, permission, membership);
  if (!allowed) {
    return { allowed: false, error: 'Insufficient permissions', statusCode: 403 };
  }

  return { allowed: true, environment, membership, role };
}

/**
 * Check if environment is production type (for stricter policies).
 */
function isProductionEnvironment(environment) {
  return environment.type === 'production';
}

module.exports = {
  isTeamMember,
  verifyProjectOwnership,
  verifyEnvironmentOwnership,
  checkPermission,
  getUserPermissions,
  authorizeEnvironmentAction,
  isProductionEnvironment,
};
