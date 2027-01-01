const Issue = require('../models/issue');
const mongoose = require('mongoose');
const DeveloperCapacity = require('../models/developerCapacity');
const LedgerTransaction = require('../models/ledgerTransaction');
const TeamMember = require('../models/teamMember');
const PresenceService = require('../Socket/Services/PresenceService');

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
        
        // Find all active members of the team (deduplicated strictly by unique userId)
        const rawMembers = await TeamMember.find({ teamId, status: 'active' })
            .populate('userId', 'firstName lastName photoUrl email gmail lastActiveAt lastSeenAt');

        const uniqueMembersMap = new Map();
        rawMembers.forEach(m => {
            if (!m.userId) return;
            const uid = m.userId._id.toString();
            if (!uniqueMembersMap.has(uid)) uniqueMembersMap.set(uid, m);
        });
        const members = Array.from(uniqueMembersMap.values());
        const developerIds = Array.from(uniqueMembersMap.keys());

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
        const extraActivityMap = new Map();
        const dbUsersMap = new Map();

        capacities.forEach(c => {
            const devId = c.developerId.toString();
            capacityMap[devId] = c;
            if (c.lastActivityAt) extraActivityMap.set(devId, c.lastActivityAt);
        });

        members.forEach(m => {
            if (m.userId) dbUsersMap.set(m.userId._id.toString(), m.userId);
        });

        const presenceMap = PresenceService.getPresenceForUsers(developerIds, dbUsersMap, extraActivityMap);
        const liveSummary = PresenceService.summarizePresence(presenceMap);

        const heatmapData = members.filter(m => m.userId).map(m => {
            const devId = m.userId._id.toString();
            const cap = capacityMap[devId] || {
                committedHours: 0,
                verifiedHoursTotal: 0,
                capacityCeiling: 40,
                activeIssueCount: 0,
                lastActivityAt: null
            };
            const presence = presenceMap[devId] || {
                status: 'offline',
                isOnline: false,
                lastActiveAt: cap.lastActivityAt || null,
                lastSeenAt: cap.lastActivityAt || null
            };
            return {
                developer: m.userId,
                role: m.role,
                stats: statsMap[devId] || { totalAssigned: 0, verified: 0, rejected: 0, pendingReview: 0, needsHumanReview: 0 },
                capacity: {
                    ...(cap.toObject ? cap.toObject() : cap),
                    lastActivityAt: presence.lastActiveAt || cap.lastActivityAt || null
                },
                presence
            };
        });

        // Sort: active online devs first, then idle, then by committedHours descending
        const rank = { online: 0, idle: 1, offline: 2 };
        heatmapData.sort((a, b) => {
            const ra = rank[a.presence?.status] ?? 2;
            const rb = rank[b.presence?.status] ?? 2;
            if (ra !== rb) return ra - rb;
            return b.capacity.committedHours - a.capacity.committedHours;
        });

        res.json({ success: true, heatmapData, liveSummary });
    } catch (error) {
        console.error("Get team capacity heatmap error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
