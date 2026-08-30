const express = require('express');
const router = express.Router({ mergeParams: true });
const { requireTeamMembership } = require('../middleware/team');
const {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  votePoll
} = require('../controllers/announcementController');

// All routes here are mounted at /api/teams/:teamId/announcements

router.use(requireTeamMembership);

router.get('/', getAnnouncements);
router.post('/', createAnnouncement);
router.patch('/:id', updateAnnouncement);
router.delete('/:id', deleteAnnouncement);
router.post('/:id/vote', votePoll);

module.exports = router;
