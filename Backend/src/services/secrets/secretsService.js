/**
 * Secrets Service — The Secrets Broker.
 * 
 * Orchestrates: authorization + KMS + encryption + MongoDB + audit.
 * 
 * This is the ONLY code path through which secrets are encrypted/decrypted.
 * Normal API controllers should never directly call crypto or KMS services.
 * 
 * SECURITY INVARIANTS:
 * - Plaintext secrets exist only in memory, never persisted
 * - Every operation is audited
 * - Authorization is always verified before any crypto operation
 * - KMS decrypt is never called during list operations
 */

const mongoose = require('mongoose');
const Secret = require('../../models/Secret');
const SecretVersion = require('../../models/SecretVersion');
const ProjectEnvironment = require('../../models/ProjectEnvironment');
const cryptoService = require('./cryptoService');
const auditService = require('./auditService');

// Regex for valid env variable names
const SECRET_KEY_REGEX = /^[A-Za-z_][A-Za-z0-9_]*$/;
const FILE_NAME_REGEX = /^[A-Za-z0-9_.-]+$/;

/**
 * Validate a secret key or file name.
 */
function validateSecretKey(key, type = 'variable') {
  if (!key || typeof key !== 'string') return false;
  if (key.length > 256) return false;
  if (type === 'file') {
      return FILE_NAME_REGEX.test(key);
  }
  return SECRET_KEY_REGEX.test(key);
}

/**
 * Create a new secret with its first encrypted version.
 * 
 * @param {Object} params
 * @param {string} params.projectId
 * @param {string} params.environmentId
 * @param {string} params.teamId
 * @param {string} params.key - Environment variable name
 * @param {string} params.value - Plaintext secret value (encrypted before storage)
 * @param {string} [params.description]
 * @param {Date} [params.expiresAt]
 * @param {string} params.userId - Actor performing the operation
 * @param {Object} params.req - Request object for audit context
 */
async function createSecret({ projectId, environmentId, teamId, key, value, type = 'variable', description, expiresAt, userId, req }) {
  if (!validateSecretKey(key, type)) {
    throw Object.assign(new Error(`Invalid ${type === 'file' ? 'file name' : 'secret key name'}.`), { isCustomValidation: true });
  }

  // Check for duplicate key in this environment
  const existing = await Secret.findOne({ environmentId, key, isActive: true });
  if (existing) {
    throw Object.assign(new Error(`Secret "${key}" already exists in this environment`), { isCustomValidation: true, code: 'DUPLICATE_ENV_KEY' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Encrypt the value using envelope encryption
    const encryptedPayload = await cryptoService.encryptSecret(value);

    // Create secret metadata
    const [secret] = await Secret.create([{
      projectId,
      environmentId,
      teamId,
      key,
      type,
      description: description || '',
      currentVersion: 1,
      expiresAt: expiresAt || null,
      createdBy: userId,
      updatedBy: userId,
    }], { session });

    // Create first version with encrypted value
    await SecretVersion.create([{
      secretId: secret._id,
      version: 1,
      encryptedValue: encryptedPayload,
      createdBy: userId,
      isActive: true,
    }], { session });

    // Update environment secret count
    await ProjectEnvironment.findByIdAndUpdate(environmentId, {
      $inc: { secretCount: 1 },
    }, { session });

    await session.commitTransaction();

    // Audit (non-blocking)
    auditService.recordAuditEvent({
      teamId, projectId, environmentId,
      actorId: userId,
      action: 'SECRET_CREATED',
      resourceType: 'secret',
      resourceId: secret._id,
      metadata: { key: secret.key },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    return {
      _id: secret._id,
      key: secret.key,
      description: secret.description,
      currentVersion: secret.currentVersion,
      status: secret.status,
      isActive: secret.isActive,
      expiresAt: secret.expiresAt,
      createdAt: secret.createdAt,
      updatedAt: secret.updatedAt,
    };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * Update a secret — creates a new version, never overwrites.
 */
async function updateSecret({ secretId, environmentId, projectId, key, value, description, expiresAt, userId, req, teamId }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const secret = await Secret.findOne({
      _id: secretId,
      environmentId,
      projectId,
      isActive: true,
    }).session(session);

    if (!secret) {
      throw Object.assign(new Error('Secret not found'), { isCustomValidation: true });
    }

    if (key !== undefined && key !== secret.key) {
      if (!validateSecretKey(key, secret.type)) {
        const typeStr = secret.type === 'file' ? 'file name' : 'secret key name';
        throw Object.assign(new Error(`Invalid ${typeStr}.`), { isCustomValidation: true });
      }

      const existing = await Secret.findOne({ environmentId, key, isActive: true }).session(session);
      if (existing) {
        throw Object.assign(new Error(`Secret "${key}" already exists in this environment`), { isCustomValidation: true, code: 'DUPLICATE_ENV_KEY' });
      }
    }

    // Only create a new version if a value is provided
    let newVersion = secret.currentVersion;
    if (value !== undefined) {
      newVersion = secret.currentVersion + 1;

      // Encrypt the new value
      const encryptedPayload = await cryptoService.encryptSecret(value);

      // Deactivate previous version
      await SecretVersion.findOneAndUpdate(
        { secretId: secret._id, version: secret.currentVersion, isActive: true },
        { $set: { isActive: false } },
        { session }
      );

      // Create new version
      await SecretVersion.create([{
        secretId: secret._id,
        version: newVersion,
        encryptedValue: encryptedPayload,
        createdBy: userId,
        isActive: true,
      }], { session });
    }

    // Update secret metadata
    const updateFields = {
      updatedBy: userId,
    };
    if (value !== undefined) updateFields.currentVersion = newVersion;
    if (key !== undefined) updateFields.key = key;
    if (description !== undefined) updateFields.description = description;
    if (expiresAt !== undefined) updateFields.expiresAt = expiresAt;

    await Secret.findByIdAndUpdate(secret._id, { $set: updateFields }, { session });

    await session.commitTransaction();

    auditService.recordAuditEvent({
      teamId, projectId, environmentId,
      actorId: userId,
      action: 'SECRET_UPDATED',
      resourceType: 'secret',
      resourceId: secret._id,
      metadata: { key: secret.key, version: newVersion },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    return { version: newVersion };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * Update a secret's status.
 */
async function updateSecretStatus({ secretId, environmentId, projectId, status, userId, req, teamId, role, isEnvironmentOwner }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const validStatuses = ['working', 'not working', 'needs a change'];
    if (!validStatuses.includes(status)) {
      throw Object.assign(new Error('Invalid status'), { isCustomValidation: true });
    }

    // Role-based logic: only leaders or the admin owner can set status to 'working'
    if (status === 'working') {
      if (role !== 'leader' && !(role === 'admin' && isEnvironmentOwner)) {
        throw Object.assign(new Error('Only team leaders or the environment owner can set the status back to working'), { isCustomValidation: true });
      }
    }

    const secret = await Secret.findOne({
      _id: secretId,
      environmentId,
      projectId,
      isActive: true,
    }).session(session);

    if (!secret) {
      throw Object.assign(new Error('Secret not found'), { isCustomValidation: true });
    }

    await Secret.findByIdAndUpdate(secret._id, { $set: { status, updatedBy: userId } }, { session });

    await session.commitTransaction();

    auditService.recordAuditEvent({
      teamId, projectId, environmentId,
      actorId: userId,
      action: 'SECRET_STATUS_UPDATED',
      resourceType: 'secret',
      resourceId: secret._id,
      metadata: { key: secret.key, status },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    return { status };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * List secret metadata for an environment.
 * NEVER decrypts — returns only metadata.
 */
async function listSecrets(environmentId, projectId) {
  return Secret.find({
    environmentId,
    projectId,
    isActive: true,
  }).select('key description currentVersion status isActive expiresAt createdBy updatedBy createdAt updatedAt')
    .sort({ key: 1 })
    .lean();
}

/**
 * Reveal a single secret's plaintext value.
 * This is the ONLY path that triggers KMS decrypt.
 * 
 * SECURITY: Must be called only after full authorization chain passes.
 */
async function revealSecret({ secretId, environmentId, projectId, userId, req, teamId }) {
  const secret = await Secret.findOne({
    _id: secretId,
    environmentId,
    projectId,
    isActive: true,
  });

  if (!secret) {
    throw Object.assign(new Error('Secret not found'), { isCustomValidation: true });
  }

  const version = await SecretVersion.findOne({
    secretId: secret._id,
    version: secret.currentVersion,
    isActive: true,
  });

  if (!version) {
    throw Object.assign(new Error('Active secret version not found'), { isCustomValidation: true });
  }

  // Decrypt — this is the expensive KMS call
  const plaintext = await cryptoService.decryptSecret(version.encryptedValue);

  // Audit reveal action
  auditService.recordAuditEvent({
    teamId, projectId, environmentId,
    actorId: userId,
    action: 'SECRET_REVEALED',
    resourceType: 'secret',
    resourceId: secret._id,
    metadata: { key: secret.key, version: secret.currentVersion },
    ipAddress: auditService.getClientIp(req),
    userAgent: auditService.getUserAgent(req),
  });

  return {
    key: secret.key,
    value: plaintext,
    version: secret.currentVersion,
  };
}

/**
 * Soft-delete a secret (deactivate current and all versions).
 */
async function deleteSecret({ secretId, environmentId, projectId, userId, req, teamId }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const secret = await Secret.findOneAndUpdate(
      { _id: secretId, environmentId, projectId, isActive: true },
      { $set: { isActive: false, updatedBy: userId } },
      { session, new: true }
    );

    if (!secret) {
      throw Object.assign(new Error('Secret not found'), { isCustomValidation: true });
    }

    // Revoke all versions
    await SecretVersion.updateMany(
      { secretId: secret._id },
      { $set: { isActive: false, revokedAt: new Date() } },
      { session }
    );

    // Update environment count
    await ProjectEnvironment.findByIdAndUpdate(environmentId, {
      $inc: { secretCount: -1 },
    }, { session });

    await session.commitTransaction();

    auditService.recordAuditEvent({
      teamId, projectId, environmentId,
      actorId: userId,
      action: 'SECRET_DELETED',
      resourceType: 'secret',
      resourceId: secret._id,
      metadata: { key: secret.key },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    return true;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * Rollback a secret to a previous version.
 */
async function rollbackSecret({ secretId, environmentId, projectId, targetVersion, userId, req, teamId }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const secret = await Secret.findOne({
      _id: secretId, environmentId, projectId, isActive: true,
    }).session(session);

    if (!secret) {
      throw Object.assign(new Error('Secret not found'), { isCustomValidation: true });
    }

    const targetVersionDoc = await SecretVersion.findOne({
      secretId: secret._id,
      version: targetVersion,
    }).session(session);

    if (!targetVersionDoc) {
      throw Object.assign(new Error('Target version not found'), { isCustomValidation: true });
    }

    // Deactivate current version
    await SecretVersion.findOneAndUpdate(
      { secretId: secret._id, version: secret.currentVersion, isActive: true },
      { $set: { isActive: false } },
      { session }
    );

    // Create a new version that copies the target version's encrypted payload
    const newVersion = secret.currentVersion + 1;
    await SecretVersion.create([{
      secretId: secret._id,
      version: newVersion,
      encryptedValue: targetVersionDoc.encryptedValue,
      createdBy: userId,
      isActive: true,
    }], { session });

    await Secret.findByIdAndUpdate(secret._id, {
      $set: { currentVersion: newVersion, updatedBy: userId },
    }, { session });

    await session.commitTransaction();

    auditService.recordAuditEvent({
      teamId, projectId, environmentId,
      actorId: userId,
      action: 'SECRET_ROLLBACK',
      resourceType: 'secret',
      resourceId: secret._id,
      metadata: { key: secret.key, fromVersion: secret.currentVersion, toVersion: targetVersion, newVersion },
      ipAddress: auditService.getClientIp(req),
      userAgent: auditService.getUserAgent(req),
    });

    return { version: newVersion };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * Get version history for a secret (metadata only, no plaintext).
 */
async function getVersionHistory(secretId) {
  return SecretVersion.find({ secretId })
    .select('version isActive revokedAt createdBy createdAt')
    .sort({ version: -1 })
    .lean();
}

/**
 * Export all secrets for an environment as .env format.
 * Decrypts all active secrets — expensive operation, requires ENV_EXPORT permission.
 */
async function exportSecrets({ environmentId, projectId, userId, req, teamId }) {
  const secrets = await Secret.find({
    environmentId, projectId, isActive: true,
  }).sort({ key: 1 });

  if (secrets.length === 0) {
    throw Object.assign(new Error("This environment doesn't contain any variables to download."), { isCustomValidation: true, status: 400 });
  }

  // Duplicate detection
  const keys = secrets.map(s => s.key);
  const uniqueKeys = new Set(keys);
  if (keys.length !== uniqueKeys.size) {
    throw Object.assign(new Error("This environment contains duplicate variable names and cannot be exported safely."), { isCustomValidation: true, status: 400 });
  }

  const lines = [];

  for (const secret of secrets) {
    const version = await SecretVersion.findOne({
      secretId: secret._id,
      version: secret.currentVersion,
      isActive: true,
    });

    if (version) {
      const plaintext = await cryptoService.decryptSecret(version.encryptedValue);
      // Escape values that contain special characters
      const needsQuotes = plaintext.includes(' ') || plaintext.includes('#') || 
                          plaintext.includes('"') || plaintext.includes("'") ||
                          plaintext.includes('\n');
      const escapedValue = needsQuotes ? `"${plaintext.replace(/"/g, '\\"')}"` : plaintext;
      lines.push(`${secret.key}=${escapedValue}`);
    }
  }

  auditService.recordAuditEvent({
    teamId, projectId, environmentId,
    actorId: userId,
    action: 'SECRET_EXPORTED',
    resourceType: 'environment',
    resourceId: environmentId,
    metadata: { secretCount: secrets.length },
    ipAddress: auditService.getClientIp(req),
    userAgent: auditService.getUserAgent(req),
  });

  return lines.join('\n');
}

/**
 * Import secrets from .env content.
 * Parses, validates, encrypts, and persists each key-value pair.
 */
async function importSecrets({ environmentId, projectId, teamId, envContent, userId, req }) {
  const parsed = parseEnvContent(envContent);
  const results = { created: 0, updated: 0, errors: [] };

  for (const { key, value } of parsed) {
    if (!validateSecretKey(key)) {
      results.errors.push({ key, error: 'Invalid key name' });
      continue;
    }

    try {
      const existing = await Secret.findOne({ environmentId, key, isActive: true });

      if (existing) {
        await updateSecret({
          secretId: existing._id,
          environmentId, projectId, teamId,
          value, userId, req,
        });
        results.updated++;
      } else {
        await createSecret({
          projectId, environmentId, teamId,
          key, value, userId, req,
        });
        results.created++;
      }
    } catch (err) {
      results.errors.push({ key, error: err.message });
    }
  }

  auditService.recordAuditEvent({
    teamId, projectId, environmentId,
    actorId: userId,
    action: 'SECRET_IMPORTED',
    resourceType: 'environment',
    resourceId: environmentId,
    metadata: { created: results.created, updated: results.updated, errorCount: results.errors.length },
    ipAddress: auditService.getClientIp(req),
    userAgent: auditService.getUserAgent(req),
  });

  return results;
}

/**
 * Parse .env file content into key-value pairs.
 * Handles: KEY=value, KEY="value", KEY='value', KEY=, comments, empty lines
 */
function parseEnvContent(content) {
  const lines = content.split('\n');
  const result = [];

  for (let line of lines) {
    line = line.trim();

    // Skip empty lines and comments
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;

    const key = line.substring(0, eqIndex).trim();
    let value = line.substring(eqIndex + 1);

    // Handle quoted values
    value = value.trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    // Handle escaped characters in double-quoted values
    value = value.replace(/\\n/g, '\n').replace(/\\"/g, '"');

    // Strip inline comments (only for unquoted values)
    if (!line.substring(eqIndex + 1).trim().startsWith('"') && 
        !line.substring(eqIndex + 1).trim().startsWith("'")) {
      const commentIndex = value.indexOf(' #');
      if (commentIndex !== -1) {
        value = value.substring(0, commentIndex).trim();
      }
    }

    if (key) {
      result.push({ key, value });
    }
  }

  return result;
}

/**
 * Batch reveal secrets for CLI injection.
 * Returns secrets as key-value pairs for process.env injection.
 */
async function batchRevealForCLI({ environmentId, projectId, userId, req, teamId }) {
  const secrets = await Secret.find({
    environmentId, projectId, isActive: true,
  }).sort({ key: 1 });

  const envVars = {};

  for (const secret of secrets) {
    const version = await SecretVersion.findOne({
      secretId: secret._id,
      version: secret.currentVersion,
      isActive: true,
    });

    if (version) {
      const plaintext = await cryptoService.decryptSecret(version.encryptedValue);
      envVars[secret.key] = plaintext;
    }
  }

  auditService.recordAuditEvent({
    teamId, projectId, environmentId,
    actorId: userId,
    action: 'SECRET_EXPORTED',
    resourceType: 'environment',
    resourceId: environmentId,
    metadata: { method: 'cli', secretCount: Object.keys(envVars).length },
    ipAddress: auditService.getClientIp(req),
    userAgent: auditService.getUserAgent(req),
  });

  return envVars;
}

module.exports = {
  validateSecretKey,
  createSecret,
  updateSecret,
  listSecrets,
  revealSecret,
  deleteSecret,
  rollbackSecret,
  getVersionHistory,
  exportSecrets,
  importSecrets,
  parseEnvContent,
  batchRevealForCLI,
  updateSecretStatus,
};
