const ProjectNotification = require("../models/projectNotification");

exports.getNotifications = async (req, res) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const notifications = await ProjectNotification.find({ projectId, recipientId: userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await ProjectNotification.countDocuments({ projectId, recipientId: userId });
        const unreadCount = await ProjectNotification.countDocuments({ projectId, recipientId: userId, readAt: null });

        res.status(200).json({
            success: true,
            notifications,
            unreadCount,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (err) {
        console.error("[getNotifications]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const { projectId, id } = req.params;
        const userId = req.user.id;

        const notif = await ProjectNotification.findOneAndUpdate(
            { _id: id, projectId, recipientId: userId },
            { readAt: new Date() },
            { returnDocument: 'after' }
        );

        if (!notif) {
            return res.status(404).json({ success: false, message: "Notification not found" });
        }

        res.status(200).json({ success: true, notification: notif });
    } catch (err) {
        console.error("[markAsRead]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;

        await ProjectNotification.updateMany(
            { projectId, recipientId: userId, readAt: null },
            { readAt: new Date() }
        );

        res.status(200).json({ success: true, message: "All notifications marked as read" });
    } catch (err) {
        console.error("[markAllAsRead]", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
