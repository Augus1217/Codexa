import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { SocketContext } from '../../../socket/SocketContext';
import CreateIssueModal from './CreateIssueModal';
import IssueDetailPanel from './IssueDetailPanel';
import AssignmentBadge from './AssignmentBadge';
import AssignIssueDropdown from './AssignIssueDropdown';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AlertModal from '../AlertModal';
import { getVanityIssueUrl, getVanityProjectUrl } from '../../../utils/vanityUrls';
import { setProjectIssues, updateIssueInProject, addIssueToProject } from '../../../utils/projectSlice';
import { AlertTriangle } from 'lucide-react';

const pastelCards = [
    { topBg: 'bg-[#FDECE0]', text: 'text-[#1f1611]', tagBorder: 'border-[#1f1611]/20', tagText: 'text-[#1f1611]' }, // Soft Orange
    { topBg: 'bg-[#E0F8EC]', text: 'text-[#111f18]', tagBorder: 'border-[#111f18]/20', tagText: 'text-[#111f18]' }, // Soft Green
    { topBg: 'bg-[#E9E0FD]', text: 'text-[#18111f]', tagBorder: 'border-[#18111f]/20', tagText: 'text-[#18111f]' }, // Soft Purple
    { topBg: 'bg-[#E0F2FD]', text: 'text-[#11181f]', tagBorder: 'border-[#11181f]/20', tagText: 'text-[#11181f]' }, // Soft Blue
    { topBg: 'bg-[#FDE0EA]', text: 'text-[#1f1116]', tagBorder: 'border-[#1f1116]/20', tagText: 'text-[#1f1116]' }, // Soft Pink
    { topBg: 'bg-[#F0F2F5]', text: 'text-[#1a1a1a]', tagBorder: 'border-[#1a1a1a]/20', tagText: 'text-[#1a1a1a]' }  // Soft Gray
];

const getColorTheme = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return pastelCards[Math.abs(hash) % pastelCards.length];
};

const getDeadlineSlang = (deadline, status) => {
    if (!deadline) return { text: "No rush... for now 👀", color: "text-zinc-500 bg-zinc-500/10 border-zinc-500/20" };
    if (status === 'done') return { text: "Done & dusted! ✅", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" };

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(deadline);
    target.setHours(0, 0, 0, 0);

    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        const slangs = [
            "Deadline crossed! 💀",
            "Overdue! Rip ⚰️",
            "Code rotting... 🫠",
            "Too slow! 🐌",
            "This died! 👻",
            "Missed it, big oof! 💀"
        ];
        const idx = Math.abs(target.getTime()) % slangs.length;
        return { text: slangs[idx], color: "text-rose-500 bg-rose-500/10 border-rose-500/20 font-bold animate-pulse" };
    }

    if (diffDays === 0) {
        const slangs = [
            "TODAY IS THE DAY! 🚨",
            "Last chance! ⏳",
            "Sweating yet? 🥵",
            "Tick tock! ⏰"
        ];
        const idx = Math.abs(target.getTime()) % slangs.length;
        return { text: slangs[idx], color: "text-amber-500 bg-amber-500/10 border-amber-500/20 font-bold" };
    }

    if (diffDays === 1) {
        const slangs = [
            "One day left !! 🔥",
            "Tomorrow! Wake up! ⏰",
            "Panic mode: active! 😱"
        ];
        const idx = Math.abs(target.getTime()) % slangs.length;
        return { text: slangs[idx], color: "text-orange-400 bg-orange-400/10 border-orange-400/20 font-semibold" };
    }

    if (diffDays <= 3) {
        return { text: `${diffDays} days left! Hurry! 🏃‍♂️`, color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20 font-medium" };
    }

    return { text: `${diffDays} days left. Cool 😎`, color: "text-zinc-400 bg-zinc-400/10 border-zinc-400/20" };
};

const IssueListView = ({ teamId, projectId, myRole, initialIssueId, projectTitle, teamName }) => {
    const user = useSelector(store => store.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const cachedIssues = useSelector(store => store.projects?.issuesByProject?.[projectId]);
    const [issues, setIssues] = useState(cachedIssues?.issues || []);
    const [loading, setLoading] = useState(!cachedIssues?.isFetched);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [selectedIssueId, setSelectedIssueId] = useState(initialIssueId || null);
    const [alertData, setAlertData] = useState(null);
    const { socket } = useContext(SocketContext);

    useEffect(() => {
        if (!socket) return;

        const handleGenerationStage = (data) => {
            if (data.projectId === projectId || issues.some(i => i._id === data.issueId)) {
                if (data.stage === 'completed' || data.stage === 'contract_assembly_completed' || data.status === 'APPROVED' || data.status === 'DRAFT' || data.status === 'ACTIVE') {
                    setIssues(prevIssues => prevIssues.map(i => {
                        if (i._id === data.issueId) {
                            return { ...i, hasActiveContract: true };
                        }
                        return i;
                    }));
                }
            }
        };

        const handleContractUpdated = (data) => {
            if (data.issueId && (data.status === 'ACTIVE' || data.status === 'APPROVED' || data.status === 'DRAFT')) {
                 setIssues(prevIssues => prevIssues.map(i => i._id === data.issueId ? { ...i, hasActiveContract: true } : i));
            }
        };

        socket.on('verification:generation:stage', handleGenerationStage);
        socket.on('verification:contract:updated', handleContractUpdated);
        socket.on('verification:contract:created', handleContractUpdated);

        return () => {
            socket.off('verification:generation:stage', handleGenerationStage);
            socket.off('verification:contract:updated', handleContractUpdated);
            socket.off('verification:contract:created', handleContractUpdated);
        };
    }, [socket, projectId, issues]);

    // Filters
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    useEffect(() => {
        if (selectedIssueId) return;

        if (!typeFilter && !statusFilter && !priorityFilter && cachedIssues?.isFetched) {
            setIssues(cachedIssues.issues);
            setLoading(false);
        } else if (cachedIssues?.isFetched) {
            let filtered = cachedIssues.issues;
            if (typeFilter) filtered = filtered.filter(i => i.type === typeFilter);
            if (statusFilter) filtered = filtered.filter(i => i.status === statusFilter);
            if (priorityFilter) filtered = filtered.filter(i => i.priority === priorityFilter);
            setIssues(filtered);
            setLoading(false);
        } else {
            fetchIssues();
        }
    }, [teamId, projectId, typeFilter, statusFilter, priorityFilter, selectedIssueId, cachedIssues?.isFetched, cachedIssues?.issues]);

    const fetchIssues = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (typeFilter) params.append('type', typeFilter);
            if (statusFilter) params.append('status', statusFilter);
            if (priorityFilter) params.append('priority', priorityFilter);

            const res = await axios.get(`${BASE_URL}/teams/${teamId}/projects/${projectId}/issues?${params.toString()}`, { withCredentials: true });
            setIssues(res.data.issues);
            if (!typeFilter && !statusFilter && !priorityFilter) {
                dispatch(setProjectIssues({ projectId, issues: res.data.issues }));
            }
        } catch (err) {
            console.error("Failed to fetch issues", err);
        } finally {
            setLoading(false);
        }
    };

    const handleClaim = async (e, issueId) => {
        e.stopPropagation();
        try {
            const res = await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/claim`, {}, { withCredentials: true });
            const updatedIssue = res.data.issue;
            
            // Preserve hasActiveContract from the existing issue
            const oldIssue = issues.find(i => i._id === issueId);
            updatedIssue.hasActiveContract = oldIssue?.hasActiveContract;

            setIssues(issues.map(i => i._id === issueId ? updatedIssue : i));
            dispatch(updateIssueInProject({ projectId, issue: updatedIssue }));
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to claim issue" });
        }
    };

    const handleUnclaim = async (e, issueId) => {
        e.stopPropagation();
        try {
            const res = await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/unclaim`, {}, { withCredentials: true });
            const updatedIssue = res.data.issue;
            
            // Preserve hasActiveContract from the existing issue
            const oldIssue = issues.find(i => i._id === issueId);
            updatedIssue.hasActiveContract = oldIssue?.hasActiveContract;

            setIssues(issues.map(i => i._id === issueId ? updatedIssue : i));
            dispatch(updateIssueInProject({ projectId, issue: updatedIssue }));
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to unclaim issue" });
        }
    };

    const handleAssign = (updatedIssue) => {
        // Preserve hasActiveContract from the existing issue
        const oldIssue = issues.find(i => i._id === updatedIssue._id);
        updatedIssue.hasActiveContract = oldIssue?.hasActiveContract;

        setIssues(issues.map(i => i._id === updatedIssue._id ? updatedIssue : i));
        dispatch(updateIssueInProject({ projectId, issue: updatedIssue }));
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'feature': return <svg className="text-emerald-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
            case 'problem': return <svg className="text-rose-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
            default: return <svg className="text-blue-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'bg-[#000000] text-zinc-300 border-white/[0.08]';
            case 'in_progress': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 'done': return 'bg-white/[0.08] text-white border-white/[0.12]';
            default: return 'bg-[#000000] text-zinc-400 border-white/[0.06]';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 'high': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
            case 'medium': return 'bg-white/[0.06] text-zinc-300 border-white/[0.08]';
            case 'low': return 'bg-[#000000] text-zinc-400 border-white/[0.06]';
            default: return 'bg-[#000000] text-zinc-400 border-white/[0.06]';
        }
    };

    if (selectedIssueId) {
        return (
            <IssueDetailPanel
                teamId={teamId}
                issueId={selectedIssueId}
                myRole={myRole}
                onBack={() => {
                    setSelectedIssueId(null);
                    navigate(getVanityProjectUrl({ _id: projectId, title: projectTitle, teamName: teamName }), { replace: true });
                    fetchIssues();
                }}
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-wrap gap-2">
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/[0.06] text-sm font-semibold text-zinc-300 rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Types</option>
                        <option value="issue">Issue</option>
                        <option value="feature">Feature</option>
                        <option value="problem">Problem</option>
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/[0.06] text-sm font-semibold text-zinc-300 rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Statuses</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/[0.06] text-sm font-semibold text-zinc-300 rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Priorities</option>
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                </div>

                <button
                    onClick={() => setCreateModalOpen(true)}
                    className="bg-white hover:bg-zinc-200 text-black font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-[0_0_15px_rgba(255,255,255,0.1)] text-sm whitespace-nowrap active:scale-95 flex items-center gap-1.5"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                    New Issue
                </button>
            </div>

            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-16 bg-[#0a0a0a] border border-white/[0.05] rounded-xl animate-pulse"></div>)}
                </div>
            ) : issues.length === 0 ? (
                <div className="text-center py-12 bg-[#0a0a0a] border border-white/[0.05] rounded-2xl">
                    <p className="text-zinc-400 font-medium">No issues found. Create one to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {issues.map(issue => {
                        const now = new Date();
                        const lastActivity = new Date(issue.updatedAt || issue.createdAt);
                        const diffDays = Math.floor((now - lastActivity) / (1000 * 60 * 60 * 24));
                        const isIdleIssue = (issue.ledgerStatus === 'ASSIGNED' || issue.ledgerStatus === 'PENDING_VERIFICATION') && diffDays >= 3;
                        const theme = getColorTheme(issue._id);

                        const alertReasons = [];
                        if (!issue.hasActiveContract) alertReasons.push("Verification contract missing or unapproved");
                        if (!issue.assignedTo) alertReasons.push("Issue is not assigned to anyone");
                        if (issue.deadline) {
                            const target = new Date(issue.deadline);
                            target.setHours(0, 0, 0, 0);
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            if (target.getTime() < today.getTime() && issue.status !== 'done') {
                                alertReasons.push("Deadline crossed");
                            }
                        }

                        return (
                            <div
                                key={issue._id}
                                onClick={() => {
                                    setSelectedIssueId(issue._id);
                                    navigate(getVanityIssueUrl({ _id: projectId, title: projectTitle, teamName: teamName }, issue), { replace: true });
                                }}
                                className="flex flex-col bg-white rounded-[32px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border border-gray-200 p-2 group"
                            >
                                {/* Inner Colored Top Section */}
                                <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                                    {/* Date & Bookmark / Alert */}
                                    <div className="flex justify-between items-start mb-8 relative">
                                        <div className="bg-white text-black text-[14px] font-bold px-4 py-2 rounded-full shadow-sm z-10">
                                            {issue.deadline ? new Date(issue.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No deadline'}
                                        </div>
                                        {alertReasons.length > 0 ? (
                                            <div 
                                                className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-500 shadow-sm shrink-0 relative group z-10"
                                            >
                                                <AlertTriangle className="w-5 h-5" />
                                                <div className="absolute right-0 top-12 w-52 bg-black text-white text-xs rounded-xl p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[60] shadow-2xl border border-white/10 pointer-events-none">
                                                    <div className="font-bold mb-2 text-red-400 uppercase tracking-wider text-[10px]">Action Required</div>
                                                    <ul className="list-disc pl-4 space-y-1">
                                                        {alertReasons.map((reason, idx) => (
                                                            <li key={idx} className="text-zinc-300 leading-snug">{reason}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        ) : (
                                            <button className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black hover:bg-gray-50 transition-colors shadow-sm shrink-0 z-10">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" /></svg>
                                            </button>
                                        )}
                                    </div>

                                    {/* Type, Title & Logo */}
                                    <div className="flex justify-between items-start gap-4 mb-8">
                                        <div className="flex-1 min-w-0 pt-1">
                                            <p className={`${theme.text} text-[15px] font-semibold mb-2 capitalize`}>{issue.type}</p>
                                            <h3 className={`${theme.text} text-[26px] font-bold leading-[1.2] line-clamp-3 pr-2`}>{issue.title}</h3>
        {isIdleIssue && <span className="inline-block mt-2 bg-black text-white border border-black text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider" title={`Idle for ${diffDays} days`}>Idle ${diffDays}d</span>}
                                        </div>
                                        <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-white shadow-sm border border-black/5 mt-1 relative">
                                            {issue.assignedTo ? (
                                                issue.assignedTo.photoUrl?.url && issue.assignedTo.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                    <img src={issue.assignedTo.photoUrl.url} alt={issue.assignedTo.firstName} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-lg font-bold text-black">{issue.assignedTo.firstName?.charAt(0)}{issue.assignedTo.lastName?.charAt(0)}</span>
                                                )
                                            ) : (
                                                <span className="text-lg text-black/40 font-bold">?</span>
                                            )}
                                            {issue.assignedTo && <div className="absolute inset-0 bg-black opacity-10"></div> /* Overlay to match Amazon logo darkness slightly if it was an image */}
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mt-auto">
                                        <span className={`border ${theme.tagBorder} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium tracking-wide bg-transparent`}>
                                            {issue.status.replace('_', ' ')}
                                        </span>
                                        <span className={`border ${theme.tagBorder} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium tracking-wide bg-transparent`}>
                                            {issue.priority}
                                        </span>
                                        <span className={`border ${theme.tagBorder} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium bg-transparent`}>
                                            {getDeadlineSlang(issue.deadline, issue.status).text}
                                        </span>
                                    </div>
                                </div>

                                {/* Bottom Section */}
                                <div className="bg-white px-5 py-4 pt-5 pb-5 flex justify-between items-center rounded-b-[24px]">
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-[#1a1a1a] font-bold text-[22px] mb-1">
                                            {issue.estimatedTimeMinutes > 0 ? `${(issue.estimatedTimeMinutes / 60).toFixed(1)}h` : 'No est.'}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1.5 text-gray-400 text-[14px] font-medium">
                                            {issue.assignedTo ? (
                                                <span className="truncate">{issue.assignedTo.firstName} {issue.assignedTo.lastName}</span>
                                            ) : (
                                                <span>Unassigned</span>
                                            )}
                                            
                                            {/* Action Buttons within Bottom Left */}
                                            {issue.assignedTo && String(issue.assignedTo._id) === String(user._id) && (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleUnclaim(e, issue._id); }}
                                                    className="ml-1 text-[11px] font-bold text-red-500 hover:text-red-600 transition-colors bg-red-50 px-2 py-0.5 rounded"
                                                >
                                                    Unclaim
                                                </button>
                                            )}
                                            {!issue.assignedTo && (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleClaim(e, issue._id); }}
                                                    className="ml-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 transition-colors bg-blue-50 px-2 py-0.5 rounded"
                                                >
                                                    Claim
                                                </button>
                                            )}
                                            {(myRole === 'leader' || myRole === 'admin') && (
                                                <div className="ml-1" onClick={e => e.stopPropagation()}>
                                                    <AssignIssueDropdown 
                                                        teamId={teamId} 
                                                        issueId={issue._id} 
                                                        currentAssigneeId={issue.assignedTo?._id || issue.assignedTo}
                                                        onAssign={handleAssign}
                                                        triggerClassName="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <button className="bg-[#1a1a1a] text-white font-bold px-7 py-3 rounded-full text-[15px] hover:bg-black transition-colors shrink-0">
                                        Details
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <CreateIssueModal
                isOpen={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                teamId={teamId}
                projectId={projectId}
                onSuccess={(newIssue) => {
                    setCreateModalOpen(false);
                    dispatch(addIssueToProject({ projectId, issue: newIssue }));
                    if (!typeFilter && !statusFilter && !priorityFilter) {
                        setIssues([newIssue, ...issues]);
                    }
                }}
            />
            <AlertModal
                isOpen={!!alertData}
                onClose={() => setAlertData(null)}
                {...alertData}
            />
        </div>
    );
};

export default IssueListView;
