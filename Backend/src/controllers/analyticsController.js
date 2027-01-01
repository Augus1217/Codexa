const mongoose = require("mongoose");
const Issue = require("../models/issue");
const Project = require("../models/project");
const TeamMember = require("../models/teamMember");
const AssignmentEvent = require("../models/assignmentEvent");
const EvidenceSubmission = require("../models/evidenceSubmission");
const PresenceService = require("../Socket/Services/PresenceService");
const { handleRouteError } = require("../utils/handleRouteError");

async function getCompletionRate(req, res) {
  try {
    const { teamId } = req.params;

    const results = await Issue.aggregate([
      { $match: { teamId: new mongoose.Types.ObjectId(teamId), assignedTo: { $ne: null }, archivedAt: null } },
      {
        $group: {
          _id: '$assignedTo',
          totalAssigned: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } }
        }
      },
      { $lookup: { from: 'Users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      {
        $project: {
          userId: '$_id',
          name: { $concat: ['$user.firstName', ' ', '$user.lastName'] },
          totalAssigned: 1,
          completed: 1,
          completionRate: { $divide: ['$completed', '$totalAssigned'] },
          _id: 0
        }
      },
      { $sort: { completionRate: -1, totalAssigned: -1 } }
    ]);

    res.json({ results });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getAssignmentSplit(req, res) {
  try {
    const { teamId } = req.params;

    const rawResults = await Issue.aggregate([
      { $match: { teamId: new mongoose.Types.ObjectId(teamId), assignedTo: { $ne: null }, archivedAt: null } },
      { $group: { _id: { userId: '$assignedTo', source: '$assignmentSource' }, count: { $sum: 1 } } },
      { $lookup: { from: 'Users', localField: '_id.userId', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' }
    ]);

    const memberMap = {};
    rawResults.forEach(item => {
      const userId = String(item._id.userId);
      if (!memberMap[userId]) {
        memberMap[userId] = {
          userId,
          name: `${item.user.firstName || ''} ${item.user.lastName || ''}`.trim(),
          self_claimed: 0,
          leader_assigned: 0,
          unassigned: 0
        };
      }
      const source = item._id.source || 'unassigned';
      if (source === 'self_claimed') memberMap[userId].self_claimed += item.count;
      else if (source === 'leader_assigned') memberMap[userId].leader_assigned += item.count;
      else memberMap[userId].unassigned += item.count;
    });

    const results = Object.values(memberMap);
    res.json({ results });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getIdleMembers(req, res) {
  try {
    const { teamId } = req.params;
    const { days = 7 } = req.query;
    const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);

    const activeMembers = await TeamMember.find({ teamId, status: 'active' }).populate('userId', 'firstName lastName gmail photoUrl lastActiveAt lastSeenAt');

    const recentContributors = await Issue.distinct('assignedTo', {
      teamId,
      updatedAt: { $gte: since }
    });
    const recentContributorIds = new Set(recentContributors.map(String));

    const dbUsersMap = new Map();
    const memberIds = [];
    activeMembers.forEach(m => {
      if (m.userId) {
        const uid = String(m.userId._id);
        dbUsersMap.set(uid, m.userId);
        memberIds.push(uid);
      }
    });
    const presenceMap = PresenceService.getPresenceForUsers(memberIds, dbUsersMap);

    const idleRaw = activeMembers
      .filter(m => {
        if (!m.userId) return false;
        const uid = String(m.userId._id);
        const pres = presenceMap[uid];
        // Live online/idle users or recently active users on platform are NOT idle
        if (pres?.status === 'online' || pres?.status === 'idle') return false;
        if (pres?.lastActiveAt && new Date(pres.lastActiveAt) >= since) return false;
        return !recentContributorIds.has(uid);
      })
      .map(m => ({
        userId: m.userId._id,
        name: `${m.userId.firstName || ''} ${m.userId.lastName || ''}`.trim(),
        email: m.userId.gmail,
        role: m.role,
        presence: presenceMap[String(m.userId._id)] || null
      }));

    const idleMembers = await Promise.all(idleRaw.map(async (member) => {
      const [lastEvent, lastIssue, lastEvidence] = await Promise.all([
        AssignmentEvent.findOne({ teamId, userId: member.userId })
          .sort({ timestamp: -1 })
          .select('timestamp'),
        Issue.findOne({ teamId, assignedTo: member.userId })
          .sort({ updatedAt: -1 })
          .select('updatedAt'),
        EvidenceSubmission.findOne({ submittedBy: member.userId })
          .sort({ createdAt: -1 })
          .select('createdAt')
      ]);

      const dates = [
        lastEvent?.timestamp,
        lastIssue?.updatedAt,
        lastEvidence?.createdAt,
        member.presence?.lastActiveAt,
        member.presence?.lastSeenAt
      ].filter(Boolean);

      const lastActive = dates.length > 0
        ? new Date(Math.max(...dates.map(d => new Date(d).getTime())))
        : null;

      return {
        ...member,
        lastActive
      };
    }));

    res.json({ idleMembers, thresholdDays: Number(days), liveSummary: PresenceService.summarizePresence(presenceMap) });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getProjectBreakdown(req, res) {
  try {
    const { teamId } = req.params;

    const [byStatus, byPriority] = await Promise.all([
      Project.aggregate([
        { $match: { teamId: new mongoose.Types.ObjectId(teamId), archivedAt: null } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Project.aggregate([
        { $match: { teamId: new mongoose.Types.ObjectId(teamId), archivedAt: null } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ])
    ]);

    res.json({ byStatus, byPriority });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getContributionTrend(req, res) {
  try {
    const { teamId } = req.params;
    const { days = 7 } = req.query;
    const limit = Number(days);
    
    // Calculate the start date
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - limit);
    
    // Find AssignmentEvents for this team since startDate
    const events = await AssignmentEvent.aggregate([
      { 
        $match: { 
          teamId: new mongoose.Types.ObjectId(teamId),
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } }
          },
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Also include EvidenceSubmissions
    const evidence = await EvidenceSubmission.aggregate([
      { 
        $lookup: {
            from: "issues",
            localField: "issueId",
            foreignField: "_id",
            as: "issue"
        }
      },
      { $unwind: "$issue" },
      { 
        $match: { 
          "issue.teamId": new mongoose.Types.ObjectId(teamId),
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }
          },
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Merge them and simulate totalSeconds (e.g., 2 hours per event/submission)
    const dayMap = {};
    events.forEach(e => {
        dayMap[e._id.day] = (dayMap[e._id.day] || 0) + (e.count * 7200); // 2 hours in seconds
    });
    
    evidence.forEach(e => {
        dayMap[e._id.day] = (dayMap[e._id.day] || 0) + (e.count * 10800); // 3 hours in seconds
    });
    
    const results = Object.keys(dayMap).map(day => ({
        day,
        totalSeconds: dayMap[day]
    }));
    
    res.json({ results });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getVerificationActivity(req, res) {
  try {
    const { teamId } = req.params;
    const limit = Number(req.query.limit) || 20;

    const results = await require("../models/verificationResult").aggregate([
      {
        $lookup: {
          from: "issues",
          localField: "issueId",
          foreignField: "_id",
          as: "issue"
        }
      },
      { $unwind: "$issue" },
      { $match: { "issue.teamId": new mongoose.Types.ObjectId(teamId) } },
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          verificationRunId: 1,
          status: 1,
          verdict: 1,
          confidence: 1,
          summary: 1,
          humanReviewRequired: 1,
          pipelineDurationMs: 1,
          createdAt: 1,
          "issue._id": 1,
          "issue.title": 1,
          "qualityMetrics.claimant_skeptic_agreement_rate": 1,
          "qualityMetrics.agent_failure_count": 1,
          humanReviewDecision: 1,
          finalStatus: 1
        }
      }
    ]);

    res.json({ results });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

module.exports = {
  getCompletionRate,
  getAssignmentSplit,
  getIdleMembers,
  getProjectBreakdown,
  getContributionTrend,
  getVerificationActivity
};
