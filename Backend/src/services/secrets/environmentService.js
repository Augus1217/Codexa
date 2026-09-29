/**
 * Environment Service — CRUD operations for project environments.
 */

const mongoose = require('mongoose');
const ProjectEnvironment = require('../../models/ProjectEnvironment');
const EnvironmentAccess = require('../../models/EnvironmentAccess');
const Secret = require('../../models/Secret');
const { VALID_PERMISSIONS } = require('../../models/EnvironmentAccess');

/**
 * Create a new environment for a project.
 * Automatically grants the creator full access.
 */
async function createEnvironment({ projectId, teamId, name, slug, type, description, createdBy }) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const environment = await ProjectEnvironment.create([{
      projectId,
      teamId,
      name,
      slug,
      type,
      description,
      createdBy,
      memberCount: 1,
    }], { session });

    // Grant creator full access
    await EnvironmentAccess.create([{
      teamId,
      projectId,
      environmentId: environment[0]._id,
      userId: createdBy,
      permissions: [...VALID_PERMISSIONS],
      grantedBy: createdBy,
    }], { session });

    await session.commitTransaction();
    return environment[0];
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * List all active environments for a project.
 * Includes secret count and member count.
 */
async function listEnvironments(projectId) {
  const environments = await ProjectEnvironment.find({
    projectId,
    isActive: true,
  }).sort({ type: 1, name: 1 }).lean();

  return environments;
}

/**
 * Get environment by ID with ownership verification.
 */
async function getEnvironment(environmentId, projectId) {
  return ProjectEnvironment.findOne({
    _id: environmentId,
    projectId,
    isActive: true,
  });
}

/**
 * Update environment metadata.
 */
async function updateEnvironment(environmentId, projectId, updates) {
  const allowedFields = ['name', 'description'];
  const safeUpdates = {};
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      safeUpdates[field] = updates[field];
    }
  }

  return ProjectEnvironment.findOneAndUpdate(
    { _id: environmentId, projectId, isActive: true },
    { $set: safeUpdates },
    { new: true }
  );
}

/**
 * Soft-delete an environment and all its secrets.
 */
async function deleteEnvironment(environmentId, projectId) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await ProjectEnvironment.findOneAndUpdate(
      { _id: environmentId, projectId },
      { $set: { isActive: false } },
      { session }
    );

    // Soft-delete all secrets in this environment
    await Secret.updateMany(
      { environmentId, projectId },
      { $set: { isActive: false } },
      { session }
    );

    await session.commitTransaction();
    return true;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * Recalculate and update denormalized counts for an environment.
 */
async function refreshCounts(environmentId) {
  const [secretCount, memberCount] = await Promise.all([
    Secret.countDocuments({ environmentId, isActive: true }),
    EnvironmentAccess.countDocuments({ environmentId }),
  ]);

  await ProjectEnvironment.findByIdAndUpdate(environmentId, {
    $set: { secretCount, memberCount },
  });

  return { secretCount, memberCount };
}

/**
 * Generate a URL-safe slug from environment name.
 */
function generateSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

module.exports = {
  createEnvironment,
  listEnvironments,
  getEnvironment,
  updateEnvironment,
  deleteEnvironment,
  refreshCounts,
  generateSlug,
};
