const express = require('express');
const router = express.Router();
const { userAuth } = require('../middlewares/userAuth');

const {
  createPersonalProject,
  listPersonalProjects,
  getPersonalProjectDetails,
  updatePersonalProject,
  deletePersonalProject
} = require('../controllers/personalProjectController');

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

// All personal project routes require user authentication
router.use(userAuth);

router.post('/', createPersonalProject);
router.get('/', listPersonalProjects);
router.get('/:projectId', getPersonalProjectDetails);
router.patch('/:projectId', updatePersonalProject);
router.delete('/:projectId', deletePersonalProject);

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

module.exports = router;
