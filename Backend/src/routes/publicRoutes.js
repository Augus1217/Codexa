const express = require('express');
const router = express.Router();

const { getPublicProjectDetails, getPublicProjectIssues, getPublicProjectCommits } = require('../controllers/projectController');

// Route to get public project details by slug
router.get('/projects/:slug', getPublicProjectDetails);

// Route to get public project issues
router.get('/projects/:slug/issues', getPublicProjectIssues);

// Route to get public project commits
router.get('/projects/:slug/commits', getPublicProjectCommits);

module.exports = router;
