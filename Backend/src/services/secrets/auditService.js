/**
 * Audit Service — Immutable audit trail for all environment/secret operations.
 * 
 * SECURITY: NEVER include secret values in audit metadata.
 * Only log resource IDs, action types, actor info, and safe metadata.
 */

const EnvironmentAuditLog = require('../../models/EnvironmentAuditLog');

/**
 * Record an audit event.
 * 
 * @param {Object} params
 * @param {string} params.teamId
 * @param {string} params.projectId
 * @param {string} [params.environmentId]
 * @param {string} params.actorId
 * @param {string} params.action - One of AUDIT_ACTIONS enum
 * @param {string} params.resourceType - 'environment' | 'secret' | 'access'
 * @param {string} [params.resourceId]
 * @param {Object} [params.metadata] - Safe metadata (NO secret values)
 * @param {string} [params.ipAddress]
 * @param {string} [params.userAgent]
 * @param {boolean} [params.success=true]
 */
async function recordAuditEvent({
  teamId,
  projectId,
  environmentId = null,
  actorId,
  action,
  resourceType,
  resourceId = null,
  metadata = {},
  ipAddress = null,
  userAgent = null,
  success = true,
}) {
  try {
    // Sanitize userAgent to max length
    const safeUserAgent = userAgent ? userAgent.substring(0, 512) : null;

    await EnvironmentAuditLog.create({
      teamId,
      projectId,
      environmentId,
      actorId,
      action,
      resourceType,
      resourceId,
      metadata,
      ipAddress,
      userAgent: safeUserAgent,
      success,
    });
  } catch (err) {
    // Audit logging failure should not crash the primary operation.
    // Log the error but do not throw.
    console.error('[AuditService] Failed to record audit event:', err.message);
  }
}

/**
 * Extract client IP from request.
 * Handles proxied requests via X-Forwarded-For.
 */
function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || null;
}

/**
 * Get a safe user agent string from request.
 */
function getUserAgent(req) {
  return req.headers['user-agent'] || null;
}

module.exports = {
  recordAuditEvent,
  getClientIp,
  getUserAgent,
};
