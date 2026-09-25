const Issue = require('../models/issue');
const mongoose = require('mongoose');
const DeveloperCapacity = require('../models/developerCapacity');
const LedgerTransaction = require('../models/ledgerTransaction');
const TeamMember = require('../models/teamMember');

// GET /api/developers/:id/capacity
exports.getDeveloperCapacity = async (req, res) => {
    try {
        const developerId = req.params.id;
        let capacity = await DeveloperCapacity.findOne({ developerId });

        if (!capacity) {
            capacity = await DeveloperCapacity.create({ developerId });
        }

        const transactions = await LedgerTransaction.find({ developerId })
            .populate('issueId', 'title status')
            .sort({ createdAt: -1 })
            .limit(50); // Get recent history

        res.json({ success: true, capacity, history: transactions });
    } catch (error) {
        console.error("Get developer capacity error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// GET /api/teams/:id/capacity-heatmap
exports.getTeamCapacityHeatmap = async (req, res) => {
    try {
        const teamId = req.params.id || req.params.teamId;
        
        // Find all members of the team
        const members = await TeamMember.find({ teamId, status: 'active' })
            .populate('userId', 'firstName lastName photoUrl email');

        const developerIds = members.map(m => m.userId?._id).filter(id => id);

        // Find or create capacity docs for these developers
        
        const issueStats = await Issue.aggregate([
            { $match: { teamId: new mongoose.Types.ObjectId(teamId), archivedAt: null } },
            { $group: {
                _id: "$assignedTo",
                totalAssigned: { $sum: 1 },
                verified: { $sum: { $cond: [{ $eq: ["$ledgerStatus", "VERIFIED"] }, 1, 0] } },
                rejected: { $sum: { $cond: [{ $eq: ["$ledgerStatus", "REJECTED"] }, 1, 0] } },
                pendingReview: { $sum: { $cond: [{ $eq: ["$ledgerStatus", "PENDING_VERIFICATION"] }, 1, 0] } },
                needsHumanReview: { $sum: { $cond: [{ $eq: ["$ledgerStatus", "HUMAN_REVIEW"] }, 1, 0] } }
            }}
        ]);
        const statsMap = {};
        issueStats.forEach(stat => {
            if (stat._id) statsMap[stat._id.toString()] = stat;
        });

        const capacities = await DeveloperCapacity.find({ developerId: { $in: developerIds } });
        const capacityMap = {};
        capacities.forEach(c => { capacityMap[c.developerId.toString()] = c; });

        const heatmapData = members.filter(m => m.userId).map(m => {
            const devId = m.userId._id.toString();
            return {
                developer: m.userId,
                role: m.role,
                stats: statsMap[devId] || { totalAssigned: 0, verified: 0, rejected: 0, pendingReview: 0, needsHumanReview: 0 },
                capacity: capacityMap[devId] || {
                    committedHours: 0,
                    verifiedHoursTotal: 0,
                    capacityCeiling: 40,
                    activeIssueCount: 0,
                    lastActivityAt: null
                }
            };
        });

        // Sort by committedHours descending to show overloaded devs first
        heatmapData.sort((a, b) => b.capacity.committedHours - a.capacity.committedHours);

        res.json({ success: true, heatmapData });
    } catch (error) {
        console.error("Get team capacity heatmap error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
