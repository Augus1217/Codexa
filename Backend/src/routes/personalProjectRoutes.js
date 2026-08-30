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
router.use(userAuth);

router.post('/', createPersonalProject);
router.get('/', listPersonalProjects);
router.get('/:projectId', getPersonalProjectDetails);
router.patch('/:projectId', updatePersonalProject);
router.delete('/:projectId', deletePersonalProject);



// Notification endpoints
router.get('/:projectId/notifications', getNotifications);
router.post('/:projectId/notifications/read-all', markAllAsRead);
router.post('/:projectId/notifications/:id/read', markAsRead);

module.exports = router;
