import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AnnouncementComposer from './AnnouncementComposer';
import BASE_URL from '../../../auth/baseURL';
import { useSocket } from '../../../../socket/SocketContext';
import AlertModal from '../../AlertModal';
import DeleteConfirmModal from '../../DeleteConfirmModal';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProjectCommunication({ projectId, teamId, myRole = 'member' }) {
    const [communications, setCommunications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showComposer, setShowComposer] = useState(false);
    const [editingCommId, setEditingCommId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');
    const [editIsPoll, setEditIsPoll] = useState(false);
    const [editPollQuestion, setEditPollQuestion] = useState('');
    const [editPollOptions, setEditPollOptions] = useState([]);
    const [alertData, setAlertData] = useState(null);
    const [deleteData, setDeleteData] = useState(null);
    const socketRef = useSocket();

    const fetchCommunications = async () => {
        try {
            setLoading(true);
            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/communication`
                : `${BASE_URL}/personal-projects/${projectId}/communication`;

            const res = await axios.get(endpoint, { withCredentials: true });
            setCommunications(res.data.communications);
        } catch (err) {
            console.error("Failed to fetch communications:", err);
            setError(err.response?.data?.message || err.message || "Failed to load project communication.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) {
            fetchCommunications();
        }
    }, [projectId]);

    useEffect(() => {
        const socket = socketRef?.current;
        if (!socket) return;

        const handleNewNotification = (event) => {
            try {
                const data = JSON.parse(event.data);
                // If a new announcement comes in, refetch to get the full post
                if (data?.type === 'NEW_PROJECT_NOTIFICATION' && data?.payload?.type === 'PROJECT_ANNOUNCEMENT') {
                    if (data.payload.projectId === projectId) {
                        fetchCommunications();
                    }
                }
            } catch (e) {
                // Ignore parse errors
            }
        };

        socket.addEventListener("message", handleNewNotification);
        return () => {
            socket.removeEventListener("message", handleNewNotification);
        };
    }, [socketRef, projectId]);

    const handleVote = async (commId, optionId) => {
        try {
            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/communication/${commId}/vote`
                : `${BASE_URL}/personal-projects/${projectId}/communication/${commId}/vote`;

            await axios.post(endpoint, { optionIds: [optionId] }, { withCredentials: true });
            // Refresh to get new poll counts
            fetchCommunications();
        } catch (err) {
            setAlertData({ type: 'error', title: 'Vote Failed', message: err.response?.data?.message || "Failed to vote." });
        }
    };

    const handleDelete = async (commId) => {
        try {
            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/communication/${commId}`
                : `${BASE_URL}/personal-projects/${projectId}/communication/${commId}`;
            await axios.delete(endpoint, { withCredentials: true });
            setCommunications(prev => prev.filter(c => c._id !== commId));
            setAlertData({ type: 'success', title: 'Deleted', message: 'Announcement deleted successfully.' });
        } catch (err) {
            setAlertData({ type: 'error', title: 'Delete Failed', message: err.response?.data?.message || "Failed to delete." });
        } finally {
            setDeleteData(null);
        }
    };

    const startEdit = (comm) => {
        setEditingCommId(comm._id);
        setEditTitle(comm.title);
        setEditContent(comm.content);
        if (comm.type === 'POLL' && comm.poll) {
            setEditIsPoll(true);
            setEditPollQuestion(comm.poll.question || '');
            setEditPollOptions(comm.poll.options.map(opt => ({ _id: opt._id, text: opt.text })));
        } else {
            setEditIsPoll(false);
            setEditPollQuestion('');
            setEditPollOptions([{ text: '' }, { text: '' }]);
        }
    };

    const cancelEdit = () => {
        setEditingCommId(null);
        setEditTitle('');
        setEditContent('');
        setEditIsPoll(false);
        setEditPollQuestion('');
        setEditPollOptions([]);
    };

    const handleUpdate = async (commId) => {
        try {
            const payload = { title: editTitle, content: editContent };
            if (editIsPoll) {
                const validOptions = editPollOptions.filter(o => o.text.trim() !== '');
                if (validOptions.length < 2) {
                    setAlertData({ type: 'error', title: 'Invalid Poll', message: 'A poll requires at least 2 options.' });
                    return;
                }
                payload.type = 'POLL';
                payload.poll = {
                    question: editPollQuestion || editTitle,
                    options: validOptions,
                    multipleChoice: false
                };
            } else {
                payload.type = 'ANNOUNCEMENT';
            }

            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/communication/${commId}`
                : `${BASE_URL}/personal-projects/${projectId}/communication/${commId}`;
            await axios.patch(endpoint, payload, { withCredentials: true });
            
            fetchCommunications();
            cancelEdit();
            setAlertData({ type: 'success', title: 'Saved', message: 'Changes saved successfully.' });
        } catch (err) {
            setAlertData({ type: 'error', title: 'Update Failed', message: err.response?.data?.message || "Failed to update." });
        }
    };

    return (
        <div className="p-6 md:p-10  mx-auto space-y-8">
            <div className="mb-8 flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-[#A7A0F8] tracking-tight mb-2">Project Communication</h2>
                    <p className="text-sm text-zinc-400">Announcements, polls, and updates from project leaders.</p>
                </div>
                {(myRole === 'admin' || myRole === 'leader') && (
                    <button 
                        onClick={() => setShowComposer(!showComposer)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-zinc-200 text-black text-sm font-semibold rounded-xl transition-all"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showComposer ? "M6 18L18 6M6 6l12 12" : "M12 4v16m8-8H4"} />
                        </svg>
                        {showComposer ? 'Cancel' : 'Create Post'}
                    </button>
                )}
            </div>

            {/* Admin Composer */}
            {(myRole === 'admin' || myRole === 'leader') && showComposer && (
                <div className="mb-10 transition-all">
                    <AnnouncementComposer
                        projectId={projectId}
                        teamId={teamId}
                        onPublished={() => {
                            setShowComposer(false);
                            fetchCommunications();
                        }}
                    />
                </div>
            )}

            {/* Feed */}
            {loading && communications.length === 0 ? (
                <div className="text-center text-zinc-500 py-10">Loading feed...</div>
            ) : error ? (
                <div className="text-center text-red-500 py-10">{error}</div>
            ) : communications.length === 0 ? (
                <div className="p-10 text-center flex flex-col items-center justify-center min-h-[300px] border border-white/[0.08] rounded-3xl bg-white/[0.03] backdrop-blur-md shadow-lg shadow-[#A7A0F8]/5 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#A7A0F8]/5 to-transparent pointer-events-none"></div>
                    <div className="w-16 h-16 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-[#A7A0F8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-medium text-white mb-2 relative z-10">No project announcements yet.</h3>
                    <p className="text-sm text-zinc-400 relative z-10">Owners and admins can post important project updates and polls here.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {communications.map(comm => (
                        <div key={comm._id} className="relative pl-8 border-l border-[#534AB7]/30 pb-10 last:border-transparent">
                            {/* Timeline dot */}
                            <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#A7A0F8] shadow-[0_0_10px_rgba(167,160,248,0.8)]"></div>

                            {comm.pinned && (
                                <div className="text-xs font-semibold text-blue-400 mb-2 tracking-wider flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" /></svg>
                                    PINNED
                                </div>
                            )}

                            <div className="flex items-start justify-between gap-3 mb-3 relative">
                                <div className="flex items-center gap-3">
                                    {comm.authorId?.photoUrl?.url ? (
                                        <img src={comm.authorId.photoUrl.url} alt="" className="w-8 h-8 rounded-full bg-white/10" />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-medium text-white">
                                            {comm.authorId?.firstName?.[0] || '?'}
                                        </div>
                                    )}
                                    <div>
                                        <div className="text-sm font-medium text-white">{comm.authorId?.firstName ? `${comm.authorId.firstName} ${comm.authorId.lastName}` : 'Unknown User'}</div>
                                        <div className="text-xs text-zinc-500">
                                            {new Date(comm.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Three dots menu for admins */}
                                {(myRole === 'admin' || myRole === 'leader') && (
                                    <div className="dropdown dropdown-end">
                                        <label tabIndex={0} className="btn btn-ghost btn-circle btn-sm text-zinc-400 hover:text-white">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                            </svg>
                                        </label>
                                        <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow-xl shadow-black/50 bg-[#1A1A1A] border border-white/10 rounded-box w-36 text-zinc-300 text-sm mt-1">
                                            <li><button onClick={() => startEdit(comm)} className="hover:bg-white/5 hover:text-white rounded-lg px-4 py-2">Edit</button></li>
                                            <li><button onClick={() => setDeleteData(comm)} className="hover:bg-red-500/10 text-red-400 hover:text-red-400 rounded-lg px-4 py-2">Delete</button></li>
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <h4 className="text-lg font-bold text-white mb-2">{comm.title}</h4>
                            <p className="text-zinc-300 text-sm whitespace-pre-wrap leading-relaxed mb-4">
                                {comm.content}
                            </p>

                            {comm.type === 'POLL' && comm.poll && (
                                <div className="bg-white/[0.04] border border-white/[0.08] backdrop-blur-md rounded-2xl p-6 mt-5 shadow-lg shadow-[#A7A0F8]/5">
                                    <h5 className="text-base font-medium text-white mb-5">{comm.poll.question || comm.title}</h5>
                                    <div className="space-y-3">
                                        {comm.poll.options.map(opt => {
                                            const totalVotes = comm.pollData?.totalVotes || 0;
                                            const optionVotes = comm.pollData?.voteCounts?.[opt._id] || 0;
                                            const percentage = totalVotes > 0 ? Math.round((optionVotes / totalVotes) * 100) : 0;
                                            const hasVotedThis = comm.pollData?.userVotedOptionIds?.includes(opt._id);
                                            const optionVoters = comm.pollData?.voters?.[opt._id] || [];

                                            return (
                                                <div key={opt._id} className="relative">
                                                    <button
                                                        onClick={() => handleVote(comm._id, opt._id)}
                                                        className={`w-full relative overflow-hidden text-left px-5 py-3.5 rounded-xl border transition-all flex items-center gap-4 group ${hasVotedThis ? 'bg-white/10 border-white/40' : 'bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.15]'}`}
                                                    >
                                                        {/* Progress Bar Background */}
                                                        <div 
                                                            className={`absolute left-0 top-0 bottom-0 transition-all duration-1000 ease-out z-0 ${hasVotedThis ? 'bg-white/20' : 'bg-white/[0.05]'}`}
                                                            style={{ width: `${percentage}%` }}
                                                        ></div>
                                                        
                                                        {/* Content */}
                                                        <div className="relative z-10 flex items-center justify-between w-full">
                                                            <div className="flex items-center gap-4">
                                                                <div className={`w-4 h-4 rounded-full border transition-colors flex items-center justify-center ${hasVotedThis ? 'border-white bg-white' : 'border-zinc-500 group-hover:border-white'}`}>
                                                                    {hasVotedThis && (
                                                                        <svg className="w-2.5 h-2.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                                        </svg>
                                                                    )}
                                                                </div>
                                                                <span className={`text-sm ${hasVotedThis ? 'text-white font-medium' : 'text-zinc-200'}`}>{opt.text}</span>
                                                            </div>
                                                            <span className="text-sm font-medium text-white">{percentage}%</span>
                                                        </div>
                                                    </button>
                                                    
                                                    {/* Admin Voters Row */}
                                                    {(myRole === 'admin' || myRole === 'leader') && optionVoters.length > 0 && (
                                                        <div className="flex items-center gap-1 mt-2 px-1">
                                                            <div className="flex -space-x-2">
                                                                {optionVoters.map((v, i) => {
                                                                    const vName = v.firstName ? `${v.firstName} ${v.lastName}` : 'Unknown User';
                                                                    return v.photoUrl?.url ? (
                                                                        <img key={v._id || i} src={v.photoUrl.url} alt={vName} title={vName} className="w-5 h-5 rounded-full border border-black bg-zinc-800" />
                                                                    ) : (
                                                                        <div key={v._id || i} title={vName} className="w-5 h-5 rounded-full border border-black bg-white/20 flex items-center justify-center text-[9px] font-medium text-white">
                                                                            {v.firstName?.[0] || '?'}
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                            <span className="text-xs text-zinc-500 ml-1">({optionVotes} vote{optionVotes !== 1 ? 's' : ''})</span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-4 text-xs text-zinc-500 text-right">
                                        {comm.pollData?.totalVotes || 0} total vote{(comm.pollData?.totalVotes || 0) !== 1 ? 's' : ''}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Edit Modal */}
            <AnimatePresence>
                {editingCommId && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
                            onClick={cancelEdit}
                        ></motion.div>
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-[#111111] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl"
                        >
                            <h3 className="text-xl font-bold text-white mb-6">Edit Announcement</h3>
                            <input 
                                type="text" 
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white font-medium focus:outline-none focus:border-[#A7A0F8] focus:ring-1 focus:ring-[#A7A0F8]/50 transition-all mb-4"
                                placeholder="Announcement title"
                            />
                            <textarea 
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:outline-none focus:border-[#A7A0F8] focus:ring-1 focus:ring-[#A7A0F8]/50 transition-all min-h-[120px] resize-y mb-4"
                                placeholder="Write content..."
                            />

                            {/* Poll Section for Edit Modal */}
                            {editIsPoll && (
                                <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5 mb-6">
                                    <input
                                        type="text"
                                        placeholder="Poll Question (optional, uses title if empty)"
                                        value={editPollQuestion}
                                        onChange={e => setEditPollQuestion(e.target.value)}
                                        className="w-full bg-transparent border-b border-white/10 text-white pb-2 mb-4 focus:outline-none focus:border-white/30 text-sm"
                                    />
                                    <h4 className="text-sm font-medium text-white mb-3">Poll Options</h4>
                                    {editPollOptions.map((opt, idx) => (
                                        <div key={idx} className="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                placeholder={`Option ${idx + 1}`}
                                                value={opt.text}
                                                onChange={e => {
                                                    const newOpts = [...editPollOptions];
                                                    newOpts[idx].text = e.target.value;
                                                    setEditPollOptions(newOpts);
                                                }}
                                                className="flex-1 bg-transparent border-b border-white/10 text-white pb-1 focus:outline-none focus:border-white/30 text-sm"
                                            />
                                            {editPollOptions.length > 2 && (
                                                <button
                                                    onClick={() => setEditPollOptions(editPollOptions.filter((_, i) => i !== idx))}
                                                    className="text-zinc-500 hover:text-red-400"
                                                >
                                                    &times;
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => setEditPollOptions([...editPollOptions, { text: '' }])}
                                        className="text-xs text-blue-400 hover:text-blue-300 mt-2"
                                    >
                                        + Add option
                                    </button>
                                </div>
                            )}

                            <div className="flex justify-between items-center">
                                <button
                                    onClick={() => setEditIsPoll(!editIsPoll)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${editIsPoll ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}
                                >
                                    {editIsPoll ? 'Remove Poll' : 'Add Poll'}
                                </button>
                                <div className="flex gap-3">
                                    <button onClick={cancelEdit} className="px-5 py-2.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors">Cancel</button>
                                    <button onClick={() => handleUpdate(editingCommId)} className="px-6 py-2.5 bg-white text-black hover:bg-zinc-200 text-sm font-semibold rounded-xl hover:shadow-lg transition-all">Save Changes</button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Alert & Confirm Modals */}
            <AlertModal
                isOpen={!!alertData}
                onClose={() => setAlertData(null)}
                {...alertData}
            />

            <DeleteConfirmModal
                isOpen={!!deleteData}
                onClose={() => setDeleteData(null)}
                onConfirm={() => handleDelete(deleteData._id)}
                title="Delete Announcement"
                itemType="announcement"
                itemName={deleteData?.title}
            />
        </div>
    );
}
