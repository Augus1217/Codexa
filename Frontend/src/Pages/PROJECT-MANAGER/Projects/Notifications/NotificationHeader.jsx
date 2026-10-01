import React from 'react';

export default function NotificationHeader() {
    return (
        <div className="mb-8">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-theme-text-primary to-theme-text-muted tracking-tight">
                Notifications
            </h1>
            <p className="text-sm text-theme-text-muted mt-1">
                Project communication and important engineering activity.
            </p>
        </div>
    );
}
