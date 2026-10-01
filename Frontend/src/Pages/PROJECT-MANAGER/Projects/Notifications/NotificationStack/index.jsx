import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import BASE_URL from '../../../../auth/baseURL';
import { useSocket } from '../../../../../socket/SocketContext';
import NotificationFilters from './NotificationFilters';
import NotificationList from './NotificationList';
import NotificationEmptyState from './NotificationEmptyState';
import NotificationLoadingState from './NotificationLoadingState';

export default function NotificationStack({ projectId, teamId }) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All'); // All, Unread, Verification, Communication

    const navigate = useNavigate();
    const { projectName, teamName } = useParams();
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
        return () => socket.removeEventListener("message", handleNewNotification);
    }, [socketRef, projectId]);

    const markAsRead = async (id, actionUrl, notif) => {
        try {
            // Optimistically update
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, readAt: new Date() } : n));

            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/notifications/${id}/read`
                : `${BASE_URL}/personal-projects/${projectId}/notifications/${id}/read`;

            await axios.post(endpoint, {}, { withCredentials: true });
            
            // Handle Navigation
            let finalUrl = actionUrl;
            
            const isIssueNotif = notif?.entityType === 'issue' || 
                                 (actionUrl && actionUrl.includes('/issues/')) ||
                                 (notif?.type && (notif.type.includes('VERIFI') || notif.type.includes('REVIEW') || notif.type.includes('ISSUE')));

            if (isIssueNotif) {
                let iId = notif?.entityId;
                if (!iId && actionUrl) {
                    const parts = actionUrl.split('/').filter(Boolean);
                    iId = parts[parts.length - 1];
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
            // Optionally revert optimistic update on failure
        }
    };

    const markAllAsRead = async () => {
        try {
            setNotifications(prev => prev.map(n => ({ ...n, readAt: n.readAt || new Date() })));
            
            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/notifications/read-all`
                : `${BASE_URL}/personal-projects/${projectId}/notifications/read-all`;

            await axios.post(endpoint, {}, { withCredentials: true });
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    // Filter logic
    const filteredNotifications = notifications.filter(notif => {
        if (filter === 'Unread') return !notif.readAt;
        if (filter === 'Verification') return notif.type.includes('VERIFI') || notif.type.includes('REVIEW');
        if (filter === 'Communication') return notif.type.includes('PROJECT_ANNOUNCEMENT') || notif.type.includes('PROJECT_POLL');
        return true; // All
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6 border-b border-theme-border-primary/10 pb-4">
                <NotificationFilters currentFilter={filter} setFilter={setFilter} />
                
                {notifications.some(n => !n.readAt) && (
                    <button 
                        onClick={markAllAsRead}
                        className="text-xs px-3 py-1.5 rounded-md border border-theme-border-primary/10 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5 transition-all"
                    >
                        Mark all as read
                    </button>
                )}
            </div>

            {loading && notifications.length === 0 ? (
                <NotificationLoadingState />
            ) : error ? (
                <div className="text-center text-red-500 py-10">{error}</div>
            ) : filteredNotifications.length === 0 ? (
                <NotificationEmptyState filter={filter} />
            ) : (
                <NotificationList notifications={filteredNotifications} onMarkAsRead={markAsRead} />
            )}
        </div>
    );
}
