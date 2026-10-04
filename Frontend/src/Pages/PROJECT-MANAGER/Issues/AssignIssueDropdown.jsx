import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { 
    Search, UserCheck, ShieldAlert, Sparkles, Check, 
    X, AlertTriangle, Clock, ArrowRight, UserPlus
} from 'lucide-react';
import BASE_URL from '../../auth/baseURL';
import AlertModal from '../AlertModal';

const AssignIssueDropdown = ({ 
    teamId, 
    issueId, 
    issueTitle = "Issue",
    currentAssigneeId, 
    onAssign, 
    triggerClassName, 
    issueAllocatedHours = 0 
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [heatmapData, setHeatmapData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [assigningId, setAssigningId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [alertData, setAlertData] = useState(null);
    
    // For reassignment reason modal state
    const [reassignTarget, setReassignTarget] = useState(null);
    const [reassignReason, setReassignReason] = useState('Reassigned by Team Leader / PM');

    const fetchMembers = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}/teams/${teamId}/capacity-heatmap`, { withCredentials: true });
            setHeatmapData(res.data.heatmapData || []);
        } catch (err) {
            console.error("Failed to fetch capacities", err);
        } finally {
            setLoading(false);
        }
    };

    const openModal = () => {
        setIsOpen(true);
        fetchMembers();
    };

    const closeModal = () => {
        setIsOpen(false);
        setReassignTarget(null);
        setSearchQuery('');
    };

    // Close on escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') closeModal();
        };
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const executeAssignment = async (userId, isReassign, customReason) => {
        setAssigningId(userId);
        try {
            const endpoint = isReassign ? 'reassign' : 'assign';
            const payload = isReassign 
                ? { newUserId: userId, reason: customReason || "Reassigned by PM" } 
                : { userId };
            const res = await axios.post(`${BASE_URL}/teams/${teamId}/issues/${issueId}/${endpoint}`, payload, { withCredentials: true });
            
            if (onAssign) onAssign(res.data.issue);
            closeModal();
        } catch (err) {
            setAlertData({ 
                type: 'error', 
                message: err.response?.data?.error || "Failed to assign issue." 
            });
        } finally {
            setAssigningId(null);
        }
    };

    const handleSelectDeveloper = (user) => {
        const isCurrentAssignee = String(currentAssigneeId) === String(user._id);
        if (isCurrentAssignee) return;

        if (currentAssigneeId) {
            // Need reassignment with reason
            setReassignTarget(user);
        } else {
            // Direct assignment
            executeAssignment(user._id, false);
        }
    };

    // Filter members
    const filteredMembers = heatmapData.filter(item => {
        if (!item.developer) return false;
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        const name = `${item.developer.firstName || ''} ${item.developer.lastName || ''}`.toLowerCase();
        const email = (item.developer.email || '').toLowerCase();
        return name.includes(query) || email.includes(query);
    });

    // Best candidate recommendation (lowest load ratio that won't exceed cap)
    const recommendedDevId = (() => {
        const eligible = heatmapData.filter(item => {
            if (!item.developer) return false;
            if (String(item.developer._id) === String(currentAssigneeId)) return false;
            const cap = item.capacity;
            return (cap.committedHours + issueAllocatedHours) <= cap.capacityCeiling;
        });
        if (eligible.length === 0) return null;
        eligible.sort((a, b) => a.capacity.committedHours - b.capacity.committedHours);
        return eligible[0]?.developer?._id;
    })();

    return (
        <>
            {/* Trigger Button */}
            <button
                type="button"
                onClick={(e) => { 
                    e.stopPropagation(); 
                    openModal(); 
                }}
                className={triggerClassName || "text-xs font-semibold text-theme-text-muted hover:text-theme-text-primary flex items-center gap-1.5 transition-colors px-2.5 py-1 rounded-lg hover:bg-theme-bg-tertiary border border-transparent hover:border-white/[0.08]"}
            >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Assign</span>
            </button>

            {/* Modal Dialog with Backdrop */}
            <AnimatePresence>
                {isOpen && (
                    <div 
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
                        onClick={closeModal}
                    >
                        {/* Backdrop */}
                        <Motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-theme-bg-primary/80 backdrop-blur-md" 
                        />

                        {/* Modal Box */}
                        <Motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 12 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-xl bg-[#0d0d0f] border border-theme-border-primary/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-left"
                        >
                            {/* Modal Header */}
                            <div className="px-6 py-5 border-b border-theme-border-primary/10/80 bg-theme-bg-elevated/40 flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                                            <UserPlus className="w-4 h-4" />
                                        </div>
                                        <h2 className="text-base font-bold text-theme-text-primary tracking-tight">
                                            {currentAssigneeId ? "Reassign Issue" : "Assign Issue to Developer"}
                                        </h2>
                                    </div>
                                    <p className="text-xs text-theme-text-muted mt-1 truncate max-w-md">
                                        <span className="font-semibold text-theme-text-secondary">Issue:</span> {issueTitle}
                                    </p>
                                    {issueAllocatedHours > 0 && (
                                        <div className="flex items-center gap-1.5 mt-2 text-[11px] font-medium text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full w-fit">
                                            <Clock className="w-3 h-3" />
                                            <span>Allocated: {issueAllocatedHours.toFixed(1)} hrs</span>
                                        </div>
                                    )}
                                </div>
                                <button 
                                    onClick={closeModal}
                                    className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-overlay/60 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Search Filter Bar */}
                            <div className="px-6 py-3 border-b border-theme-border-primary/10/60 bg-theme-bg-primary/30">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-disabled" />
                                    <input 
                                        type="text" 
                                        placeholder="Search developer by name or email..." 
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2 bg-theme-bg-elevated/80 border border-theme-border-primary/10 rounded-xl text-xs text-theme-text-primary placeholder:text-theme-text-disabled focus:outline-none focus:border-indigo-500/60 transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Reassign Reason Prompt View */}
                            {reassignTarget ? (
                                <div className="p-6 space-y-4">
                                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex gap-3 items-start">
                                        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                                        <div className="text-xs">
                                            <p className="font-bold text-amber-300">Reassignment Notice</p>
                                            <p className="text-amber-200/80 mt-1 leading-relaxed">
                                                This issue is currently claimed or assigned to another developer. Reassigning will automatically re-allocate hours and transfer goals.
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-theme-text-secondary mb-1.5">
                                            New Assignee
                                        </label>
                                        <div className="flex items-center gap-3 p-3 bg-theme-bg-elevated border border-theme-border-primary/10 rounded-xl">
                                            <div className="w-8 h-8 rounded-full bg-theme-bg-overlay flex items-center justify-center overflow-hidden border border-theme-border-primary/10 shrink-0">
                                                {reassignTarget.photoUrl?.url && reassignTarget.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                    <img src={reassignTarget.photoUrl.url} alt={reassignTarget.firstName} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-xs font-bold text-theme-text-primary">
                                                        {reassignTarget.firstName?.charAt(0)}{reassignTarget.lastName?.charAt(0)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-theme-text-primary truncate">
                                                    {reassignTarget.firstName} {reassignTarget.lastName}
                                                </div>
                                                <div className="text-[10px] text-theme-text-muted truncate">{reassignTarget.email}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-theme-text-secondary mb-1.5">
                                            Reason for Reassignment <span className="text-red-400">*</span>
                                        </label>
                                        <textarea 
                                            rows={3}
                                            value={reassignReason}
                                            onChange={(e) => setReassignReason(e.target.value)}
                                            placeholder="Provide reason for reassigning (e.g., developer on leave, capacity balancing)..."
                                            className="w-full p-3 bg-theme-bg-elevated border border-theme-border-primary/10 rounded-xl text-xs text-theme-text-primary placeholder:text-theme-text-disabled focus:outline-none focus:border-indigo-500/60 resize-none"
                                        />
                                    </div>

                                    <div className="flex items-center justify-end gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setReassignTarget(null)}
                                            className="px-4 py-2 text-xs font-semibold text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-overlay rounded-xl transition-colors"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            disabled={!reassignReason.trim() || assigningId}
                                            onClick={() => executeAssignment(reassignTarget._id, true, reassignReason)}
                                            className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-theme-text-primary rounded-xl shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-all flex items-center gap-2"
                                        >
                                            {assigningId ? (
                                                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            ) : (
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            )}
                                            <span>Confirm Reassign</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                /* Member List View */
                                <div className="p-4 sm:p-6 overflow-y-auto scrollbar-none custom-scrollbar flex-1 space-y-2.5">
                                    {loading ? (
                                        <div className="py-12 text-center">
                                            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                                            <p className="text-xs text-theme-text-muted">Loading team capacity & workloads...</p>
                                        </div>
                                    ) : filteredMembers.length === 0 ? (
                                        <div className="py-12 text-center text-xs text-theme-text-disabled">
                                            No team members matching your search.
                                        </div>
                                    ) : (
                                        filteredMembers.map((item) => {
                                            const user = item.developer;
                                            if (!user) return null;

                                            const isCurrentAssignee = String(currentAssigneeId) === String(user._id);
                                            const capacity = item.capacity || { committedHours: 0, capacityCeiling: 40 };
                                            const ceiling = capacity.capacityCeiling || 40;
                                            const currentLoad = capacity.committedHours || 0;
                                            const nextLoad = isCurrentAssignee ? currentLoad : currentLoad + issueAllocatedHours;
                                            const willOverload = nextLoad > ceiling;
                                            const isRecommended = String(user._id) === String(recommendedDevId);
                                            const isAssigningThis = assigningId === user._id;

                                            const currentPercent = Math.min(100, Math.round((currentLoad / ceiling) * 100));
                                            const nextPercent = Math.min(100, Math.round((nextLoad / ceiling) * 100));

                                            return (
                                                <div
                                                    key={user._id}
                                                    onClick={() => !isCurrentAssignee && !isAssigningThis && handleSelectDeveloper(user)}
                                                    className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer ${
                                                        isCurrentAssignee
                                                            ? "bg-theme-bg-elevated/60 border-indigo-500/40 cursor-default"
                                                            : willOverload
                                                            ? "bg-amber-500/[0.03] border-amber-500/20 hover:border-amber-500/50 hover:bg-amber-500/[0.06]"
                                                            : "bg-theme-bg-elevated/40 border-theme-border-primary/10/80 hover:border-theme-border-primary/10 hover:bg-theme-bg-elevated"
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-3">
                                                        {/* Avatar & Dev Info */}
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-10 h-10 rounded-full bg-theme-bg-overlay flex items-center justify-center overflow-hidden border border-theme-border-primary/10 shrink-0 relative">
                                                                {user.photoUrl?.url && user.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                                    <img src={user.photoUrl.url} alt={user.firstName} className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <span className="text-xs font-bold text-theme-text-primary">
                                                                        {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs font-bold text-theme-text-primary truncate">
                                                                        {user.firstName} {user.lastName}
                                                                    </span>
                                                                    {isRecommended && (
                                                                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">
                                                                            <Sparkles className="w-2.5 h-2.5" /> Best Match
                                                                        </span>
                                                                    )}
                                                                    {isCurrentAssignee && (
                                                                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded-full">
                                                                            <UserCheck className="w-2.5 h-2.5" /> Current Assignee
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-[10px] text-theme-text-disabled truncate">{user.email}</div>
                                                            </div>
                                                        </div>

                                                        {/* Action / Status Button */}
                                                        <div className="shrink-0 flex items-center gap-2">
                                                            {isAssigningThis ? (
                                                                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                                            ) : isCurrentAssignee ? (
                                                                <div className="w-7 h-7 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                                                                    <Check className="w-4 h-4" />
                                                                </div>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all ${
                                                                        willOverload 
                                                                            ? "text-amber-400 border-amber-500/30 group-hover:bg-amber-500 group-hover:text-black" 
                                                                            : "text-theme-text-secondary border-theme-border-primary/10 group-hover:bg-white group-hover:text-black group-hover:border-white"
                                                                    }`}
                                                                >
                                                                    {currentAssigneeId ? "Reassign" : "Assign"}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Workload Capacity Progress Bar */}
                                                    <div className="mt-3 pt-2.5 border-t border-theme-border-primary/10/60">
                                                        <div className="flex items-center justify-between text-[10px] mb-1.5">
                                                            <div className="flex items-center gap-1.5 text-theme-text-muted">
                                                                <span>Current: <strong className="text-theme-text-primary">{currentLoad.toFixed(1)}h</strong> / {ceiling}h</span>
                                                                {issueAllocatedHours > 0 && !isCurrentAssignee && (
                                                                    <span className="text-theme-text-disabled">
                                                                        ➔ <strong className={willOverload ? "text-amber-400 font-bold" : "text-theme-text-primary"}>{nextLoad.toFixed(1)}h</strong>
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                {willOverload ? (
                                                                    <span className="text-amber-400 font-bold flex items-center gap-1 text-[10px]">
                                                                        <ShieldAlert className="w-3 h-3" /> Over Capacity ({nextPercent}%)
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-theme-text-muted text-[10px]">
                                                                        {nextPercent}% Utilized
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Visual Bar */}
                                                        <div className="w-full h-1.5 bg-theme-bg-primary rounded-full overflow-hidden flex">
                                                            <div 
                                                                className={`h-full transition-all duration-300 ${
                                                                    currentLoad > ceiling ? "bg-amber-500" : "bg-indigo-500/70"
                                                                }`}
                                                                style={{ width: `${currentPercent}%` }}
                                                            />
                                                            {issueAllocatedHours > 0 && !isCurrentAssignee && (
                                                                <div 
                                                                    className={`h-full transition-all duration-300 ${
                                                                        willOverload ? "bg-amber-400 animate-pulse" : "bg-emerald-400"
                                                                    }`}
                                                                    style={{ width: `${Math.min(100 - currentPercent, Math.round((issueAllocatedHours / ceiling) * 100))}%` }}
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            )}

                            {/* Modal Footer */}
                            {!reassignTarget && (
                                <div className="px-6 py-3.5 border-t border-theme-border-primary/10/80 bg-theme-bg-elevated/30 flex items-center justify-between text-[11px] text-theme-text-disabled">
                                    <div className="flex items-center gap-3">
                                        <span className="flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Safe Capacity
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-amber-400" /> Exceeds 40h Cap
                                        </span>
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={closeModal}
                                        className="text-theme-text-muted hover:text-theme-text-primary transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            )}
                        </Motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Error Notification */}
            <AlertModal
                isOpen={!!alertData}
                onClose={() => setAlertData(null)}
                {...alertData}
            />
        </>
    );
};

export default AssignIssueDropdown;
