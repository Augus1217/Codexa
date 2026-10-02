/**
 * Secret Controller — CRUD, reveal, import/export for secrets.
 * 
 * SECURITY:
 * - Never returns plaintext in list APIs
 * - Reveal requires explicit endpoint + ENV_REVEAL permission
 * - Export responses include Cache-Control: no-store
 * - All operations are audited
 */

const secretsService = require('../services/secrets/secretsService');
const auditService = require('../services/secrets/auditService');
const { handleRouteError } = require('../utils/handleRouteError');

/**
 * GET /api/projects/:projectId/environments/:environmentId/secrets
 * List secret metadata — NO decryption, NO plaintext values.
 */
async function listSecrets(req, res) {
  try {
    const secrets = await secretsService.listSecrets(
      req.environment._id,
      req.project._id
    );

    res.json({ success: true, secrets });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments/:environmentId/secrets
 * Create a new secret.
 */
async function createSecret(req, res) {
  try {
    const { key, value, description, expiresAt, type } = req.body;

    if (!key || value === undefined || value === null) {
      return res.status(400).json({ success: false, message: 'Key and value are required' });
    }

    if (typeof value !== 'string') {
      return res.status(400).json({ success: false, message: 'Value must be a string' });
    }

    if (value.length > 65536) {
      return res.status(400).json({ success: false, message: 'Value must be 65536 characters or less' });
    }

    const secret = await secretsService.createSecret({
      projectId: req.project._id,
      environmentId: req.environment._id,
      teamId: req.teamId,
      key,
      value,
      type: type || 'variable',
      description,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      userId: req.user._id,
      req,
    });

    res.status(201).json({ success: true, secret });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * PATCH /api/projects/:projectId/environments/:environmentId/secrets/:secretId
 * Update a secret — creates a new version.
 */
async function updateSecret(req, res) {
  try {
    const { key, value, description, expiresAt } = req.body;

    if (value !== undefined && value !== null && typeof value !== 'string') {
      return res.status(400).json({ success: false, message: 'Value must be a string' });
    }

    const result = await secretsService.updateSecret({
      secretId: req.params.secretId,
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      key,
      value,
      description,
      expiresAt: expiresAt !== undefined ? (expiresAt ? new Date(expiresAt) : null) : undefined,
      userId: req.user._id,
      req,
    });

    res.json({ success: true, ...result });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * PATCH /api/projects/:projectId/environments/:environmentId/secrets/:secretId/status
 * Update a secret's status.
 */
async function updateSecretStatus(req, res) {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const isEnvironmentOwner = req.environment.createdBy.toString() === req.user._id.toString();

    const result = await secretsService.updateSecretStatus({
      secretId: req.params.secretId,
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      status,
      userId: req.user._id,
      req,
      role: req.membership.role,
      isEnvironmentOwner,
    });

    res.json({ success: true, ...result });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * DELETE /api/projects/:projectId/environments/:environmentId/secrets/:secretId
 * Soft-delete a secret.
 */
async function deleteSecret(req, res) {
  try {
    await secretsService.deleteSecret({
      secretId: req.params.secretId,
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      userId: req.user._id,
      req,
    });

    res.json({ success: true, message: 'Secret deleted' });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments/:environmentId/secrets/:secretId/reveal
 * Reveal a single secret's plaintext value.
 * 
 * This is the ONLY endpoint that triggers KMS decrypt for a single secret.
 * Response headers prevent caching.
 */
async function revealSecret(req, res) {
  try {
    const result = await secretsService.revealSecret({
      secretId: req.params.secretId,
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      userId: req.user._id,
      req,
    });

    // Prevent caching of sensitive response
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'Pragma': 'no-cache',
      'Expires': '0',
    });

    res.json({ success: true, ...result });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments/:environmentId/secrets/:secretId/rollback
 * Rollback a secret to a previous version.
 */
async function rollbackSecret(req, res) {
  try {
    const { targetVersion } = req.body;

    if (!targetVersion || typeof targetVersion !== 'number' || targetVersion < 1) {
      return res.status(400).json({ success: false, message: 'Valid target version is required' });
    }

    const result = await secretsService.rollbackSecret({
      secretId: req.params.secretId,
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      targetVersion,
      userId: req.user._id,
      req,
    });

    res.json({ success: true, ...result });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * GET /api/projects/:projectId/environments/:environmentId/secrets/:secretId/versions
 * Get version history for a secret (metadata only).
 */
async function getVersionHistory(req, res) {
  try {
    const versions = await secretsService.getVersionHistory(req.params.secretId);
    res.json({ success: true, versions });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments/:environmentId/export
 * Export all secrets as .env format.
 */
async function exportSecrets(req, res) {
  try {
    const envContent = await secretsService.exportSecrets({
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      userId: req.user._id,
      req,
    });

    const sanitizeFilename = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const filename = `${sanitizeFilename(req.environment.name)}.env`;

    // Prevent caching
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Content-Type': 'text/plain',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });

    res.send(envContent);
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments/:environmentId/import
 * Import secrets from .env content.
 */
async function importSecrets(req, res) {
  try {
    const { content } = req.body;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({ success: false, message: 'Content is required' });
    }

    if (content.length > 1048576) { // 1MB limit
      return res.status(400).json({ success: false, message: 'Content exceeds size limit' });
    }

    const results = await secretsService.importSecrets({
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      envContent: content,
      userId: req.user._id,
      req,
    });

    res.json({ success: true, ...results });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

/**
 * POST /api/projects/:projectId/environments/:environmentId/cli-inject
 * Batch reveal for CLI injection (codexa run).
 */
async function cliInject(req, res) {
  try {
    const envVars = await secretsService.batchRevealForCLI({
      environmentId: req.environment._id,
      projectId: req.project._id,
      teamId: req.teamId,
      userId: req.user._id,
      req,
    });

    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'Pragma': 'no-cache',
      'Expires': '0',
    });

    res.json({ success: true, env: envVars });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

module.exports = {
  listSecrets,
  createSecret,
  updateSecret,
  deleteSecret,
  revealSecret,
  rollbackSecret,
  getVersionHistory,
  exportSecrets,
  importSecrets,
  cliInject,
  updateSecretStatus,
};
