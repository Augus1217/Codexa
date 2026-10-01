import React from 'react';
import { ShieldCheck, ShieldAlert, FileText, Bell, CheckCircle2, AlertTriangle, MessageSquare, BarChart2 } from 'lucide-react';

export default function NotificationItem({ notif, onAction }) {
    const isUnread = !notif.readAt;

    // Determine Icon based on Notification Type
    let Icon = Bell;
    let iconColor = 'text-theme-text-muted';
    let actionText = 'View Details';

    if (notif.type.includes('VERIFIED') && !notif.type.includes('NOT') && !notif.type.includes('PARTIALLY')) {
        Icon = ShieldCheck;
        iconColor = 'text-theme-text-primary';
        actionText = 'Review Issue';
    } else if (notif.type.includes('PARTIALLY')) {
        Icon = ShieldAlert;
        iconColor = 'text-theme-text-secondary';
        actionText = 'Review Verification';
    } else if (notif.type.includes('REVIEW_REQUESTED')) {
        Icon = AlertTriangle;
        iconColor = 'text-theme-text-primary';
        actionText = 'Review Verification';
    } else if (notif.type.includes('EVIDENCE')) {
        Icon = FileText;
        iconColor = 'text-theme-text-secondary';
        actionText = 'Review Evidence';
    } else if (notif.type === 'PROJECT_ANNOUNCEMENT') {
        Icon = MessageSquare;
        iconColor = 'text-theme-text-muted';
        actionText = 'View Announcement';
    } else if (notif.type === 'PROJECT_POLL') {
        Icon = BarChart2;
        iconColor = 'text-theme-text-muted';
        actionText = 'Vote';
    }

    // Determine Unread styling
    const containerClasses = `p-5 rounded-xl border transition-all relative ${
        isUnread
            ? 'bg-theme-bg-primary border-theme-border-primary/10 hover:bg-theme-bg-primary'
            : 'bg-transparent border-transparent hover:bg-theme-bg-tertiary'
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
                    <h4 className={`text-sm font-medium mb-1 ${isUnread ? 'text-theme-text-primary' : 'text-theme-text-secondary'}`}>
                        {notif.title}
                    </h4>
                    
                    {notif.message && (
                        <p className={`text-sm mb-3 ${isUnread ? 'text-theme-text-secondary' : 'text-theme-text-disabled'}`}>
                            {notif.message}
                        </p>
                    )}

                    {notif.metadata && notif.metadata.checkpointsVerified && (
                        <p className="text-xs text-theme-text-muted mb-3">
                            {notif.metadata.checkpointsVerified} checkpoints verified
                        </p>
                    )}
                    
                    <div className="flex items-center justify-between mt-4">
                        <span className="text-xs text-theme-text-disabled">
                            {new Date(notif.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        
                        {notif.actionUrl && (
                            <button
                                onClick={onAction}
                                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                                    isUnread || notif.priority === 'ACTION_REQUIRED'
                                        ? 'bg-theme-text-primary text-theme-bg-primary hover:opacity-90'
                                        : 'bg-theme-border-primary/5 text-theme-text-secondary border border-theme-border-primary/10 hover:bg-white/10 hover:text-theme-text-primary'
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
