const express = require('express');
const router = express.Router({ mergeParams: true });
const { userAuth } = require("../middlewares/userAuth");
const {
    generateContract,
    getCurrentContract,
    getContractVersions,
    updateContract,
    approveContract
} = require('../controllers/verificationContractController');

// Mounted at /api/teams/:teamId/issues/:issueId/verification-contract
router.post('/', userAuth, generateContract);
router.get('/', userAuth, getCurrentContract);
router.get('/versions', userAuth, getContractVersions);
router.patch('/', userAuth, updateContract);
router.post('/approve', userAuth, approveContract);
router.post('/regenerate', userAuth, generateContract); // regenerate behaves same as generate (queues another job)

module.exports = router;
