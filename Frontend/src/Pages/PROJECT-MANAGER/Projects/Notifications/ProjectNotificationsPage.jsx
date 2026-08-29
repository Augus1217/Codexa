import React, { useState, useEffect } from 'react';
import ProjectCommunication from './ProjectCommunication';
import NotificationChamber from './NotificationChamber';

export default function ProjectNotificationsPage({ projectId, teamId, myRole }) {
    const [mode, setMode] = useState('communication'); // 'communication' | 'chamber'

    return (
        <div className="w-full flex flex-col h-full bg-transparent">
            {/* Header Switch */}
            <div className="sticky top-0 z-10 bg-[#0E0E0E]/80 backdrop-blur-xl border-b border-white/[0.08] py-4 px-6 md:px-10 flex items-center justify-between">
                <div className="flex gap-1 p-1 bg-white/[0.06] rounded-xl border border-white/[0.08]">
                    <button
                        onClick={() => setMode('communication')}
                        className={`px-5 py-2 text-sm font-medium rounded-lg transition-all ${mode === 'communication'
                                ? 'bg-white/10 text-white shadow-sm border border-white/5'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        Communication
                    </button>
                    <button
                        onClick={() => setMode('chamber')}
                        className={`px-5 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${mode === 'chamber'
                                ? 'bg-white/10 text-white shadow-sm border border-white/5'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        Chamber
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto">
                {mode === 'communication' ? (
                    <ProjectCommunication projectId={projectId} teamId={teamId} myRole={myRole} />
                ) : (
                    <NotificationChamber projectId={projectId} teamId={teamId} />
                )}
            </div>
        </div>
    );
}
