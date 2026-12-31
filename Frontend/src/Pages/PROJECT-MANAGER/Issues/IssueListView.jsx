import { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { SocketContext } from '../../../socket/SocketContext';
import CreateIssueModal from './CreateIssueModal';
import IssueDetailPanel from './IssueDetailPanel';
import AssignmentBadge from './AssignmentBadge';
import AssignIssueDropdown from './AssignIssueDropdown';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import AlertModal from '../AlertModal';
import { getVanityIssueUrl, getVanityProjectUrl } from '../../../utils/vanityUrls';
import { setProjectIssues, updateIssueInProject, addIssueToProject } from '../../../utils/projectSlice';
import { AlertTriangle, Plus } from 'lucide-react';
import AdvancedFilter from '@/components/ui/AdvancedFilter';


const pastelCards = [
    { topBg: 'bg-[#211e1d]', text: 'text-zinc-100', tagBg: 'bg-white/[0.06]', tagText: 'text-zinc-300' }, // Subtle Warm Charcoal
    { topBg: 'bg-[#1a221f]', text: 'text-zinc-100', tagBg: 'bg-emerald-400/10', tagText: 'text-emerald-200/90' }, // Subtle Sage Charcoal
    { topBg: 'bg-[#1c1d22]', text: 'text-zinc-100', tagBg: 'bg-white/[0.08]', tagText: 'text-zinc-200' }, // Subtle Charcoal
    { topBg: 'bg-[#1a2026]', text: 'text-zinc-100', tagBg: 'bg-sky-400/10', tagText: 'text-sky-200/90' }, // Subtle Slate Blue
    { topBg: 'bg-[#231c20]', text: 'text-zinc-100', tagBg: 'bg-rose-400/10', tagText: 'text-rose-200/90' }, // Subtle Rose Charcoal
    { topBg: 'bg-[#1d1f25]', text: 'text-zinc-100', tagBg: 'bg-white/[0.06]', tagText: 'text-zinc-300' }  // Neutral Graphite
];

const getColorTheme = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return pastelCards[Math.abs(hash) % pastelCards.length];
};

const getDeadlineSlang = (deadline, status) => {
    if (!deadline) return { text: "No rush... for now 👀", color: "text-theme-text-disabled bg-zinc-500/10 border-zinc-500/20" };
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

    return { text: `${diffDays} days left. Cool 😎`, color: "text-theme-text-muted bg-zinc-400/10 border-zinc-400/20" };
};

const IssueListView = ({ teamId, projectId, myRole, initialIssueId, projectTitle, teamName }) => {
    const user = useSelector(store => store.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    
    const cachedIssues = useSelector(store => store.projects?.issuesByProject?.[projectId]);
    const [issues, setIssues] = useState(cachedIssues?.issues || []);
    const [loading, setLoading] = useState(!cachedIssues?.isFetched);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [selectedIssueId, setSelectedIssueId] = useState(initialIssueId || null);
    const [alertData, setAlertData] = useState(null);
    const { socket } = useContext(SocketContext);
    const createButtonRef = useRef(null);

    // Trigger the + Issue button on N+I (simultaneous chord or quick N → I sequence)
    useEffect(() => {
        if (selectedIssueId || createModalOpen) return;

        const pressedKeys = new Set();
        let nPressedAt = 0;
        const SEQUENCE_WINDOW_MS = 800;

        const isEditableTarget = (target) => {
            if (!(target instanceof Element)) return false;
            const tag = target.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
            if (target.isContentEditable) return true;
            return Boolean(target.closest('[contenteditable="true"], .ProseMirror'));
        };

        const clearKeys = () => {
            pressedKeys.clear();
            nPressedAt = 0;
        };

        const handleKeyDown = (e) => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
            if (isEditableTarget(e.target)) return;

            const key = e.key?.toLowerCase();
            if (key !== 'n' && key !== 'i') return;

            const now = Date.now();
            pressedKeys.add(key);

            if (key === 'n') {
                if (pressedKeys.has('i')) {
                    e.preventDefault();
                    clearKeys();
                    createButtonRef.current?.click();
                } else {
                    nPressedAt = now;
                }
                return;
            }

            if (key === 'i' && (pressedKeys.has('n') || now - nPressedAt <= SEQUENCE_WINDOW_MS)) {
                e.preventDefault();
                clearKeys();
                createButtonRef.current?.click();
            }
        };

        const handleKeyUp = (e) => {
            const key = e.key?.toLowerCase();
            if (key === 'n' || key === 'i') {
                pressedKeys.delete(key);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('blur', clearKeys);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('blur', clearKeys);
        };
    }, [selectedIssueId, createModalOpen]);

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
    const [filters, setFilters] = useState({
        type: '',
        status: '',
        priority: ''
    });

    const typeFilter = filters.type;
    const statusFilter = filters.status;
    const priorityFilter = filters.priority;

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



    if (selectedIssueId) {
        return (
            <IssueDetailPanel
                teamId={teamId}
                issueId={selectedIssueId}
                myRole={myRole}
                onBack={() => {
                    setSelectedIssueId(null);
                    navigate(`${getVanityProjectUrl({ _id: projectId, title: projectTitle, teamName: teamName })}/issues`, { replace: true, state: location.state });
                    fetchIssues();
                }}
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-row justify-between items-center gap-3">
                <div className="flex flex-wrap gap-2">
                    <AdvancedFilter
                        title="Filter Issues"
                        config={[
                            {
                                id: 'type',
                                label: 'Type',
                                options: [
                                    { value: '', label: 'Any' },
                                    { value: 'issue', label: 'Issue' },
                                    { value: 'feature', label: 'Feature' },
                                    { value: 'problem', label: 'Problem' }
                                ]
                            },
                            {
                                id: 'status',
                                label: 'Status',
                                options: [
                                    { value: '', label: 'Any' },
                                    { value: 'open', label: 'Open' },
                                    { value: 'in_progress', label: 'In Progress' },
                                    { value: 'done', label: 'Done' }
                                ]
                            },
                            {
                                id: 'priority',
                                label: 'Priority',
                                options: [
                                    { value: '', label: 'Any' },
                                    { value: 'low', label: 'Low' },
                                    { value: 'medium', label: 'Medium' },
                                    { value: 'high', label: 'High' },
                                    { value: 'urgent', label: 'Urgent' }
                                ]
                            }
                        ]}
                        value={filters}
                        onChange={setFilters}
                    />
                </div>

                {/* Solid White + Issue Action Button with N + I Keycap Hint */}
                <button
                    ref={createButtonRef}
                    type="button"
                    onClick={() => setCreateModalOpen(true)}
                    className="h-11 px-4 shrink-0 rounded-2xl bg-white hover:bg-zinc-200 active:scale-95 text-black inline-flex items-center justify-center gap-2 sm:gap-2.5 transition-all duration-200 cursor-pointer shadow-[0_6px_20px_rgba(255,255,255,0.12)] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black whitespace-nowrap"
                    title="New Issue (N + I)"
                    aria-label="New Issue (N + I)"
                    aria-keyshortcuts="n i"
                >
                    <Plus size={18} className="text-black shrink-0" strokeWidth={2.5} />
                    <span className="text-[14px] font-bold tracking-tight text-black leading-none">
                        Issue
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 select-none pl-0.5" aria-hidden="true">
                        <kbd className="min-w-[20px] h-5 px-1.5 rounded-md bg-black/[0.08] text-black/80 font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none">
                            N
                        </kbd>
                        <span className="text-[10px] font-semibold text-black/45 leading-none">+</span>
                        <kbd className="min-w-[20px] h-5 px-1.5 rounded-md bg-black/[0.08] text-black/80 font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none">
                            I
                        </kbd>
                    </span>
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-56 bg-[#15161a] rounded-[32px] animate-pulse"></div>)}
                </div>
            ) : issues.length === 0 ? (
                <div className="text-center py-12 bg-[#15161a] rounded-2xl">
                    <p className="text-zinc-400 font-medium">No issues found. Create one to get started.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                                    navigate(getVanityIssueUrl({ _id: projectId, title: projectTitle, teamName: teamName }, issue), { replace: true, state: location.state });
                                }}
                                className="flex flex-col bg-[#15161a] hover:bg-[#1b1c21] rounded-[32px] cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1 shadow-[0_4px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.65)] p-2 group"
                            >
                                {/* Inner Subtle Charcoal Top Section */}
                                <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                                    {/* Deadline & Alert / Open Arrow */}
                                    <div className="flex justify-between items-start mb-8 relative">
                                        <div className="bg-[#121317]/80 backdrop-blur-sm text-zinc-100 text-[13px] font-bold px-4 py-2 rounded-full z-10">
                                            {issue.deadline ? new Date(issue.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No deadline'}
                                        </div>
                                        {alertReasons.length > 0 ? (
                                            <div 
                                                className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center text-red-400 shrink-0 relative group/alert z-10"
                                            >
                                                <AlertTriangle className="w-5 h-5" />
                                                <div className="absolute right-0 top-12 w-52 bg-[#191a20] text-zinc-100 text-xs rounded-xl p-3 opacity-0 invisible group-hover/alert:opacity-100 group-hover/alert:visible transition-all z-[60] shadow-2xl pointer-events-none">
                                                    <div className="font-bold mb-2 text-red-400 uppercase tracking-wider text-[10px]">Action Required</div>
                                                    <ul className="list-disc pl-4 space-y-1">
                                                        {alertReasons.map((reason, idx) => (
                                                            <li key={idx} className="text-zinc-300 leading-snug">{reason}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                className="w-10 h-10 rounded-full bg-[#121317]/80 backdrop-blur-sm flex items-center justify-center text-zinc-200 hover:bg-[#272930] hover:text-white transition-colors shrink-0 z-10"
                                                aria-label="Open issue"
                                            >
                                                <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" /></svg>
                                            </button>
                                        )}
                                    </div>

                                    {/* Type, Title & Assignee Avatar */}
                                    <div className="flex justify-between items-start gap-4 mb-8">
                                        <div className="flex-1 min-w-0 pt-1">
                                            <p className="text-zinc-400 text-[13px] font-semibold mb-1.5 uppercase tracking-wide">{issue.type}</p>
                                            <h3 className={`${theme.text} text-[22px] sm:text-[24px] font-bold leading-[1.2] line-clamp-3 pr-2`}>{issue.title}</h3>
                                            {isIdleIssue && (
                                                <span
                                                    className="inline-block mt-2.5 bg-amber-500/15 text-amber-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider"
                                                    title={`Idle for ${diffDays} days`}
                                                >
                                                    Idle {diffDays}d
                                                </span>
                                            )}
                                        </div>
                                        <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-[#262830] shadow-sm mt-1 relative">
                                            {issue.assignedTo ? (
                                                issue.assignedTo.photoUrl?.url && issue.assignedTo.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                    <img src={issue.assignedTo.photoUrl.url} alt={issue.assignedTo.firstName} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-lg font-bold text-zinc-100">{issue.assignedTo.firstName?.charAt(0)}{issue.assignedTo.lastName?.charAt(0)}</span>
                                                )
                                            ) : (
                                                <span className="text-lg text-zinc-400 font-bold">?</span>
                                            )}
                                            {issue.assignedTo && <div className="absolute inset-0 bg-black/10"></div>}
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mt-auto">
                                        <span className={`${theme.tagBg} ${theme.tagText} px-3.5 py-1.5 rounded-full text-[12px] font-medium tracking-wide uppercase`}>
                                            {issue.status.replace('_', ' ')}
                                        </span>
                                        <span className={`${theme.tagBg} ${theme.tagText} px-3.5 py-1.5 rounded-full text-[12px] font-medium tracking-wide uppercase`}>
                                            {issue.priority}
                                        </span>
                                        <span className={`${theme.tagBg} ${theme.tagText} px-3.5 py-1.5 rounded-full text-[12px] font-medium`}>
                                            {getDeadlineSlang(issue.deadline, issue.status).text}
                                        </span>
                                    </div>
                                </div>

                                {/* Bottom Section */}
                                <div className="bg-transparent px-5 py-4 pt-5 pb-5 flex justify-between items-center gap-3 rounded-b-[24px]">
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-zinc-100 font-bold text-[20px] mb-1">
                                            {issue.estimatedTimeMinutes > 0 ? `${(issue.estimatedTimeMinutes / 60).toFixed(1)}h` : 'No est.'}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1.5 text-zinc-400 text-[13px] font-medium">
                                            {issue.assignedTo ? (
                                                <span className="truncate max-w-[140px]">{issue.assignedTo.firstName} {issue.assignedTo.lastName}</span>
                                            ) : (
                                                <span>Unassigned</span>
                                            )}
                                            
                                            {/* Action Buttons within Bottom Left */}
                                            {issue.assignedTo && String(issue.assignedTo._id) === String(user._id) && (
                                                <button 
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); handleUnclaim(e, issue._id); }}
                                                    className="ml-0.5 text-[11px] font-bold text-red-300 hover:text-red-200 transition-colors bg-red-500/15 hover:bg-red-500/25 px-2.5 py-0.5 rounded-lg cursor-pointer"
                                                >
                                                    Unclaim
                                                </button>
                                            )}
                                            {!issue.assignedTo && (
                                                <button 
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); handleClaim(e, issue._id); }}
                                                    className="ml-0.5 text-[11px] font-bold text-zinc-100 hover:text-white transition-colors bg-white/[0.1] hover:bg-white/[0.18] px-2.5 py-0.5 rounded-lg cursor-pointer"
                                                >
                                                    Claim
                                                </button>
                                            )}
                                            {(myRole === 'leader' || myRole === 'admin') && (
                                                <div className="ml-0.5" onClick={e => e.stopPropagation()}>
                                                    <AssignIssueDropdown 
                                                        teamId={teamId} 
                                                        issueId={issue._id} 
                                                        issueTitle={issue.title}
                                                        issueAllocatedHours={issue.allocatedTime || (issue.estimatedTimeMinutes ? issue.estimatedTimeMinutes / 60 : 0)}
                                                        currentAssigneeId={issue.assignedTo?._id || issue.assignedTo}
                                                        onAssign={handleAssign}
                                                        triggerClassName="text-[11px] font-bold text-zinc-200 hover:text-white bg-white/[0.08] hover:bg-white/[0.14] px-2.5 py-0.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <button
                                        type="button"
                                        className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-2.5 rounded-full text-[14px] transition-colors shrink-0 cursor-pointer"
                                    >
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
