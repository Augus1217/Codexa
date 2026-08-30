import React from 'react';
import { ShieldCheck, ShieldAlert, FileText, Bell, CheckCircle2, AlertTriangle, MessageSquare, BarChart2 } from 'lucide-react';

export default function NotificationItem({ notif, onAction }) {
    const isUnread = !notif.readAt;

    // Determine Icon based on Notification Type
    let Icon = Bell;
    let iconColor = 'text-zinc-400';
    let actionText = 'View Details';

    if (notif.type.includes('VERIFIED') && !notif.type.includes('NOT') && !notif.type.includes('PARTIALLY')) {
        Icon = ShieldCheck;
        iconColor = 'text-white';
        actionText = 'Review Issue';
    } else if (notif.type.includes('PARTIALLY')) {
        Icon = ShieldAlert;
        iconColor = 'text-zinc-300';
        actionText = 'Review Verification';
    } else if (notif.type.includes('REVIEW_REQUESTED')) {
        Icon = AlertTriangle;
        iconColor = 'text-white';
        actionText = 'Review Verification';
    } else if (notif.type.includes('EVIDENCE')) {
        Icon = FileText;
        iconColor = 'text-zinc-300';
        actionText = 'Review Evidence';
    } else if (notif.type === 'PROJECT_ANNOUNCEMENT') {
        Icon = MessageSquare;
        iconColor = 'text-zinc-400';
        actionText = 'View Announcement';
    } else if (notif.type === 'PROJECT_POLL') {
        Icon = BarChart2;
        iconColor = 'text-zinc-400';
        actionText = 'Vote';
    }

    // Determine Unread styling
    const containerClasses = `p-5 rounded-xl border transition-all relative ${
        isUnread
            ? 'bg-[#0a0a0a] border-white/10 hover:bg-[#111111]'
            : 'bg-transparent border-transparent hover:bg-white/[0.02]'
    }`;

    return (
        <div className={containerClasses}>
            {/* Unread dot */}
            {isUnread && (
                <div className="absolute top-5 left-2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"></div>
            )}

            <div className="flex gap-4 pl-2">
                <div className="mt-0.5">
                    <Icon size={18} className={iconColor} />
                </div>
                
                <div className="flex-1">
                    <h4 className={`text-sm font-medium mb-1 ${isUnread ? 'text-white' : 'text-zinc-300'}`}>
                        {notif.title}
                    </h4>
                    
                    {notif.message && (
                        <p className={`text-sm mb-3 ${isUnread ? 'text-zinc-300' : 'text-zinc-500'}`}>
                            {notif.message}
                        </p>
                    )}

                    {notif.metadata && notif.metadata.checkpointsVerified && (
                        <p className="text-xs text-zinc-400 mb-3">
                            {notif.metadata.checkpointsVerified} checkpoints verified
                        </p>
                    )}
                    
                    <div className="flex items-center justify-between mt-4">
                        <span className="text-xs text-zinc-500">
                            {new Date(notif.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        
                        {notif.actionUrl && (
                            <button
                                onClick={onAction}
                                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                                    isUnread || notif.priority === 'ACTION_REQUIRED'
                                        ? 'bg-white text-black hover:bg-zinc-200'
                                        : 'bg-white/5 text-zinc-300 border border-white/10 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                {actionText}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
