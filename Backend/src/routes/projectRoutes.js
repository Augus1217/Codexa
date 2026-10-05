const express = require('express');
const router = express.Router({ mergeParams: true });
const { requireTeamMembership, requireTeamLeader } = require('../middleware/team');
const { userAuth } = require('../middlewares/userAuth');
const uploadFile = require('../middlewares/multerProfile');

const {
  createProject,
  listProjects,
  getProjectDetails,
  updateProject,
  archiveProject,
  deleteProject,
  notifyLeaderToLink,
  startGithubInstall,
  uploadProjectBanner,
  fetchGithubBanner,
  removeProjectBanner,
  regeneratePublicSlug
} = require('../controllers/projectController');

const {
  createIssue,
  listIssues
} = require('../controllers/issueController');



const {
  getNotifications,
  markAsRead,
  markAllAsRead
} = require('../controllers/projectNotificationController');

// Protect all project routes with membership middleware
router.use(requireTeamMembership);

router.post('/', createProject);
router.get('/', listProjects);
router.get('/:projectId', getProjectDetails);
router.patch('/:projectId', updateProject);
router.patch('/:projectId/archive', requireTeamLeader, archiveProject);
router.delete('/:projectId', requireTeamLeader, deleteProject);
router.post('/:projectId/notify-leader', notifyLeaderToLink);

// Issue endpoints tied to projects
router.post('/:projectId/issues', createIssue);
router.get('/:projectId/issues', listIssues);



// Notification endpoints
router.get('/:projectId/notifications', getNotifications);
router.post('/:projectId/notifications/read-all', markAllAsRead);
router.post('/:projectId/notifications/:id/read', markAsRead);

router.get(
  "/github/install",
  userAuth,
  startGithubInstall
);

// Banner endpoints
router.post('/:projectId/banner/upload', uploadFile.single('banner'), uploadProjectBanner);
router.post('/:projectId/banner/github', fetchGithubBanner);
router.delete('/:projectId/banner', removeProjectBanner);
router.post('/:projectId/regenerate-slug', requireTeamLeader, regeneratePublicSlug);

// Architecture endpoints
const {
  getArchitecture,
  startAnalysis,
  getAnalysisStatus,
  getArchitectureFiles,
  getArchitectureDependencies,
  getArchitectureLanguages
} = require('../controllers/architectureController');

router.get('/:projectId/architecture', getArchitecture);
router.post('/:projectId/architecture/analyze', startAnalysis);
router.get('/:projectId/architecture/status', getAnalysisStatus);
router.get('/:projectId/architecture/files', getArchitectureFiles);
router.get('/:projectId/architecture/dependencies', getArchitectureDependencies);
router.get('/:projectId/architecture/languages', getArchitectureLanguages);

// Documentation endpoints
const {
  getNodes,
  createFolder,
  createDocument,
  updateNode,
  deleteNode,
  getDocumentRevisions,
  exportPdf
} = require('../controllers/documentationController');

router.get('/:projectId/docs', getNodes);
router.post('/:projectId/docs/folders', requireTeamLeader, createFolder);
router.post('/:projectId/docs/documents', requireTeamLeader, createDocument);
router.patch('/:projectId/docs/:id', requireTeamLeader, updateNode);
router.delete('/:projectId/docs/:id', requireTeamLeader, deleteNode);
router.get('/:projectId/docs/:id/revisions', getDocumentRevisions);
router.get('/:projectId/docs/:id/export', exportPdf);

// Documentation Suggestion endpoints
const {
  getSuggestions,
  actionSuggestion
} = require('../controllers/documentationSuggestionController');

const { getProjectSyncStatus } = require('../controllers/projectController');

router.get('/:projectId/docs/suggestions', getSuggestions);
router.post('/:projectId/docs/suggestions/:suggestionId/action', requireTeamLeader, actionSuggestion);
router.get('/:projectId/sync-status', getProjectSyncStatus);

module.exports = router;
