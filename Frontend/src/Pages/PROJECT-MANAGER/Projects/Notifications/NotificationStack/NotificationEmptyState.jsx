import React from 'react';
import { Inbox } from 'lucide-react';

export default function NotificationEmptyState({ filter }) {
    let message = "Important project activity and verification updates will appear here.";
    let title = "You're all caught up.";

    if (filter === 'Unread') {
        title = "No unread notifications.";
        message = "You have caught up with all important project events.";
    } else if (filter === 'Verification') {
        title = "No verification events yet.";
        message = "When Shastra verifies an issue, it will appear here.";
    } else if (filter === 'Communication') {
        title = "No communication events.";
        message = "Announcements and polls from project leaders will appear here.";
    }

    return (
        <div className="py-16 text-center flex flex-col items-center border-t border-theme-border-primary/10">
            <div className="w-12 h-12 rounded-xl bg-theme-border-primary/5 border border-theme-border-primary/10 flex items-center justify-center mb-4">
                <Inbox size={24} className="text-theme-text-disabled" />
            </div>
            <h3 className="text-lg font-medium text-theme-text-primary mb-2">{title}</h3>
            <p className="text-sm text-theme-text-disabled max-w-sm">
                {message}
            </p>
        </div>
    );
}
