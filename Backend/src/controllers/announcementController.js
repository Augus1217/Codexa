const Announcement = require("../models/announcement");
const TeamMember = require("../models/teamMember");
const Project = require("../models/project");
const PollResponse = require("../models/pollResponse");
const { broadcastToTeam } = require("../Socket/Services/teamBroadcast");

// Fetch announcements (with optional scope filter)
exports.getAnnouncements = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { scope, projectId, page = 1, limit = 50 } = req.query;
    const userId = req.user._id;

    // Build the query
    const query = { teamId, status: { $ne: 'ARCHIVED' } };

    // Apply filtering based on what the user wants to see
    if (scope === 'TEAM') {
      query.scope = 'TEAM';
    } else if (scope === 'PROJECT' && projectId) {
      query.scope = 'PROJECT';
      query.projectId = projectId;
      // Also verify project access (e.g. member is in project)
      // Assuming members can see all projects in the team for now, 
      // but you can add explicit check if projects have strict privacy.
    } else if (projectId) { // Just project filter without scope explicit
        query.projectId = projectId;
        query.scope = 'PROJECT';
    }
    // If scope === 'ALL' or empty, it returns everything (Team + Projects) accessible to the user

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const announcements = await Announcement.find(query)
      .populate("authorId", "firstName lastName photoUrl email")
      .populate("projectId", "title")
      .sort({ pinned: -1, publishedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Announcement.countDocuments(query);

    // Get poll responses for the user
    const pollIds = announcements
      .filter(a => a.type === 'POLL')
      .map(a => a._id);

    let pollResponses = [];
    if (pollIds.length > 0) {
      pollResponses = await PollResponse.find({
        announcementId: { $in: pollIds },
        userId
      });
    }

    // Attach poll response data
    const announcementsWithPollData = await Promise.all(announcements.map(async (a) => {
      const commObj = a.toObject();
      if (a.type === 'POLL' && a.poll) {
        const totalVotes = await PollResponse.countDocuments({ announcementId: a._id });
        const userResponse = pollResponses.find(r => r.announcementId.toString() === a._id.toString());
        
        // Aggregate votes per option
        const voteCounts = {};
        for (const opt of a.poll.options) {
            voteCounts[opt._id] = await PollResponse.countDocuments({ 
                announcementId: a._id,
                selectedOptions: opt._id 
            });
        }

        commObj.pollData = {
          totalVotes,
          voteCounts,
          userVotedOptionIds: userResponse ? userResponse.selectedOptions : []
        };
      }
      return commObj;
    }));

    res.status(200).json({
      success: true,
      announcements: announcementsWithPollData,
      total,
      hasMore: total > skip + announcements.length
    });
  } catch (error) {
    console.error("Error fetching announcements:", error);
    res.status(500).json({ message: "Server error fetching announcements." });
  }
};

// Create an announcement
exports.createAnnouncement = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { scope, projectId, type, title, content, attachments, poll } = req.body;
    const userId = req.user._id;

    // Verify user role
    const member = await TeamMember.findOne({ teamId, userId });
    if (!member || (member.role !== 'leader' && member.role !== 'admin')) {
        // Here you might check if they are Project Admin if scope === PROJECT
        // For simplicity, requiring team admin/leader for team workspace communication
        return res.status(403).json({ message: "Not authorized to create announcements." });
    }

    if (scope === 'PROJECT' && !projectId) {
        return res.status(400).json({ message: "projectId is required for project scoped announcements." });
    }

    const ann = new Announcement({
      teamId,
      projectId: scope === 'PROJECT' ? projectId : undefined,
      scope,
      authorId: userId,
      type,
      title,
      content,
      attachments,
      poll: type === 'POLL' ? poll : undefined,
      publishedAt: new Date()
    });

    await ann.save();

    const populatedAnn = await Announcement.findById(ann._id)
      .populate("authorId", "firstName lastName photoUrl")
      .populate("projectId", "title");

    // Push via websocket
    broadcastToTeam(teamId, {
      type: 'team:announcement:created',
      teamId,
      payload: populatedAnn
    });

    res.status(201).json({ success: true, announcement: populatedAnn });
  } catch (error) {
    console.error("Error creating announcement:", error);
    res.status(500).json({ message: "Server error creating announcement." });
  }
};

// Update an announcement
exports.updateAnnouncement = async (req, res) => {
  try {
    const { teamId, id } = req.params;
    const { title, content, attachments } = req.body;
    const userId = req.user._id;

    const ann = await Announcement.findOne({ _id: id, teamId });
    if (!ann) return res.status(404).json({ message: "Announcement not found." });

    const member = await TeamMember.findOne({ teamId, userId });
    if (ann.authorId.toString() !== userId.toString() && member?.role !== 'leader') {
        return res.status(403).json({ message: "Not authorized to edit this announcement." });
    }

    ann.title = title || ann.title;
    ann.content = content || ann.content;
    if (attachments) ann.attachments = attachments;

    await ann.save();

    res.status(200).json({ success: true, announcement: ann });
  } catch (error) {
    res.status(500).json({ message: "Server error updating announcement." });
  }
};

// Delete / Archive
exports.deleteAnnouncement = async (req, res) => {
  try {
    const { teamId, id } = req.params;
    const userId = req.user._id;

    const ann = await Announcement.findOne({ _id: id, teamId });
    if (!ann) return res.status(404).json({ message: "Announcement not found." });

    const member = await TeamMember.findOne({ teamId, userId });
    if (ann.authorId.toString() !== userId.toString() && member?.role !== 'leader') {
        return res.status(403).json({ message: "Not authorized." });
    }

    await Announcement.findByIdAndDelete(id);
    await PollResponse.deleteMany({ announcementId: id });

    res.status(200).json({ success: true, message: "Deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error deleting announcement." });
  }
};

// Vote
exports.votePoll = async (req, res) => {
  try {
    const { teamId, id } = req.params;
    const { optionIds } = req.body;
    const userId = req.user._id;

    const ann = await Announcement.findOne({ _id: id, teamId, type: 'POLL' });
    if (!ann) return res.status(404).json({ message: "Poll not found." });
    if (ann.poll.isClosed || (ann.poll.closesAt && new Date(ann.poll.closesAt) < new Date())) {
        return res.status(400).json({ message: "Poll is closed." });
    }

    const existingVote = await PollResponse.findOne({ announcementId: id, userId });
    if (existingVote) {
        return res.status(400).json({ message: "You have already voted." });
    }

    if (!ann.poll.multipleChoice && optionIds.length > 1) {
        return res.status(400).json({ message: "Multiple choice is not enabled." });
    }

    const newResponse = new PollResponse({
        announcementId: id,
        userId,
        selectedOptions: optionIds
    });
    await newResponse.save();

    res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    if (error.code === 11000) return res.status(400).json({ message: "Already voted." });
    res.status(500).json({ message: "Server error recording vote." });
  }
};
