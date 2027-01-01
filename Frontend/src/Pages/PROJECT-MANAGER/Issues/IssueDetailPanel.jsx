import { useState, useEffect, useRef, useId } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { useSelector, useDispatch } from 'react-redux';
import { setIssueDetail } from '../../../utils/projectSlice';
import { useNavigate } from 'react-router-dom';
import AssignmentBadge from './AssignmentBadge';
import AssignIssueDropdown from './AssignIssueDropdown';
import DeleteConfirmModal from "../DeleteConfirmModal";
import AlertModal from "../AlertModal";
import IssueLedgerHistory from "../../../components/Issues/IssueLedgerHistory";
import IssueLinksModal from './IssueLinksModal';
import IssueComments from './IssueComments';
import DescriptionGenerator from './DescriptionGenerator';
import VerificationContractView from '../../../components/Issues/VerificationContract/VerificationContractView';
import EvidenceSubmissionSection from '../../../components/Issues/Evidence/EvidenceSubmissionSection';
import ProjectMarkdownRenderer from '../../../components/ProjectMarkdown/ProjectMarkdownRenderer';
import ProjectMarkdownEditor from '../../../components/ProjectMarkdown/ProjectMarkdownEditor';
import { ExpandableMistBlock } from '../../../components/WritingBench';
import CustomSelect from '@/components/ui/CustomSelect';

const getDeadlineSlang = (deadline, status) => {
    if (!deadline) return { text: "No rush... for now 👀", color: "text-theme-text-disabled bg-zinc-500/10 border-zinc-500/20" };
    if (status === 'done') return { text: "Done & dusted! ✅", color: "text-[#3291FF] bg-[#0070F3]/10 border-[#0070F3]/20" };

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
        return { text: slangs[idx], color: "text-[#0070F3] bg-[#0070F3]/10 border-[#0070F3]/20 font-bold" };
    }

    if (diffDays === 1) {
        const slangs = [
            "One day left !! 🔥",
            "Tomorrow! Wake up! ⏰",
            "Panic mode: active! 😱"
        ];
        const idx = Math.abs(target.getTime()) % slangs.length;
        return { text: slangs[idx], color: "text-[#3291FF] bg-[#0070F3]/10 border-[#0070F3]/20 font-semibold" };
    }

    if (diffDays <= 3) {
        return { text: `${diffDays} days left! Hurry! 🏃‍♂️`, color: "text-[#3291FF] bg-[#0070F3]/10 border-[#0070F3]/20 font-medium" };
    }

    return { text: `${diffDays} days left. Cool 😎`, color: "text-theme-text-muted bg-zinc-400/10 border-zinc-400/20" };
};

const IssueDetailPanel = ({ teamId, issueId, onBack, myRole }) => {
    const navigate = useNavigate();
    const user = useSelector(store => store.user?.user?.DATA || store.user);
    const dispatch = useDispatch();
    const cachedIssueDetail = useSelector(store => store.projects?.issueDetails?.[issueId]);
    const [issue, setIssue] = useState(cachedIssueDetail?.issue || null);
    const [loading, setLoading] = useState(!cachedIssueDetail?.isFetched);
    const [error, setError] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
    const [archiving, setArchiving] = useState(false);
    const [ledgerHistory, setLedgerHistory] = useState([]);
    const [alertData, setAlertData] = useState(null);
    const [hasActiveContract, setHasActiveContract] = useState(false);
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
    const [addingLink, setAddingLink] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const editTitleInputId = useId();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAddLink = async (linkData, callback) => {
        setAddingLink(true);
        try {
            const updatedLinks = [...(issue.links || []), linkData];
            const res = await axios.patch(`${BASE_URL}/teams/${teamId}/issues/${issueId}`, { links: updatedLinks }, { withCredentials: true });
            setIssue(res.data.issue);
            try { 
                const ledgerRes = await axios.get(`${BASE_URL}/issues/${issueId}/ledger`, { withCredentials: true }); 
                setLedgerHistory(ledgerRes.data.history || []); 
            } catch {
                // Ignore ledger refresh failure
            }
            setAlertData({ type: 'success', message: 'Issue link saved successfully!' });
            if (callback) callback(true);
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to add issue link" });
            if (callback) callback(false);
        } finally {
            setAddingLink(false);
        }
    };

    const handleRemoveLink = async (indexToRemove) => {
        try {
            const updatedLinks = (issue.links || []).filter((_, i) => i !== indexToRemove);
            const res = await axios.patch(`${BASE_URL}/teams/${teamId}/issues/${issueId}`, { links: updatedLinks }, { withCredentials: true });
            setIssue(res.data.issue);
            setAlertData({ type: 'info', message: 'Link removed.' });
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to remove issue link" });
        }
    };

    const handleEditLink = async (indexToEdit, updatedLinkData, callback) => {
        setAddingLink(true);
        try {
            const updatedLinks = [...(issue.links || [])];
            updatedLinks[indexToEdit] = updatedLinkData;
            const res = await axios.patch(`${BASE_URL}/teams/${teamId}/issues/${issueId}`, { links: updatedLinks }, { withCredentials: true });
            setIssue(res.data.issue);
            setAlertData({ type: 'success', message: 'Issue link updated successfully!' });
            if (callback) callback(true);
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to update issue link" });
            if (callback) callback(false);
        } finally {
            setAddingLink(false);
        }
    };

    // Inline edit state
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ title: '', description: '', status: '', priority: '', deadline: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (cachedIssueDetail?.isFetched) {
            setIssue(cachedIssueDetail.issue);
            setHasActiveContract(cachedIssueDetail.hasActiveContract || false);
            setEditData({
                title: cachedIssueDetail.issue.title,
                description: cachedIssueDetail.issue.description,
                status: cachedIssueDetail.issue.status,
                priority: cachedIssueDetail.issue.priority,
                deadline: cachedIssueDetail.issue.deadline ? new Date(cachedIssueDetail.issue.deadline).toISOString().split('T')[0] : ''
            });
            setLoading(false);
        } else {
            fetchIssue();
        }
    }, [issueId, cachedIssueDetail?.isFetched]);

    const fetchIssue = async () => {
        try {
            if (!cachedIssueDetail?.isFetched) setLoading(true);
            const res = await axios.get(`${BASE_URL}/teams/${teamId}/issues/${issueId}`, { withCredentials: true });
            
            // Dispatch to Redux to cache it
            dispatch(setIssueDetail({
                issueId,
                issue: res.data.issue,
                hasActiveContract: res.data.hasActiveContract || false
            }));
            
            // Local state will be updated via the useEffect watching cachedIssueDetail
        } catch (err) {
            setError(err.response?.data?.error || "Failed to load issue");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await axios.patch(`${BASE_URL}/teams/${teamId}/issues/${issueId}`, editData, { withCredentials: true });

            // Note: The patch might not return populated assignedTo if the backend doesn't populate it on patch,
            // so we might just fetch the issue again to ensure we have the populated object.
            fetchIssue();
            setIsEditing(false);
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to update issue" });
        } finally {
            setSaving(false);
        }
    };

    const handleClaim = async () => {
        try {
            await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/claim`, {}, { withCredentials: true });
            fetchIssue();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to claim issue" });
        }
    };

    const handleUnclaim = async () => {
        try {
            await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/unclaim`, {}, { withCredentials: true });
            fetchIssue();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to unclaim issue" });
        }
    };

    const handleArchive = async () => {
        setArchiving(true);
        try {
            await axios.patch(`${BASE_URL}/teams/${teamId}/issues/${issueId}/archive`, {}, { withCredentials: true });
            setIsArchiveModalOpen(false);
            onBack();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to archive issue" });
            setArchiving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await axios.delete(`${BASE_URL}/teams/${teamId}/issues/${issueId}`, { withCredentials: true });
            setIsDeleteModalOpen(false);
            onBack();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to delete issue" });
            setDeleting(false);
        }
    };

    if (loading || !issue) return <div className="text-theme-text-disabled animate-pulse">Loading issue details...</div>;
    if (error) return <div className="text-red-400">{error}</div>;

    const getTypeIcon = (type) => {
        switch (type) {
            case 'feature': return <span className="flex items-center gap-1.5 text-[#3291FF] text-xs font-bold uppercase tracking-wider bg-[#0070F3]/10 px-2 py-1 rounded border border-[#0070F3]/20"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> Feature</span>;
            case 'problem': return <span className="flex items-center gap-1.5 text-rose-400 text-xs font-bold uppercase tracking-wider bg-rose-400/10 px-2 py-1 rounded border border-rose-400/20"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg> Problem</span>;
            default: return <span className="flex items-center gap-1.5 text-blue-400 text-xs font-bold uppercase tracking-wider bg-blue-400/10 px-2 py-1 rounded border border-blue-400/20"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg> Issue</span>;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'bg-theme-bg-secondary text-theme-text-secondary border-white/[0.08]';
            case 'in_progress': return 'bg-[#0070F3]/10 text-[#3291FF] border-[#0070F3]/20';
            case 'done': return 'bg-white/[0.08] text-theme-text-primary border-white/[0.12]';
            default: return 'bg-theme-bg-secondary text-theme-text-muted border-theme-border-primary/10';
        }
    };

    const getVerificationStatusColor = (status) => {
        switch (status) {
            case 'VERIFIED': return 'bg-[#0070F3]/10 text-[#3291FF] border-[#0070F3]/20';
            case 'PARTIALLY_VERIFIED': return 'bg-[#0070F3]/10 text-[#3291FF] border-[#0070F3]/20';
            case 'NOT_ADDRESSED': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
            case 'NEEDS_HUMAN_REVIEW': return 'bg-white/10 text-zinc-300 border-white/20';
            default: return 'bg-zinc-500/10 text-theme-text-muted border-zinc-500/20';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 'high': return 'bg-[#0070F3]/10 text-[#3291FF] border-[#0070F3]/20';
            case 'medium': return 'bg-theme-bg-tertiary text-theme-text-secondary border-white/[0.08]';
            case 'low': return 'bg-theme-bg-secondary text-theme-text-muted border-theme-border-primary/10';
            default: return 'bg-theme-bg-secondary text-theme-text-muted border-theme-border-primary/10';
        }
    };

    const canArchive = myRole === 'leader' || myRole === 'admin' || String(issue.createdBy) === String(user._id);
    const canDelete = myRole === 'leader' || myRole === 'admin';

    return (
        <div className="relative animate-in fade-in slide-in-from-bottom-4 duration-300 w-full h-full">
            <button onClick={onBack} className="text-theme-text-disabled hover:text-theme-text-primary flex items-center gap-2 text-sm mb-6 transition-colors font-semibold">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m15 18l-6-6l6-6" /></svg>
                Back to Issues
            </button>

            <div className="absolute top-6 right-6 z-20 flex items-center gap-2" ref={menuRef}>
                <button
                    onClick={() => navigate('/app/discussions', { state: { openTeamId: teamId, openConversationId: issueId } })}
                    title="Open Discussion"
                    className="p-2.5 text-theme-text-muted hover:text-theme-text-primary bg-theme-bg-secondary hover:bg-theme-bg-tertiary rounded-xl transition-colors border border-theme-border-primary/10 flex items-center justify-center shadow-sm"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                </button>

                <div className="relative">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        title="Issue Options"
                        className="p-2.5 text-theme-text-muted hover:text-theme-text-primary bg-theme-bg-secondary hover:bg-theme-bg-tertiary rounded-xl transition-colors border border-theme-border-primary/10 flex items-center justify-center shadow-sm"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                    </button>

                    {isMenuOpen && (
                        <div className="absolute right-0 mt-2 w-52 bg-theme-bg-primary border border-white/[0.08] rounded-xl shadow-2xl py-2 overflow-hidden animate-in fade-in zoom-in-95 duration-150 z-30">
                            <button
                                onClick={() => { setIsMenuOpen(false); setIsLinkModalOpen(true); }}
                                className="w-full text-left px-4 py-2.5 text-xs font-bold text-theme-text-primary hover:bg-theme-bg-tertiary flex items-center justify-between transition-colors"
                            >
                                <span className="flex items-center gap-2.5">
                                    <svg className="w-4 h-4 text-theme-text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                    Issue Links
                                </span>
                                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full font-semibold text-theme-text-secondary">
                                    {issue?.links?.length || 0}
                                </span>
                            </button>
                            {(canArchive || canDelete) && (
                                <div className="border-t border-theme-border-primary/10 my-1" />
                            )}
                            {canArchive && (
                                <button
                                    onClick={() => { setIsMenuOpen(false); setIsArchiveModalOpen(true); }}
                                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#3291FF] hover:bg-[#0070F3]/10 flex items-center gap-2.5 transition-colors"
                                >
                                    <svg className="w-4 h-4 text-[#3291FF] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
                                    Archive Issue
                                </button>
                            )}
                            {canDelete && (
                                <button
                                    onClick={() => { setIsMenuOpen(false); setIsDeleteModalOpen(true); }}
                                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-red-400 hover:bg-red-500/10 flex items-center gap-2.5 transition-colors"
                                >
                                    <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    Delete Issue
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {isEditing ? (
                <div className="space-y-4">
                    <div>
                        <label htmlFor={editTitleInputId} className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Title *</label>
                        <input
                            id={editTitleInputId}
                            type="text"
                            required
                            value={editData.title}
                            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                            maxLength={200}
                            placeholder="Brief summary..."
                            className="w-full bg-theme-bg-secondary border border-white/[0.08] rounded-xl px-4 py-2.5 text-theme-text-primary font-bold text-xl placeholder-zinc-600 focus:outline-none focus:border-white/[0.2] transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <DescriptionGenerator
                            headerLeft={
                                <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider">
                                    Description
                                </label>
                            }
                            title={editData.title}
                            currentDescription={editData.description}
                            projectContext={{ type: issue.type }}
                            onGenerated={(newDesc) => setEditData({ ...editData, description: newDesc })}
                        />
                        <ProjectMarkdownEditor
                            value={editData.description}
                            onChange={(val) => setEditData({ ...editData, description: val })}
                            placeholder="Provide more details or generate one automatically..."
                        />
                    </div>
                    <div className="flex flex-wrap gap-3 items-end">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-theme-text-disabled uppercase font-semibold">Status</label>
                            <CustomSelect
                                value={editData.status}
                                onChange={e => setEditData({ ...editData, status: e.target.value })}
                                className="bg-theme-bg-secondary border border-white/[0.08] rounded-xl px-3.5 py-2 text-theme-text-primary text-sm font-semibold focus:outline-none focus:border-white/[0.2] transition-colors"
                            >
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="done">Done</option>
                            </CustomSelect>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-theme-text-disabled uppercase font-semibold">Priority</label>
                            <CustomSelect
                                value={editData.priority}
                                onChange={e => setEditData({ ...editData, priority: e.target.value })}
                                className="bg-theme-bg-secondary border border-white/[0.08] rounded-xl px-3.5 py-2 text-theme-text-primary text-sm font-semibold focus:outline-none focus:border-white/[0.2] transition-colors"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </CustomSelect>
                        </div>
                        <div className="flex flex-col gap-1 min-w-[150px]">
                            <label className="text-[10px] text-theme-text-disabled uppercase font-semibold">Deadline</label>
                            <input
                                type="date"
                                value={editData.deadline || ''}
                                onChange={e => setEditData({ ...editData, deadline: e.target.value })}
                                className="bg-theme-bg-secondary border border-white/[0.08] rounded-xl px-3.5 py-2 text-theme-text-primary text-sm font-semibold focus:outline-none focus:border-white/[0.2] transition-colors"
                            />
                        </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button onClick={handleSave} disabled={saving} className="bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-bold px-5 py-2 rounded-xl text-sm transition-all shadow-[0_0_15px_rgba(255,255,255,0.15)] active:scale-95">
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button onClick={() => setIsEditing(false)} className="bg-theme-bg-secondary hover:bg-theme-bg-tertiary border border-theme-border-primary/10 text-theme-text-secondary font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <div>
                    <div className="mb-4 flex items-center justify-between">
                        {getTypeIcon(issue.type)}
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                        <h2 className="text-2xl sm:text-3xl font-bold text-theme-text-primary tracking-tight">{issue.title}</h2>
                        <button onClick={() => setIsEditing(true)} className="text-theme-text-disabled hover:text-theme-text-primary transition-colors p-1 rounded hover:bg-theme-bg-tertiary" title="Edit Issue">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83l3.75 3.75z" /></svg>
                        </button>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl p-4">
                        <div className="flex-1 space-y-1.5">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-theme-text-disabled">Human Claim</span>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-[11px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-lg border ${getStatusColor(issue.status)}`}>
                                    {issue.status.replace('_', ' ')}
                                </span>
                                <span className={`text-[11px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-lg border ${getPriorityColor(issue.priority)}`}>
                                    {issue.priority}
                                </span>
                                <span className={`text-[11px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-lg border ${getDeadlineSlang(issue.deadline, issue.status).color}`}>
                                    {getDeadlineSlang(issue.deadline, issue.status).text}
                                </span>
                            </div>
                        </div>
                        <div className="hidden sm:block w-px h-12 bg-theme-bg-tertiary"></div>
                        <div className="flex-1 space-y-1.5">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-theme-text-disabled">Engineering Verification</span>
                            <div className="flex items-center gap-2">
                                <span className={`text-[11px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-lg border ${getVerificationStatusColor(issue.verificationStatus)}`}>
                                    {issue.verificationStatus ? issue.verificationStatus.replace(/_/g, ' ') : 'UNVERIFIED'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-theme-border-primary/10/50 mb-8 grid grid-cols-1 xl:grid-cols-2 gap-8 items-stretch">
                        <div className="flex flex-col h-full relative group">
                            <h3 className="text-[11px] font-bold text-theme-text-disabled uppercase tracking-widest mb-3 flex items-center gap-2">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" /></svg>
                                Issue Description
                            </h3>
                            <div className="flex-1 bg-[#0b0c0f] rounded-2xl p-6 shadow-[0_6px_28px_rgba(0,0,0,0.45)] overflow-x-auto overflow-y-auto scrollbar-none max-h-[85vh] xl:max-h-none xl:h-full custom-scrollbar transition-all duration-300">
                                <ExpandableMistBlock collapsedHeight={340} mistColor="#0b0c0f">
                                    <ProjectMarkdownRenderer content={issue.description} />
                                </ExpandableMistBlock>
                            </div>
                        </div>
                        
                        <div className="flex flex-col h-full relative group">
                            <h3 className="text-[11px] font-bold text-theme-text-disabled uppercase tracking-widest mb-3 flex items-center gap-2">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                Verification Contract
                            </h3>
                            <div className="flex-1 shadow-[0_0_40px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden transition-all duration-300 group-hover:shadow-[0_0_50px_rgba(16,185,129,0.05)]">
                                <VerificationContractView 
                                    teamId={teamId} 
                                    issueId={issueId} 
                                    myRole={myRole} 
                                    onContractChange={(hasContract) => setHasActiveContract(Boolean(hasContract))}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 mb-8">
                        <div>
                            <h3 className="text-xs font-semibold text-theme-text-muted uppercase tracking-wider mb-2.5">Assignment</h3>

                            {issue.assignedTo ? (
                                <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl p-3 md:p-5 shadow-sm">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-theme-bg-overlay flex items-center justify-center overflow-hidden shrink-0 border border-theme-border-primary/10">
                                            {issue.assignedTo.photoUrl?.url && issue.assignedTo.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                <img src={issue.assignedTo.photoUrl.url} alt={issue.assignedTo.firstName} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-xs font-bold text-theme-text-primary">{issue.assignedTo.firstName?.charAt(0).toUpperCase()}{issue.assignedTo.lastName?.charAt(0).toUpperCase()}</span>
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-bold text-theme-text-primary truncate">{issue.assignedTo.firstName} {issue.assignedTo.lastName}</div>
                                            <div className="mt-1"><AssignmentBadge source={issue.assignmentSource} /></div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 pt-3 border-t border-theme-border-primary/10">
                                        {String(issue.assignedTo._id) === String(user._id) && (
                                            <button
                                                onClick={handleUnclaim}
                                                className="text-xs font-semibold text-theme-text-muted hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-theme-bg-tertiary w-full text-center border border-transparent hover:border-red-400/20"
                                            >
                                                Unclaim Issue
                                            </button>
                                        )}
                                        {(myRole === 'leader' || myRole === 'admin') && (
                                            <div className="flex-1">
                                                <AssignIssueDropdown
                                                    teamId={teamId}
                                                    issueId={issue._id}
                                                    issueTitle={issue.title}
                                                    issueAllocatedHours={issue.allocatedTime || (issue.estimatedTimeMinutes ? issue.estimatedTimeMinutes / 60 : 0)}
                                                    currentAssigneeId={issue.assignedTo._id}
                                                    onAssign={() => fetchIssue()}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-theme-bg-secondary border border-dashed border-white/[0.08] rounded-xl p-4 md:p-6 text-center h-full flex flex-col justify-center">
                                    <div className="w-10 h-10 mx-auto rounded-full bg-theme-bg-tertiary border border-white/[0.08] flex items-center justify-center mb-2.5">
                                        <span className="text-theme-text-muted text-sm font-bold">?</span>
                                    </div>
                                    <div className="text-sm font-bold text-theme-text-secondary mb-1">Unassigned</div>
                                    <p className="text-xs text-theme-text-disabled mb-4">No team member is currently taking ownership of this task.</p>

                                    <div className="flex flex-col gap-2.5">
                                        <button
                                            onClick={handleClaim}
                                            disabled={!hasActiveContract}
                                            className={`w-full text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all ${hasActiveContract
                                                ? "text-theme-text-primary hover:text-black bg-white/10 hover:bg-white border border-theme-border-primary/20 active:scale-95"
                                                : "text-zinc-600 bg-theme-border-primary/5 border border-theme-border-primary/10 cursor-not-allowed"
                                                }`}
                                        >
                                            {hasActiveContract ? "Claim this Issue" : "Awaiting Verification Contract"}
                                        </button>

                                        {(myRole === 'leader' || myRole === 'admin') && (
                                            <div className="mt-1">
                                                <AssignIssueDropdown
                                                    teamId={teamId}
                                                    issueId={issue._id}
                                                    issueTitle={issue.title}
                                                    issueAllocatedHours={issue.allocatedTime || (issue.estimatedTimeMinutes ? issue.estimatedTimeMinutes / 60 : 0)}
                                                    currentAssigneeId={null}
                                                    onAssign={() => fetchIssue()}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <EvidenceSubmissionSection
                                teamId={teamId}
                                issueId={issueId}
                                contractVersion={issue.contractVersion || 1}
                                projectId={issue.projectId?._id || issue.projectId}
                                hasActiveContract={hasActiveContract}
                                isAssigned={Boolean(issue.assignedTo)}
                            />
                        </div>

                        <div className="mt-8">
                            <IssueLedgerHistory history={ledgerHistory} />
                        </div>
                    </div>

                    <IssueComments issueId={issueId} teamId={teamId} currentUserId={user?._id} />
                </div>
            )}

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                itemType="Issue"
                itemName={issue?.title}
                loading={deleting}
            />
            <DeleteConfirmModal
                isOpen={isArchiveModalOpen}
                onClose={() => setIsArchiveModalOpen(false)}
                onConfirm={handleArchive}
                title="Archive Issue"
                itemType="Issue"
                itemName={issue?.title}
                requiredText="ARCHIVE"
                description="You are about to archive this issue. It will be removed from active board listings."
                warning="Archived issues are hidden from ongoing sprint tasks."
                buttonText="Archive Issue"
                theme="amber"
                loading={archiving}
            />
            <AlertModal
                isOpen={!!alertData}
                onClose={() => setAlertData(null)}
                {...alertData}
            />
            <IssueLinksModal
                isOpen={isLinkModalOpen}
                onClose={() => setIsLinkModalOpen(false)}
                issue={issue}
                myRole={myRole}
                onAddLink={handleAddLink}
                onRemoveLink={handleRemoveLink}
                onEditLink={handleEditLink}
                loading={addingLink}
            />
        </div >
    );
};

export default IssueDetailPanel;
