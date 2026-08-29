const express = require('express');
const router = express.Router({ mergeParams: true });
const { requireTeamMembership, requireTeamLeader } = require('../middleware/team');
const { userAuth } = require('../middlewares/userAuth');

const {
  createProject,
  listProjects,
  getProjectDetails,
  updateProject,
  archiveProject,
  deleteProject,
  notifyLeaderToLink,
  startGithubInstall
} = require('../controllers/projectController');

const {
  createIssue,
  listIssues
} = require('../controllers/issueController');

const {
  getCommunications,
  createCommunication,
  votePoll,
  getPollResults,
  updateCommunication,
  deleteCommunication
} = require('../controllers/projectCommunicationController');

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

// Communication endpoints
router.get('/:projectId/communication', getCommunications);
router.post('/:projectId/communication', createCommunication);
router.patch('/:projectId/communication/:id', updateCommunication);
router.delete('/:projectId/communication/:id', deleteCommunication);
router.post('/:projectId/communication/:id/vote', votePoll);
router.get('/:projectId/communication/:id/results', getPollResults);

// Notification endpoints
router.get('/:projectId/notifications', getNotifications);
router.post('/:projectId/notifications/read-all', markAllAsRead);
router.post('/:projectId/notifications/:id/read', markAsRead);

router.get(
  "/github/install",
  userAuth,
  startGithubInstall
);
module.exports = router;
