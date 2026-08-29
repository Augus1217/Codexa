const ProjectNotification = require("../models/projectNotification");
const Project = require("../models/project");
const Team = require("../models/team");
const Conversation = require("../models/conversation");
const Message = require("../models/message");
const { 
    buildVerificationCompletedNotification, 
    buildProjectAnnouncementNotification 
} = require("./notificationPolicyService");
const { broadcastService } = require("../Socket/Services/BroadcastService");

/**
 * Dispatch an event to the notification chamber.
 * Handles deduplication and real-time WebSocket delivery.
 * 
 * @param {string} eventName - e.g., 'VERIFICATION_COMPLETED'
 * @param {object} payload - The event data
 */
const dispatchEvent = async (eventName, payload) => {
    let policyResult = null;

    try {
        switch (eventName) {
            case "VERIFICATION_COMPLETED":
                policyResult = await buildVerificationCompletedNotification(payload);
                break;
            case "PROJECT_ANNOUNCEMENT_PUBLISHED":
                policyResult = await buildProjectAnnouncementNotification(payload);
                break;
            default:
                console.warn(`[NotificationDispatcher] Unknown event type: ${eventName}`);
                return;
        }

        if (!policyResult || !policyResult.recipients || policyResult.recipients.length === 0) {
            console.log(`[NotificationDispatcher] No recipients for event ${eventName}`);
            return;
        }

        const { recipients, notification } = policyResult;
        const { projectId } = payload; // Every payload should have projectId
        const createdNotifications = [];

        // We loop and try/catch on save to allow dedupe (sparse unique index on dedupeKey)
        // If a duplicate happens, Mongo throws E11000 which we gracefully ignore for that user.
        for (const recipientId of recipients) {
            try {
                // Ensure unique dedupeKey per recipient
                const uniqueDedupeKey = `${notification.dedupeKey}_${recipientId}`;

                const notifDoc = new ProjectNotification({
                    projectId,
                    recipientId,
                    type: notification.type,
                    title: notification.title,
                    message: notification.message,
                    entityType: notification.entityType,
                    entityId: notification.entityId,
                    actionUrl: notification.actionUrl,
                    priority: notification.priority,
                    metadata: notification.metadata,
                    dedupeKey: uniqueDedupeKey
                });

                const savedNotif = await notifDoc.save();
                createdNotifications.push(savedNotif);

                // Broadcast real-time update to personal chamber
                broadcastService([{ _id: recipientId }], {
                    type: "NEW_PROJECT_NOTIFICATION",
                    payload: savedNotif.toObject()
                });

            } catch (err) {
                if (err.code === 11000) {
                    console.log(`[NotificationDispatcher] Deduplication skipped duplicate notification for recipient ${recipientId}, key: ${notification.dedupeKey}`);
                } else {
                    console.error(`[NotificationDispatcher] Failed to save notification for ${recipientId}:`, err);
                }
            }
        }

        console.log(`[NotificationDispatcher] Dispatched ${createdNotifications.length} notifications for event ${eventName}`);

        // Sync with Team's General Conversation (Realtime Discussion sync)
        if (createdNotifications.length > 0 && payload.projectId) {
            const project = await Project.findById(payload.projectId);
            if (project && project.teamId) {
                const team = await Team.findById(project.teamId);
                if (team && team.generalConversationId) {
                    const conversation = await Conversation.findById(team.generalConversationId);
                    if (conversation) {
                        // For announcements, authorId is provided. For system events like verification, use project creator as sender fallback.
                        const senderId = payload.authorId || project.createdBy;
                        
                        const contentObj = {
                            projectId: project._id,
                            projectName: project.title,
                            type: notification.type,
                            title: notification.title,
                            message: notification.message,
                            entityId: notification.entityId,
                            actionUrl: notification.actionUrl
                        };
                        const content = `[PROJECT_NOTIFICATION]:${JSON.stringify(contentObj)}`;
                        
                        const messageStored = new Message({
                            conversation_id: conversation._id,
                            sender_id: senderId,
                            content: content,
                            messageType: 'system', // Use system or text
                            status: "sent"
                        });
                        await messageStored.save();
                        
                        conversation.lastMessage = messageStored._id;
                        conversation.updatedAt = new Date();
                        // Optional: increment unread counts
                        conversation.unreadCounts.forEach(item => {
                            if (item.user.toString() !== senderId.toString()) {
                                item.count++;
                            }
                        });
                        await conversation.save();

                        const populatedMessage = await Message.findById(messageStored._id).populate(
                            "sender_id",
                            "firstName lastName photoUrl gmail username profession college about middleName skills isVerified"
                        );

                        const msgPayload = {
                            type: "message",
                            conversation,
                            message: populatedMessage
                        };

                        broadcastService(conversation.members, msgPayload);
                    }
                }
            }
        }

    } catch (err) {
        console.error(`[NotificationDispatcher] Failed to dispatch event ${eventName}:`, err);
    }
};

module.exports = {
    dispatchEvent
};
