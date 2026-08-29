const ProjectCommunication = require("../models/projectCommunication");
const PollResponse = require("../models/pollResponse");
const TeamMember = require("../models/teamMember");
const Project = require("../models/project");
const User = require("../models/user");
const { dispatchEvent } = require("../services/notificationDispatcher");

// Helper to verify if user is owner/admin
const isProjectLeaderOrAdmin = async (projectId, userId) => {
    const project = await Project.findById(projectId);
    if (!project) return false;
    const member = await TeamMember.findOne({ teamId: project.teamId, userId });
    return member && (member.role === 'leader' || member.role === 'admin');
};

exports.getCommunications = async (req, res) => {
    try {
        const { projectId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const userId = req.user.id;

        const isAdmin = await isProjectLeaderOrAdmin(projectId, userId);

        const communications = await ProjectCommunication.find({ projectId, status: { $ne: 'ARCHIVED' } })
            .sort({ pinned: -1, publishedAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("authorId", "firstName lastName photoUrl")
            .lean();

        // Fetch and append poll data
        for (let comm of communications) {
            if (comm.type === 'POLL' && comm.poll) {
                const responsesQuery = PollResponse.find({ communicationId: comm._id });
                if (isAdmin) {
                    responsesQuery.populate("userId", "firstName lastName photoUrl");
                }
                const responses = await responsesQuery.lean();

                const voteCounts = {};
                const userVotedOptionIds = [];
                const voters = {}; // { [optionId]: [{ _id, name, avatarUrl }] }

                responses.forEach(r => {
                    r.selectedOptions.forEach(opt => {
                        const oid = opt.toString();
                        voteCounts[oid] = (voteCounts[oid] || 0) + 1;
                        
                        if (isAdmin && r.userId) {
                            if (!voters[oid]) voters[oid] = [];
                            voters[oid].push(r.userId);
                        }

                        // Check if current user voted for this option
                        const rUserIdStr = typeof r.userId === 'object' && r.userId._id ? r.userId._id.toString() : r.userId.toString();
                        if (rUserIdStr === userId.toString()) {
                            userVotedOptionIds.push(oid);
                        }
                    });
                });

                comm.pollData = {
                    totalVotes: responses.length,
                    voteCounts,
                    userVotedOptionIds,
                    voters: isAdmin ? voters : undefined
                };
            }
        }

        const total = await ProjectCommunication.countDocuments({ projectId, status: { $ne: 'ARCHIVED' } });

        res.status(200).json({
            success: true,
            communications,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.error("[getCommunications]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.createCommunication = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { type, title, content, attachments, poll } = req.body;
        const userId = req.user.id;

        if (!(await isProjectLeaderOrAdmin(projectId, userId))) {
            return res.status(403).json({ success: false, message: "Forbidden. Only project admins can post announcements." });
        }

        const comm = new ProjectCommunication({
            projectId,
            authorId: userId,
            type,
            title,
            content,
            attachments,
            poll
        });

        await comm.save();

        // Dispatch notification
        await dispatchEvent("PROJECT_ANNOUNCEMENT_PUBLISHED", {
            announcementId: comm._id,
            projectId,
            authorId: userId,
            title,
            content,
            isPoll: type === 'POLL'
        });

        res.status(201).json({ success: true, communication: comm });
    } catch (err) {
        console.error("[createCommunication]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.votePoll = async (req, res) => {
    try {
        const { projectId, id } = req.params;
        const { optionIds } = req.body; // array of ObjectIds
        const userId = req.user.id;

        const comm = await ProjectCommunication.findOne({ _id: id, projectId, type: 'POLL' });
        if (!comm) return res.status(404).json({ success: false, message: "Poll not found" });
        if (comm.poll.isClosed || (comm.poll.closesAt && new Date() > comm.poll.closesAt)) {
            return res.status(400).json({ success: false, message: "Poll is closed" });
        }

        if (!comm.poll.multipleChoice && optionIds.length > 1) {
            return res.status(400).json({ success: false, message: "Multiple choice is not allowed for this poll" });
        }

        // Try to insert response
        try {
            await PollResponse.create({
                communicationId: id,
                userId,
                selectedOptions: optionIds
            });
            res.status(200).json({ success: true, message: "Vote recorded" });
        } catch (dbErr) {
            if (dbErr.code === 11000) {
                return res.status(400).json({ success: false, message: "You have already voted on this poll." });
            }
            throw dbErr;
        }

    } catch (err) {
        console.error("[votePoll]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getPollResults = async (req, res) => {
    try {
        const { id } = req.params;
        const responses = await PollResponse.find({ communicationId: id });
        
        // Count votes per option
        const voteCounts = {};
        responses.forEach(res => {
            res.selectedOptions.forEach(opt => {
                const oid = opt.toString();
                voteCounts[oid] = (voteCounts[oid] || 0) + 1;
            });
        });

        res.status(200).json({
            success: true,
            totalVotes: responses.length,
            voteCounts
        });
    } catch (err) {
        console.error("[getPollResults]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.updateCommunication = async (req, res) => {
    try {
        const { projectId, id } = req.params;
        const { title, content, type, poll } = req.body;
        const userId = req.user.id;

        if (!(await isProjectLeaderOrAdmin(projectId, userId))) {
            return res.status(403).json({ success: false, message: "Forbidden. Only project admins can edit announcements." });
        }

        const comm = await ProjectCommunication.findOne({ _id: id, projectId });
        if (!comm) return res.status(404).json({ success: false, message: "Communication not found" });

        if (title) comm.title = title;
        if (content) comm.content = content;
        if (type) comm.type = type;
        if (poll) {
            comm.poll = poll;
        } else if (type === 'ANNOUNCEMENT' && comm.type === 'POLL') {
            comm.poll = undefined;
        }

        await comm.save();

        res.status(200).json({ success: true, communication: comm });
    } catch (err) {
        console.error("[updateCommunication]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.deleteCommunication = async (req, res) => {
    try {
        const { projectId, id } = req.params;
        const userId = req.user.id;

        if (!(await isProjectLeaderOrAdmin(projectId, userId))) {
            return res.status(403).json({ success: false, message: "Forbidden. Only project admins can delete announcements." });
        }

        const comm = await ProjectCommunication.findOneAndDelete({ _id: id, projectId });
        if (!comm) return res.status(404).json({ success: false, message: "Communication not found" });

        // Optionally delete associated poll responses
        await PollResponse.deleteMany({ communicationId: id });

        res.status(200).json({ success: true, message: "Communication deleted successfully" });
    } catch (err) {
        console.error("[deleteCommunication]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
