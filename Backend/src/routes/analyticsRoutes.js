const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getCompletionRate,
  getAssignmentSplit,
  getIdleMembers,
  getProjectBreakdown
} = require('../controllers/analyticsController');

router.get('/completion-rate', getCompletionRate);
router.get('/assignment-split', getAssignmentSplit);
router.get('/idle-members', getIdleMembers);
router.get('/project-breakdown', getProjectBreakdown);

module.exports = router;
