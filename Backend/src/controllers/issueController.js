const mongoose = require("mongoose");
const Issue = require("../models/issue");
const Project = require("../models/project");
const TeamMember = require("../models/teamMember");
const Team = require("../models/team");
const Conversation = require("../models/conversation");
const Message = require("../models/message");
const AssignmentEvent = require("../models/assignmentEvent");
const LedgerTransaction = require("../models/ledgerTransaction");
const DeveloperCapacity = require("../models/developerCapacity");
const Goals = require("../models/goals");
const { broadcastToTeam } = require("../Socket/Services/teamBroadcast");
const { handleRouteError } = require("../utils/handleRouteError");
const { mapIssueStatusToGoalStatus, mapIssuePriorityToGoalPriority } = require("../utils/statusMapping");
const { logIssueActivity } = require("../services/verificationLifecycleService");

async function createLinkedGoal(issue, userId, session) {
  const name = issue.title.trim().length < 3 ? issue.title.padEnd(3, ' ') : issue.title.trim();
  const description = (issue.description && issue.description.trim().length >= 3)
    ? issue.description.trim()
    : (name.length >= 3 ? name : "TeamOS Issue Goal");

  const [goal] = await Goals.create([{
    name,
    description,
    owner: userId,
    status: mapIssueStatusToGoalStatus(issue.status),
    priority: mapIssuePriorityToGoalPriority(issue.priority),
    category: "TeamOS Issue",
    tags: ["TeamOS", "Issue"],
    sourceIssueId: issue._id,
    sourceTeamId: issue.teamId,
    lastUpdated: Date.now()
  }], { session });

  await Issue.updateOne({ _id: issue._id }, { linkedGoalId: goal._id }, { session });
  issue.linkedGoalId = goal._id;
  return goal;
}

async function createIssue(req, res) {
  try {
    const { teamId, projectId } = req.params;
    const { type, title, description, priority, deadline } = req.body;

    const project = await Project.findOne({ _id: projectId, teamId, archivedAt: null });
    if (!project) return res.status(404).json({ error: 'Project not found or archived' });

    const hasGitHubLink = !!project.githubRepo;
    if (!hasGitHubLink) {
      return res.status(403).json({ error: 'Cannot create issues, features, or problems without linking the project with GitHub.' });
    }

    const issue = await Issue.create({
      teamId,
      projectId,
      type,
      title,
      description,
      priority: priority || 'medium',
      createdBy: req.user._id,
      deadline: deadline || null
    });

    const team = await Team.findById(teamId);
    const leaderId = team ? team.ownerId : req.user._id;

    const members = await TeamMember.find({ teamId, status: "active" });
    const memberIds = members.map(m => m.userId);

    const convo = await Conversation.create({
      type: "team_issue",
      teamId,
      projectId,
      issueId: issue._id,
      name: issue.title,
      createdBy: req.user._id,
      members: memberIds,
      admins: [leaderId],
      unreadCounts: memberIds.map(id => ({ user: id, count: 0 }))
    });

    issue.conversationId = convo._id;
    await issue.save();

    // Broadcast WebSocket event
    await broadcastToTeam(teamId, {
      type: "team:issue:created",
      teamId,
      projectId,
      issue
    });

    // Enqueue Verification Contract generation
    const EventOutbox = require("../models/eventOutbox");
    await EventOutbox.create({
      type: 'VERIFICATION_CONTRACT_GENERATE',
      payload: { issueId: issue._id }
    });

    res.status(201).json({ issue });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function listIssues(req, res) {
  try {
    const { projectId, teamId } = req.params;
    const { type, status, priority } = req.query;

    const filter = { teamId, archivedAt: null };
    if (projectId) filter.projectId = projectId;
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const issuesData = await Issue.find(filter)
      .sort({ createdAt: -1 })
      .populate('assignedTo', 'firstName lastName photoUrl email')
      .lean();

    const VerificationContract = require('../models/verificationContract');
    const issueIds = issuesData.map(i => i._id);
    const contracts = await VerificationContract.find({ issueId: { $in: issueIds } }).sort({ version: -1 }).lean();
    
    const contractsMap = {};
    for (const c of contracts) {
      if (!contractsMap[c.issueId]) {
        contractsMap[c.issueId] = c;
      }
    }
    
    const issues = issuesData.map(issue => {
      const contract = contractsMap[issue._id];
      issue.hasActiveContract = Boolean(contract && (contract.status === 'ACTIVE' || contract.status === 'APPROVED' || contract.status === 'DRAFT'));
      return issue;
    });

    res.json({ issues });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function getIssueDetails(req, res) {
  try {
    const { issueId, teamId } = req.params;
    const issue = await Issue.findOne({ _id: issueId, teamId, archivedAt: null }).populate('assignedTo', 'firstName lastName photoUrl email');
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    const VerificationContract = require('../models/verificationContract');
    const contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
    const hasActiveContract = Boolean(contract && (contract.status === 'ACTIVE' || contract.status === 'APPROVED' || contract.status === 'DRAFT'));
    
    res.json({ issue, hasActiveContract });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function updateIssue(req, res) {
  try {
    const { issueId, teamId } = req.params;
    const allowedFields = ['title', 'description', 'status', 'priority', 'links', 'deadline'];
    const restrictedFields = ['status', 'priority', 'deadline'];
    
    const issueToUpdate = await Issue.findOne({ _id: issueId, teamId, archivedAt: null });
    if (!issueToUpdate) return res.status(404).json({ error: 'Issue not found' });
    const project = await Project.findById(issueToUpdate.projectId);
    const isProjectCreator = project && project.createdBy.toString() === req.user._id.toString();
    const isLeaderOrAdmin = req.membership.role === 'leader' || req.membership.role === 'admin' || isProjectCreator;

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (restrictedFields.includes(field) && !isLeaderOrAdmin) {
          return res.status(403).json({ error: `Only leaders, admins, and project creators can change the ${field} of an issue.` });
        }
        updates[field] = req.body[field];
      }
    }

    const issue = await Issue.findOneAndUpdate(
      { _id: issueId, teamId, archivedAt: null },
      updates,
      { returnDocument: 'after', runValidators: true }
    ).populate('assignedTo', 'firstName lastName photoUrl email');
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    if (updates.status && issue.linkedGoalId) {
      const goalUpdates = {
        status: mapIssueStatusToGoalStatus(updates.status),
        lastUpdated: Date.now()
      };
      if (updates.status === 'done') {
        goalUpdates.progress = 100;
      }
      await Goals.updateOne({ _id: issue.linkedGoalId }, goalUpdates);
    }

    if (updates.status && updates.status !== issueToUpdate.status) {
      await logIssueActivity(issue._id, 'STATUS_CHANGE', { fromStatus: issueToUpdate.status, toStatus: updates.status }, 'Status updated manually.', req.user._id);
    }
    if (updates.priority && updates.priority !== issueToUpdate.priority) {
      await logIssueActivity(issue._id, 'PRIORITY_CHANGED', { fromPriority: issueToUpdate.priority, toPriority: updates.priority }, `Priority updated to ${updates.priority}`, req.user._id);
    }
    if (updates.deadline !== undefined && String(updates.deadline) !== String(issueToUpdate.deadline)) {
      await logIssueActivity(issue._id, 'DEADLINE_CHANGED', {}, 'Deadline updated.', req.user._id);
    }

    res.json({ issue });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function archiveIssue(req, res) {
  try {
    const { issueId, teamId } = req.params;
    const issue = await Issue.findOneAndUpdate(
      { _id: issueId, teamId, archivedAt: null },
      { archivedAt: new Date() },
      { returnDocument: 'after' }
    );
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    if (issue.linkedGoalId) {
      await Goals.updateOne(
        { _id: issue.linkedGoalId },
        { status: 'Removed', isArchived: true, lastUpdated: Date.now() }
      );
    }

    res.json({ success: true });

    // Broadcast WebSocket event
    await broadcastToTeam(teamId, {
      type: "team:issue:archived",
      teamId,
      issueId
    });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function claimIssue(req, res) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { teamId, issueId } = req.params;

    const VerificationContract = require('../models/verificationContract');
    const contract = await VerificationContract.findOne({ issueId }).sort({ version: -1 });
    if (!contract || (contract.status !== 'ACTIVE' && contract.status !== 'APPROVED' && contract.status !== 'DRAFT')) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ error: 'Cannot claim an issue until its Verification Contract is issued' });
    }

    const issue = await Issue.findOneAndUpdate(
      { _id: issueId, teamId, archivedAt: null, assignedTo: null },
      {
        assignedTo: req.user._id,
        assignmentSource: 'self_claimed',
        assignedAt: new Date(),
        status: 'in_progress'
      },
      { returnDocument: 'after', session }
    ).populate('assignedTo', 'firstName lastName photoUrl email');

    if (!issue) {
      // Either the issue doesn't exist, or it's already assigned — check which, for a clear error
      const exists = await Issue.exists({ _id: issueId, teamId, archivedAt: null });
      await session.abortTransaction();
      if (!exists) return res.status(404).json({ error: 'Issue not found' });
      return res.status(409).json({ error: 'Issue is already assigned' });
    }

    await createLinkedGoal(issue, req.user._id, session);

    // Ledger Transaction & Developer Capacity: CLAIM / ASSIGN
    let devCapacity = await DeveloperCapacity.findOne({ developerId: req.user._id }).session(session);
    if (!devCapacity) {
      devCapacity = new DeveloperCapacity({ developerId: req.user._id, teamId });
    }
    const allocatedHours = issue.allocatedTime || 0;
    devCapacity.committedHours += allocatedHours;
    devCapacity.activeIssueCount += 1;
    await devCapacity.save({ session });

    await LedgerTransaction.create([{
      developerId: req.user._id,
      issueId: issue._id,
      type: 'ASSIGN',
      hours: allocatedHours,
      resultingBalance: devCapacity.committedHours,
      createdBy: req.user._id
    }], { session });

    // Log the assignment event
    await AssignmentEvent.create([{
      teamId,
      issueId,
      userId: req.user._id,
      action: 'claimed',
      actorId: req.user._id
    }], { session });

    await logIssueActivity(issueId, 'ASSIGNED', {}, 'Issue self-claimed', req.user._id);
    await logIssueActivity(issueId, 'STATUS_CHANGE', { fromStatus: 'open', toStatus: 'in_progress' }, 'Status updated to in_progress upon claim.', req.user._id);

    await session.commitTransaction();
    res.json({ issue });
  } catch (err) {
    await session.abortTransaction();
    return handleRouteError(err, res);
  } finally {
    session.endSession();
  }
}

async function assignIssue(req, res) {
  const { teamId, issueId } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'Target user ID is required' });
  }

  const targetMembership = await TeamMember.findOne({
    teamId, userId, status: 'active'
  });

  if (!targetMembership) {
    return res.status(400).json({ error: 'Target user is not an active member of this team' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const existingIssue = await Issue.findOne({ _id: issueId, teamId, archivedAt: null }).session(session);
    if (!existingIssue) {
      await session.abortTransaction();
      return res.status(404).json({ error: 'Issue not found' });
    }

    if (existingIssue.assignedTo) {
      await session.abortTransaction();
      return res.status(400).json({ error: 'Issue is already assigned. Use reassign endpoint.' });
    }

    const issue = await Issue.findOneAndUpdate(
      { _id: issueId, teamId, archivedAt: null },
      {
        assignedTo: userId,
        assignmentSource: 'leader_assigned',
        assignedAt: new Date(),
        ledgerStatus: 'ASSIGNED',
        status: 'in_progress'
      },
      { returnDocument: 'after', session }
    ).populate('assignedTo', 'firstName lastName photoUrl email');

    // We do not have createLinkedGoal in scope here? 
    // Yes it is defined earlier in issueController.
    await createLinkedGoal(issue, userId, session);

    // Ledger Transaction: ASSIGN
    let devCapacity = await DeveloperCapacity.findOne({ developerId: userId }).session(session);
    if (!devCapacity) {
      devCapacity = new DeveloperCapacity({ developerId: userId, teamId });
    }
    const allocatedHours = issue.allocatedTime || 0;
    devCapacity.committedHours += allocatedHours;
    devCapacity.activeIssueCount += 1;
    await devCapacity.save({ session });

    await LedgerTransaction.create([{
      developerId: userId,
      issueId: issue._id,
      type: 'ASSIGN',
      hours: allocatedHours,
      resultingBalance: devCapacity.committedHours,
      createdBy: req.user._id
    }], { session });

    // Log the assignment event
    await AssignmentEvent.create([{
      teamId,
      issueId,
      userId,
      action: 'assigned',
      actorId: req.user._id
    }], { session });

    await logIssueActivity(issueId, 'ASSIGNED', {}, `Issue assigned to user`, req.user._id);
    await logIssueActivity(issueId, 'STATUS_CHANGE', { fromStatus: existingIssue.status, toStatus: 'in_progress' }, 'Status updated to in_progress upon assignment.', req.user._id);

    await session.commitTransaction();

    res.json({ issue });
  } catch (err) {
    await session.abortTransaction();
    console.error("Assign issue error:", err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    session.endSession();
  }
}

async function reassignIssue(req, res) {
  const { teamId, issueId } = req.params;
  const { newUserId, reason } = req.body;

  if (!newUserId || !reason) {
    return res.status(400).json({ error: 'Target user ID and reason are required' });
  }

  const targetMembership = await TeamMember.findOne({
    teamId, userId: newUserId, status: 'active'
  });

  if (!targetMembership) {
    return res.status(400).json({ error: 'Target user is not an active member of this team' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const existingIssue = await Issue.findOne({ _id: issueId, teamId, archivedAt: null }).session(session);
    if (!existingIssue) {
      await session.abortTransaction();
      return res.status(404).json({ error: 'Issue not found' });
    }

    if (!existingIssue.assignedTo) {
      await session.abortTransaction();
      return res.status(400).json({ error: 'Issue is not currently assigned. Use assign endpoint.' });
    }

    const oldUserId = existingIssue.assignedTo;
    const allocatedHours = existingIssue.allocatedTime || 0;
    const reassignmentGroupId = new mongoose.Types.ObjectId().toString();

    // Deduct from old developer
    let oldDevCapacity = await DeveloperCapacity.findOne({ developerId: oldUserId }).session(session);
    if (oldDevCapacity) {
      oldDevCapacity.committedHours = Math.max(0, oldDevCapacity.committedHours - allocatedHours);
      oldDevCapacity.activeIssueCount = Math.max(0, oldDevCapacity.activeIssueCount - 1);
      await oldDevCapacity.save({ session });

      await LedgerTransaction.create([{
        developerId: oldUserId,
        issueId: existingIssue._id,
        type: 'REASSIGN',
        hours: -allocatedHours,
        resultingBalance: oldDevCapacity.committedHours,
        reason: reason,
        reassignmentGroupId,
        createdBy: req.user._id
      }], { session });
    }

    // Add to new developer
    let newDevCapacity = await DeveloperCapacity.findOne({ developerId: newUserId }).session(session);
    if (!newDevCapacity) {
      newDevCapacity = new DeveloperCapacity({ developerId: newUserId, teamId });
    }
    newDevCapacity.committedHours += allocatedHours;
    newDevCapacity.activeIssueCount += 1;
    await newDevCapacity.save({ session });

    await LedgerTransaction.create([{
      developerId: newUserId,
      issueId: existingIssue._id,
      type: 'REASSIGN',
      hours: allocatedHours,
      resultingBalance: newDevCapacity.committedHours,
      reason: reason,
      reassignmentGroupId,
      createdBy: req.user._id
    }], { session });

    if (existingIssue.linkedGoalId) {
      const Goals = mongoose.model('Goals');
      await Goals.updateOne(
        { _id: existingIssue.linkedGoalId },
        { status: 'Reassigned', isArchived: true, lastUpdated: Date.now() },
        { session }
      );
    }

    const issue = await Issue.findOneAndUpdate(
      { _id: issueId, teamId, archivedAt: null },
      {
        assignedTo: newUserId,
        assignmentSource: 'leader_assigned',
        assignedAt: new Date(),
        ledgerStatus: 'ASSIGNED',
        status: 'in_progress'
      },
      { returnDocument: 'after', session }
    ).populate('assignedTo', 'firstName lastName photoUrl email');

    await createLinkedGoal(issue, newUserId, session);

    // Logging
    await AssignmentEvent.create([{
      teamId,
      issueId,
      userId: newUserId,
      action: 'reassigned',
      actorId: req.user._id
    }], { session });

    await logIssueActivity(issueId, 'ASSIGNED', { reason }, `Issue reassigned to user`, req.user._id);

    await session.commitTransaction();

    res.json({ issue });
  } catch (err) {
    await session.abortTransaction();
    console.error("Reassign issue error:", err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    session.endSession();
  }
}

async function unclaimIssue(req, res) {
  try {
    const { teamId, issueId } = req.params;

    const issue = await Issue.findOneAndUpdate(
      { _id: issueId, teamId, archivedAt: null, assignedTo: req.user._id },
      {
        assignedTo: null,
        assignmentSource: 'unassigned',
        assignedAt: null,
        ledgerStatus: 'UNASSIGNED',
        status: 'open'
      },
      { returnDocument: 'after' }
    ).populate('assignedTo', 'firstName lastName photoUrl email');

    if (!issue) {
      return res.status(403).json({ error: 'You can only unclaim issues currently assigned to you' });
    }

    if (issue.linkedGoalId) {
      await Goals.updateOne({ _id: issue.linkedGoalId }, { status: 'Removed', isArchived: true, lastUpdated: Date.now() });
      await Issue.updateOne({ _id: issue._id }, { linkedGoalId: null });
      issue.linkedGoalId = null;
    }

    // Release capacity & create ledger transaction
    const allocatedHours = issue.allocatedTime || 0;
    let devCapacity = await DeveloperCapacity.findOne({ developerId: req.user._id });
    if (devCapacity) {
      devCapacity.committedHours = Math.max(0, devCapacity.committedHours - allocatedHours);
      devCapacity.activeIssueCount = Math.max(0, devCapacity.activeIssueCount - 1);
      await devCapacity.save();

      await LedgerTransaction.create({
        developerId: req.user._id,
        issueId: issue._id,
        type: 'REASSIGN',
        hours: -allocatedHours,
        resultingBalance: devCapacity.committedHours,
        reason: 'Issue unclaimed by developer',
        createdBy: req.user._id
      });
    }

    // Log the assignment event (for unclaim, userId is the user who was assigned)
    await AssignmentEvent.create({
      teamId,
      issueId,
      userId: req.user._id,
      action: 'unclaimed',
      actorId: req.user._id
    });

    await logIssueActivity(issueId, 'UNASSIGNED', {}, 'Issue unclaimed', req.user._id);
    await logIssueActivity(issueId, 'STATUS_CHANGE', { fromStatus: 'in_progress', toStatus: 'open' }, 'Status updated to open upon unclaim.', req.user._id);

    res.json({ issue });
  } catch (err) {
    return handleRouteError(err, res);
  }
}

async function deleteIssue(req, res) {
  try {
    const { issueId, teamId } = req.params;
    const issue = await Issue.findOneAndDelete({ _id: issueId, teamId });
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    if (issue.linkedGoalId) {
      await Goals.updateOne(
        { _id: issue.linkedGoalId },
        { status: 'Removed', isArchived: true, lastUpdated: Date.now() }
      );
    }

    // Clean up conversation and messages
    const convo = await Conversation.findOne({ issueId });
    if (convo) {
      await Message.deleteMany({ conversation_id: convo._id });
      await Conversation.deleteOne({ _id: convo._id });
    }

    // Broadcast WebSocket event
    await broadcastToTeam(teamId, {
      type: "team:issue:deleted",
      teamId,
      issueId
    });

    res.json({ success: true });
  } catch (err) {
    return handleRouteError(err, res);
  }
}



async function getIssueLedger(req, res) {
    try {
        const { issueId } = req.params;
        const LedgerTransaction = require('../models/ledgerTransaction');
        const transactions = await LedgerTransaction.find({ issueId }).sort({ createdAt: -1 });
        res.json({ success: true, history: transactions });
    } catch (err) {
        console.error("Get issue ledger error:", err);
        res.status(500).json({ error: "Internal server error" });
    }
}

module.exports = {
  getIssueLedger,
  reassignIssue,
  createIssue,
  listIssues,
  getIssueDetails,
  updateIssue,
  archiveIssue,
  deleteIssue,
  claimIssue,
  assignIssue,
  unclaimIssue
};
