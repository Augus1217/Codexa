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

module.exports = router;
