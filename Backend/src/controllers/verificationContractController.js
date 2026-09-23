const VerificationContract = require("../models/verificationContract");
const Issue = require("../models/issue");
const LedgerTransaction = require("../models/ledgerTransaction");
const TeamMember = require('../models/teamMember');
const VerificationContractGeneration = require('../models/verificationContractGeneration');
const { verificationQueue } = require('../workers/verificationContractWorker');
const { handleRouteError } = require("../utils/handleRouteError");

// Get the current active generation state
async function getGenerationState(req, res) {
    try {
        const { issueId } = req.params;
        const generation = await VerificationContractGeneration.findOne({ issueId })
            .sort({ createdAt: -1 });

        if (!generation) {
            return res.json({ generation: null });
        }

        res.json({ generation });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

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

        // Check if there is already an active generation
        const activeGeneration = await VerificationContractGeneration.findOne({
            issueId,
            status: { $in: ['queued', 'processing'] }
        });

        if (activeGeneration) {
            return res.status(202).json({ 
                message: 'A generation is already in progress.',
                generation: activeGeneration,
                existing: true
            });
        }

        const jobId = `vc:${issueId}:${Date.now()}`;
        const newGeneration = await VerificationContractGeneration.create({
            issueId,
            userId: req.user._id,
            jobId,
            status: 'queued',
            stage: 'queued'
        });

        // Add to BullMQ for async generation
        await verificationQueue.add('generate-contract', {
            generationId: newGeneration._id,
            issueId
        }, { 
            jobId,
            attempts: 5,
            backoff: {
                type: 'exponential',
                delay: 10000
            }
        });

        res.status(202).json({ 
            message: 'Verification contract generation queued',
            generation: newGeneration
        });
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

            if (newContractData.subtasks && newContractData.subtasks.length > 0) {
                newContractData.totalEstimatedMinutes = newContractData.subtasks.reduce((sum, task) => sum + (parseInt(task.estimatedMinutes) || 0), 0);
            }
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
            if (contract.subtasks && contract.subtasks.length > 0) {
                contract.totalEstimatedMinutes = contract.subtasks.reduce((sum, task) => sum + (parseInt(task.estimatedMinutes) || 0), 0);
            }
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

        const issue = await Issue.findById(issueId);
        if (issue) {
            issue.allocatedTime = (contract.totalEstimatedMinutes || 0) / 60;
            await issue.save();

            // ALLOCATE transaction
            await LedgerTransaction.create({
                issueId: issue._id,
                contractId: contract._id,
                type: 'ALLOCATE',
                hours: issue.allocatedTime,
                createdBy: req.user._id
            });
        }

        res.json({ contract });
    } catch (err) {
        return handleRouteError(err, res);
    }
}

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

// Force regenerate a contract (clears stalled jobs in redis/mongo)
async function regenerateContract(req, res) {
    try {
        const { teamId, issueId } = req.params;
        const issue = await Issue.findOne({ _id: issueId, teamId, archivedAt: null });
        if (!issue) return res.status(404).json({ error: 'Issue not found' });

        const membership = await TeamMember.findOne({ teamId, userId: req.user._id, status: 'active' });
        if (!membership || (membership.role !== 'leader' && membership.role !== 'admin')) {
            return res.status(403).json({ error: 'Only Project Managers (Admin/Leader) can regenerate the Verification Contract.' });
        }

        // 1. Mark existing active generations as failed
        const activeGenerations = await VerificationContractGeneration.find({
            issueId,
            status: { $in: ['queued', 'processing'] }
        });

        for (const gen of activeGenerations) {
            gen.status = 'failed';
            gen.stage = 'failed';
            await gen.save();
            // Action in Redis: forcefully remove or fail the stalled job from BullMQ
            if (gen.jobId) {
                try {
                    const job = await verificationQueue.getJob(gen.jobId);
                    if (job) {
                        // Try graceful remove first; if locked, force-fail it
                        try {
                            await job.remove();
                        } catch (removeErr) {
                            // Job is locked by an active worker — force move to failed state
                            console.warn(`Job ${gen.jobId} is locked, force-failing it...`);
                            try {
                                await job.moveToFailed(new Error('Cancelled by user regeneration'), '0', true);
                            } catch (moveErr) {
                                // Last resort: discard so it won't retry even if it finishes
                                await job.discard();
                                console.warn(`Job ${gen.jobId} discarded (will not retry).`);
                            }
                        }
                    }
                } catch (e) {
                    console.error(`Could not clean up job ${gen.jobId}:`, e.message);
                }
            }
        }

        // 2. Queue a new generation
        const jobId = `vc:${issueId}:${Date.now()}`;
        const newGeneration = await VerificationContractGeneration.create({
            issueId,
            userId: req.user._id,
            jobId,
            status: 'queued',
            stage: 'queued'
        });

        await verificationQueue.add('generate-contract', {
            generationId: newGeneration._id,
            issueId
        }, { 
            jobId,
            attempts: 5,
            backoff: {
                type: 'exponential',
                delay: 10000
            }
        });

        res.status(202).json({ 
            message: 'Verification contract regeneration queued',
            generation: newGeneration
        });
    } catch (err) {
        return handleRouteError(err, res);
    }
}


module.exports = {
    getGenerationState,
    generateContract,
    createManualContract,
    getCurrentContract,
    getContractVersions,
    updateContract,
    approveContract,
    deleteContract,
    regenerateContract
};
