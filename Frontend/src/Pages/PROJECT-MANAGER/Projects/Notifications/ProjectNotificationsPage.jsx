import React from 'react';
import NotificationHeader from './NotificationHeader';
import NotificationStack from './NotificationStack';

export default function ProjectNotificationsPage({ projectId, teamId, myRole }) {
    return (
        <div className="w-full flex flex-col h-full bg-theme-bg-secondary p-6 md:p-10  mx-auto">
            {/* Header Area */}
            <NotificationHeader />

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto scrollbar-none mt-6">
                <NotificationStack projectId={projectId} teamId={teamId} />
            </div>
        </div>
    );
}
