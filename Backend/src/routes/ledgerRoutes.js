const express = require('express');
const router = express.Router();
const ledgerController = require('../controllers/ledgerController');
const { userAuth } = require("../middlewares/userAuth");

router.get('/developers/:id/capacity', userAuth, ledgerController.getDeveloperCapacity);
router.get('/teams/:id/capacity-heatmap', userAuth, ledgerController.getTeamCapacityHeatmap);

module.exports = router;
