const Project = require("../models/project");
const TeamMember = require("../models/teamMember");
const User = require("../models/user"); // Assuming user exists

/**
 * notificationPolicyService
 * 
 * Maps domain events to notification payloads and determines recipients.
 * This ensures that the event producer (like Verification Worker) doesn't
 * need to know who receives the notification or how it's formatted.
 */

const getProjectLeadersAndAdmins = async (projectId) => {
    const project = await Project.findById(projectId);
    if (!project || !project.teamId) return [];

    const members = await TeamMember.find({
        teamId: project.teamId,
        role: { $in: ['leader', 'admin'] },
        status: 'active'
    }).select('userId');

    return members.map(m => m.userId.toString());
};

const getAllProjectMembers = async (projectId) => {
    const project = await Project.findById(projectId);
    if (!project || !project.teamId) return [];

    const members = await TeamMember.find({
        teamId: project.teamId,
        status: 'active'
    }).select('userId');

    return members.map(m => m.userId.toString());
};

const buildVerificationCompletedNotification = async (payload) => {
    const { submissionId, issueId, projectId, status, stats, summary } = payload;
    const recipients = await getProjectLeadersAndAdmins(projectId);

    let priority = "NORMAL";
    let message = "";
    const verifiedCount = stats?.verifiedCount || 0;
    const totalCheckpoints = stats?.totalCheckpoints || 0;
    
    const assigneeText = payload.assigneeName ? `Assigned to: ${payload.assigneeName}` : '';
    const issueText = payload.issueTitle ? `Issue: ${payload.issueTitle}` : '';
    const summaryText = summary ? `Details: ${summary}` : '';
    
    const buildRichMessage = (baseMessage) => {
        return [issueText, baseMessage, assigneeText, summaryText].filter(Boolean).join('\n');
    };

    if (status === "VERIFIED") {
        priority = "ACTION_REQUIRED";
        message = buildRichMessage(`${verifiedCount}/${totalCheckpoints} checkpoints verified.\nReview the verification before resolving or closing the issue.`);
    } else if (status === "NEEDS_HUMAN_REVIEW") {
        priority = "ACTION_REQUIRED";
        message = buildRichMessage(`The verification engine found conflicting evidence and needs human judgment.`);
    } else if (status === "PARTIALLY_VERIFIED") {
        priority = "IMPORTANT";
        message = buildRichMessage(`${verifiedCount}/${totalCheckpoints} checkpoints verified.\nSome checkpoints require manual review.`);
    } else if (status === "NOT_VERIFIED") {
        priority = "NORMAL";
        message = buildRichMessage(`Submitted evidence did not establish that the required implementation is complete.`);
    } else {
        message = buildRichMessage(`Verification finished with status: ${status}.`);
    }

    const slugify = (text) => {
        if (!text) return '';
        return text.toString().toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '')
            .replace(/\-\-+/g, '-')
            .replace(/^-+/, '')
            .replace(/-+$/, '');
    };

    const projectNameSlug = slugify(payload.projectTitle || 'project');
    const issueTitleSlug = slugify(payload.issueTitle || 'issue');
    const actionUrl = `/app/projects/${projectNameSlug}/${projectId}/issue/${issueTitleSlug}/${issueId}`;

    return {
        recipients,
        notification: {
            type: "VERIFICATION_COMPLETED",
            title: `Issue Verification Completed`,
            message,
            entityType: "issue",
            entityId: issueId,
            actionUrl: actionUrl,
            priority,
            metadata: { submissionId, stats, status, summary },
            dedupeKey: `verify_${submissionId}`
        }
    };
};

const buildProjectAnnouncementNotification = async (payload) => {
    const { announcementId, projectId, title, content, isPoll } = payload;
    // Do not notify the author
    const authorId = payload.authorId.toString();
    const allMembers = await getAllProjectMembers(projectId);
    const recipients = allMembers.filter(id => id !== authorId);

    const type = isPoll ? "PROJECT_POLL" : "PROJECT_ANNOUNCEMENT";
    const actionUrl = `/projects/${projectId}/notifications`;
    
    // Create a short snippet
    const shortMessage = content.length > 100 ? content.substring(0, 97) + "..." : content;

    return {
        recipients,
        notification: {
            type,
            title: isPoll ? `New Poll: ${title}` : `Announcement: ${title}`,
            message: shortMessage,
            entityType: isPoll ? "poll" : "announcement",
            entityId: announcementId,
            actionUrl,
            priority: "NORMAL",
            metadata: { announcementId },
            dedupeKey: `announce_${announcementId}`
        }
    };
};

module.exports = {
    getProjectLeadersAndAdmins,
    getAllProjectMembers,
    buildVerificationCompletedNotification,
    buildProjectAnnouncementNotification
};
