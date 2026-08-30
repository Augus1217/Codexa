import React from 'react';
import NotificationItem from './NotificationItem';

export default function NotificationList({ notifications, onMarkAsRead }) {
    return (
        <div className="space-y-3">
            {notifications.map(notif => (
                <NotificationItem 
                    key={notif._id} 
                    notif={notif} 
                    onAction={() => onMarkAsRead(notif._id, notif.actionUrl, notif)}
                />
            ))}
        </div>
    );
}
