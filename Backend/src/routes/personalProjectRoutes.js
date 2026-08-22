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

// All personal project routes require user authentication
router.use(userAuth);

router.post('/', createPersonalProject);
router.get('/', listPersonalProjects);
router.get('/:projectId', getPersonalProjectDetails);
router.patch('/:projectId', updatePersonalProject);
router.delete('/:projectId', deletePersonalProject);

module.exports = router;
