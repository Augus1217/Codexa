const express = require('express');
const router = express.Router({ mergeParams: true });
const { userAuth } = require("../middlewares/userAuth");
const {
    generateContract,
    getCurrentContract,
    getContractVersions,
    updateContract,
    approveContract,
    createManualContract,
    deleteContract,
    getGenerationState,
    regenerateContract
} = require('../controllers/verificationContractController');

// Mounted at /api/teams/:teamId/issues/:issueId/verification-contract
router.post('/', userAuth, generateContract);
router.post('/manual', userAuth, createManualContract);
router.get('/', userAuth, getCurrentContract);
router.get('/state', userAuth, getGenerationState);
router.get('/versions', userAuth, getContractVersions);
router.patch('/', userAuth, updateContract);
router.post('/approve', userAuth, approveContract);
router.post('/regenerate', userAuth, regenerateContract);
router.delete('/', userAuth, deleteContract);

module.exports = router;
