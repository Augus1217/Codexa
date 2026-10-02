const express = require('express');
const router = express.Router({ mergeParams: true });
const { userAuth } = require('../middlewares/userAuth');
const { requireProjectAccess, requireEnvironmentAccess, requireEnvironmentPermission } = require('../middleware/environmentAccess');

const environmentController = require('../controllers/environmentController');
const secretController = require('../controllers/secretController');
const accessController = require('../controllers/accessController');

// All routes here are mounted under /api/projects/:projectId/environments

// Environment CRUD
router.get('/:projectId/environments', userAuth, requireProjectAccess(), environmentController.listEnvironments);
router.post('/:projectId/environments', userAuth, requireProjectAccess(), environmentController.createEnvironment);
router.get('/:projectId/environments/:environmentId', userAuth, requireProjectAccess(), requireEnvironmentAccess(), environmentController.getEnvironment);
router.patch('/:projectId/environments/:environmentId', userAuth, requireProjectAccess(), requireEnvironmentAccess(), environmentController.updateEnvironment);
router.delete('/:projectId/environments/:environmentId', userAuth, requireProjectAccess(), requireEnvironmentAccess(), environmentController.deleteEnvironment);

// Secrets CRUD (NO plaintext returned here)
router.get('/:projectId/environments/:environmentId/secrets', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_READ'), secretController.listSecrets);
router.post('/:projectId/environments/:environmentId/secrets', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_WRITE'), secretController.createSecret);
router.patch('/:projectId/environments/:environmentId/secrets/:secretId', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_WRITE'), secretController.updateSecret);
router.patch('/:projectId/environments/:environmentId/secrets/:secretId/status', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_READ'), secretController.updateSecretStatus);
router.delete('/:projectId/environments/:environmentId/secrets/:secretId', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_DELETE'), secretController.deleteSecret);

// Secret Operations (Reveal, Rollback, History)
router.post('/:projectId/environments/:environmentId/secrets/:secretId/reveal', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_REVEAL'), secretController.revealSecret);
router.post('/:projectId/environments/:environmentId/secrets/:secretId/rollback', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_ROLLBACK'), secretController.rollbackSecret);
router.get('/:projectId/environments/:environmentId/secrets/:secretId/versions', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_READ'), secretController.getVersionHistory);

// Import/Export
router.post('/:projectId/environments/:environmentId/export', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_EXPORT'), secretController.exportSecrets);
router.post('/:projectId/environments/:environmentId/import', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_WRITE'), secretController.importSecrets);

// CLI Inject
router.post('/:projectId/environments/:environmentId/cli-inject', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_REVEAL'), secretController.cliInject);

// Access Management
router.get('/:projectId/environments/:environmentId/access', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_MANAGE_ACCESS'), accessController.listAccess);
router.post('/:projectId/environments/:environmentId/access', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_MANAGE_ACCESS'), accessController.grantAccess);
router.patch('/:projectId/environments/:environmentId/access/:accessId', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_MANAGE_ACCESS'), accessController.updateAccess);
router.delete('/:projectId/environments/:environmentId/access/:accessId', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_MANAGE_ACCESS'), accessController.revokeAccess);
router.get('/:projectId/environments/:environmentId/access/members/available', userAuth, requireProjectAccess(), requireEnvironmentAccess(), requireEnvironmentPermission('ENV_MANAGE_ACCESS'), accessController.listAvailableMembers);

module.exports = router;
