const express = require('express');
const router = express.Router();
const { userAuth } = require('../middlewares/userAuth');
const uploadFile = require('../middlewares/multerProfile');

const {
  uploadProjectBanner,
  fetchGithubBanner,
  removeProjectBanner,
  regeneratePublicSlug
} = require('../controllers/projectController');

const {
  createPersonalProject,
  listPersonalProjects,
  getPersonalProjectDetails,
  updatePersonalProject,
  deletePersonalProject
} = require('../controllers/personalProjectController');



const {
  getNotifications,
  markAsRead,
  markAllAsRead
} = require('../controllers/projectNotificationController');

// All personal project routes require user authentication
router.post('/', userAuth, createPersonalProject);
router.get('/', userAuth, listPersonalProjects);
router.get('/:projectId', userAuth, getPersonalProjectDetails);
router.patch('/:projectId', userAuth, updatePersonalProject);
router.delete('/:projectId', userAuth, deletePersonalProject);



// Notification endpoints
router.get('/:projectId/notifications', userAuth, getNotifications);
router.post('/:projectId/notifications/read-all', userAuth, markAllAsRead);
router.post('/:projectId/notifications/:id/read', userAuth, markAsRead);

// Banner endpoints
router.post('/:projectId/banner/upload', userAuth, uploadFile.single('banner'), uploadProjectBanner);
router.post('/:projectId/banner/github', userAuth, fetchGithubBanner);
router.delete('/:projectId/banner', userAuth, removeProjectBanner);
router.post('/:projectId/regenerate-slug', userAuth, regeneratePublicSlug);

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

router.get('/:projectId/docs', userAuth, getNodes);
router.post('/:projectId/docs/folders', userAuth, createFolder);
router.post('/:projectId/docs/documents', userAuth, createDocument);
router.patch('/:projectId/docs/:id', userAuth, updateNode);
router.delete('/:projectId/docs/:id', userAuth, deleteNode);
router.get('/:projectId/docs/:id/revisions', userAuth, getDocumentRevisions);
router.get('/:projectId/docs/:id/export', userAuth, exportPdf);

const {
  getSuggestions,
  actionSuggestion
} = require('../controllers/documentationSuggestionController');

const { getProjectSyncStatus } = require('../controllers/projectController');

router.get('/:projectId/docs/suggestions', userAuth, getSuggestions);
router.post('/:projectId/docs/suggestions/:suggestionId/action', userAuth, actionSuggestion);
router.get('/:projectId/sync-status', userAuth, getProjectSyncStatus);

module.exports = router;
