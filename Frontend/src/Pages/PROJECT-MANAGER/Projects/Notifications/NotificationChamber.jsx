import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import BASE_URL from '../../../auth/baseURL';
import { useSocket } from '../../../../socket/SocketContext';

export default function NotificationChamber({ projectId, teamId }) {
    const [notifications, setNotifications] = useState([]);
    const navigate = useNavigate();
    const { projectName, teamName } = useParams();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const socketRef = useSocket();

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/notifications`
                : `${BASE_URL}/personal-projects/${projectId}/notifications`;
            
            const res = await axios.get(endpoint, { withCredentials: true });
            setNotifications(res.data.notifications);
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
            setError(err.response?.data?.message || err.message || "Failed to load notifications.");
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id, actionUrl, notif) => {
        try {
            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/notifications/${id}/read`
                : `${BASE_URL}/personal-projects/${projectId}/notifications/${id}/read`;

            await axios.post(endpoint, {}, { withCredentials: true });
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, readAt: new Date() } : n));
            
            let finalUrl = actionUrl;
            
            const isIssueNotif = notif?.entityType === 'issue' || 
                                 (actionUrl && actionUrl.includes('/issues/')) ||
                                 (notif?.type && (notif.type.includes('VERIFI') || notif.type.includes('REVIEW') || notif.type.includes('ISSUE')));

            if (isIssueNotif) {
                // Determine the correct issueId: either from entityId, or parsed from actionUrl
                let iId = notif?.entityId;
                if (!iId && actionUrl) {
                    const parts = actionUrl.split('/').filter(Boolean);
                    iId = parts[parts.length - 1]; // last segment is the issue ID in the old URL
                }

                if (iId) {
                    const pName = projectName || 'project';
                    if (teamName) {
                        finalUrl = `/app/projects/${teamName}/${pName}/${projectId}/issue/details/${iId}`;
                    } else {
                        finalUrl = `/app/projects/${pName}/${projectId}/issue/details/${iId}`;
                    }
                }
            }

            if (finalUrl) {
                navigate(finalUrl);
            }
        } catch (err) {
            console.error("Failed to mark as read:", err);
        }
    };

    const markAllAsRead = async () => {
        try {
            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/notifications/read-all`
                : `${BASE_URL}/personal-projects/${projectId}/notifications/read-all`;

            await axios.post(endpoint, {}, { withCredentials: true });
            setNotifications(prev => prev.map(n => ({ ...n, readAt: new Date() })));
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    useEffect(() => {
        if (projectId) {
            fetchNotifications();
        }
    }, [projectId]);

    useEffect(() => {
        const socket = socketRef?.current;
        if (!socket) return;
        
        const handleNewNotification = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data?.type === 'NEW_PROJECT_NOTIFICATION' && data?.payload) {
                    const notif = data.payload;
                    if (notif.projectId === projectId) {
                        setNotifications(prev => [notif, ...prev]);
                    }
                }
            } catch (e) {
                // Ignore parse errors from other messages
            }
        };

        socket.addEventListener("message", handleNewNotification);
        return () => {
            socket.removeEventListener("message", handleNewNotification);
        };
    }, [socketRef, projectId]);

    if (loading && notifications.length === 0) {
        return <div className="p-10 text-center text-zinc-500">Loading notifications...</div>;
    }

    if (error) {
        return <div className="p-10 text-center text-red-500">{error}</div>;
    }

    if (notifications.length === 0) {
        return (
            <div className="p-10 text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="w-20 h-20 rounded-full bg-white/[0.06] border border-white/[0.08] backdrop-blur-md flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(167,160,248,0.15)]">
                    <svg className="w-10 h-10 text-[#A7A0F8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                </div>
                <h3 className="text-xl font-medium text-white mb-2">You're all caught up.</h3>
                <p className="text-sm text-zinc-400">No new notifications require your attention.</p>
            </div>
        );
    }

    const unreadCount = notifications.filter(n => !n.readAt).length;

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-[#A7A0F8] tracking-tight">Notification Chamber</h2>
                {unreadCount > 0 && (
                    <button 
                        onClick={markAllAsRead}
                        className="text-sm px-4 py-2 rounded-lg bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.1] transition-all backdrop-blur-sm"
                    >
                        Mark all as read
                    </button>
                )}
            </div>

            <div className="space-y-3">
                {notifications.map(notif => (
                    <div 
                        key={notif._id} 
                        className={`p-5 rounded-2xl border transition-all ${
                            !notif.readAt 
                            ? 'bg-white/[0.06] border-white/[0.1] backdrop-blur-md shadow-lg shadow-[#A7A0F8]/5 hover:bg-white/[0.08]' 
                            : 'bg-white/[0.02] border-white/[0.05] backdrop-blur-sm opacity-70 hover:opacity-100 hover:bg-white/[0.04]'
                        }`}
                    >
                        <div className="flex gap-4">
                            <div className="mt-1">
                                {notif.priority === 'ACTION_REQUIRED' ? (
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
                                ) : notif.priority === 'IMPORTANT' ? (
                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]"></div>
                                ) : (
                                    <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                                )}
                            </div>
                            <div className="flex-1">
                                <h4 className="text-base font-semibold text-white mb-1">
                                    {notif.title}
                                </h4>
                                {notif.message && (
                                    <p className="text-sm text-zinc-400 whitespace-pre-wrap mb-4">
                                        {notif.message}
                                    </p>
                                )}
                                
                                <div className="flex items-center justify-between mt-3">
                                    <span className="text-xs text-zinc-500">
                                        {new Date(notif.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    
                                    {notif.actionUrl && (
                                        <button
                                            onClick={() => markAsRead(notif._id, notif.actionUrl, notif)}
                                            className="px-4 py-1.5 bg-gradient-to-r from-[#534AB7]/80 to-[#A7A0F8]/80 hover:from-[#534AB7] hover:to-[#A7A0F8] text-white text-xs font-medium rounded-lg transition-all shadow-md"
                                        >
                                            {notif.type.includes('VERIFIED') || notif.type.includes('REVIEW') ? 'Review Issue' : 'View Details'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
