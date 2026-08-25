const VerificationContract = require("../models/verificationContract");
const Issue = require("../models/issue");
const EventOutbox = require("../models/eventOutbox");
const TeamMember = require('../models/teamMember');
const { handleRouteError } = require("../utils/handleRouteError");

// Generate contract (queue background job)
async function generateContract(req, res) {
    try {
        const { teamId, issueId } = req.params;
        const issue = await Issue.findOne({ _id: issueId, teamId, archivedAt: null });
        if (!issue) return res.status(404).json({ error: 'Issue not found' });

        const membership = await TeamMember.findOne({ teamId, userId: req.user._id, status: 'active' });
        if (!membership || (membership.role !== 'leader' && membership.role !== 'admin')) {
            return res.status(403).json({ error: 'Only Project Managers (Admin/Leader) can generate the Verification Contract.' });
        }

        // Rate limiting: prevent triggering another generation if one was queued within the last 60 seconds
        const oneMinuteAgo = new Date(Date.now() - 60000);
        const recentEvent = await EventOutbox.findOne({
            type: 'VERIFICATION_CONTRACT_GENERATE',
            'payload.issueId': issueId,
            createdAt: { $gt: oneMinuteAgo }
        });

        if (recentEvent) {
            return res.status(429).json({ error: 'Please wait at least 60 seconds before regenerating.' });
        }

        // Add to outbox for async generation
        await EventOutbox.create({
            type: 'VERIFICATION_CONTRACT_GENERATE',
            payload: { issueId }
        });

        res.status(202).json({ message: 'Verification contract generation queued' });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

// Create a blank contract manually
async function createManualContract(req, res) {
    try {
        const { teamId, issueId } = req.params;
        const issue = await Issue.findOne({ _id: issueId, teamId, archivedAt: null });
        if (!issue) return res.status(404).json({ error: 'Issue not found' });

        const membership = await TeamMember.findOne({ teamId, userId: req.user._id, status: 'active' });
        if (!membership || (membership.role !== 'leader' && membership.role !== 'admin')) {
            return res.status(403).json({ error: 'Only Project Managers (Admin/Leader) can create the Verification Contract.' });
        }

        const existingContract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
        if (existingContract) {
            return res.status(400).json({ error: 'A contract already exists for this issue.' });
        }

        const contract = new VerificationContract({
            issueId: issue._id,
            version: 1,
            status: 'ACTIVE',
            approvedBy: req.user._id,
            approvedAt: new Date(),
            source: 'human',
            summary: "Manually created contract",
            createdBy: req.user._id,
            confidence: 100
        });

        await contract.save();
        res.status(201).json({ contract });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

// Get current active contract (or draft)
async function getCurrentContract(req, res) {
    try {
        const { issueId, teamId } = req.params;
        const contract = await VerificationContract.findOne({ issueId })
            .sort({ version: -1 })
            .populate('approvedBy', 'firstName lastName')
            .populate('createdBy', 'firstName lastName');

        if (!contract) return res.json({ contract: null });

        // Enforce visibility
        if (contract.status !== 'APPROVED' && contract.status !== 'ACTIVE') {
            const membership = await TeamMember.findOne({ teamId, userId: req.user._id, status: 'active' });
            if (!membership || (membership.role !== 'admin' && membership.role !== 'leader')) {
                return res.json({ contract: null, notIssued: true });
            }
        }

        res.json({ contract });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

// Get all versions
async function getContractVersions(req, res) {
    try {
        const { issueId } = req.params;
        const contracts = await VerificationContract.find({ issueId })
            .sort({ version: -1 })
            .select('version status createdAt approvedAt updatedAt');

        res.json({ versions: contracts });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

// Update/edit contract
async function updateContract(req, res) {
    try {
        const { issueId } = req.params;
        const updates = req.body;
        
        let contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
        if (!contract) return res.status(404).json({ error: 'Contract not found' });

        // If the contract is already APPROVED or ACTIVE, we must create a new version
        if (contract.status === 'APPROVED' || contract.status === 'ACTIVE') {
            const newVersion = contract.version + 1;
            
            const newContractData = {
                ...contract.toObject(),
                _id: undefined,
                createdAt: undefined,
                updatedAt: undefined,
                version: newVersion,
                status: 'ACTIVE',
                approvedBy: req.user._id,
                approvedAt: new Date(),
                source: 'hybrid', // since human is editing it
                ...updates
            };

            const newContract = await VerificationContract.create(newContractData);
            
            contract.status = 'SUPERSEDED';
            contract.supersededBy = newContract._id;
            await contract.save();

            contract = newContract;
        } else {
            // Update draft in place and activate it
            contract.source = 'hybrid';
            contract.status = 'ACTIVE';
            contract.approvedBy = req.user._id;
            contract.approvedAt = new Date();
            Object.assign(contract, updates);
            await contract.save();
        }

        res.json({ contract });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

// Approve contract
async function approveContract(req, res) {
    try {
        const { issueId } = req.params;
        const contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
        
        if (!contract) return res.status(404).json({ error: 'Contract not found' });
        if (contract.status === 'APPROVED' || contract.status === 'ACTIVE') {
            return res.status(400).json({ error: 'Contract is already approved' });
        }

        contract.status = 'ACTIVE';
        contract.approvedBy = req.user._id;
        contract.approvedAt = new Date();
        await contract.save();

        res.json({ contract });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

// Delete contract
async function deleteContract(req, res) {
    try {
        const { teamId, issueId } = req.params;
        
        const membership = await TeamMember.findOne({ teamId, userId: req.user._id, status: 'active' });
        if (!membership || (membership.role !== 'leader' && membership.role !== 'admin')) {
            return res.status(403).json({ error: 'Only Project Managers can delete contracts.' });
        }

        const contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
        if (!contract) return res.status(404).json({ error: 'Contract not found' });

        if (contract.status === 'APPROVED' || contract.status === 'ACTIVE') {
            return res.status(400).json({ error: 'Approved or Active contracts cannot be deleted.' });
        }

        await VerificationContract.deleteMany({ issueId });
        res.json({ message: 'Contract deleted successfully' });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

module.exports = {
    generateContract,
    createManualContract,
    getCurrentContract,
    getContractVersions,
    updateContract,
    approveContract,
    deleteContract
};
