import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MoreVertical, Search, Shield, User, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import BASE_URL from '../../auth/baseURL';
import { useSelector, useDispatch } from 'react-redux';
import { setPresenceBatch } from '../../../utils/presenceSlice';
import { computeDisplayPresence, resolveUserPresence } from '../../../utils/presenceFormat';
import TransferOwnershipModal from './TransferOwnershipModal';
import DeleteConfirmModal from '../DeleteConfirmModal';
import AlertModal from '../AlertModal';
import TeamCapacityHeatmap from './TeamCapacityHeatmap';

const TeamMembersPanel = ({ teamId }) => {
    const [heatmapData, setHeatmapData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeDropdown, setActiveDropdown] = useState(null);

    const [transferModalOpen, setTransferModalOpen] = useState(false);
    const [removingUserId, setRemovingUserId] = useState(null);
    const [removing, setRemoving] = useState(false);
    const [alertData, setAlertData] = useState(null);

    const dispatch = useDispatch();
    const currentUser = useSelector(store => store.user?.user?.DATA || store.user);
    const livePresenceMap = useSelector(store => store.presence?.byUserId || {});
    const [myRole, setMyRole] = useState(null);
    const [nowTs, setNowTs] = useState(() => Date.now());

    const fetchMembers = async () => {
        try {
            const res = await axios.get(`${BASE_URL}/teams/${teamId}/capacity-heatmap`, { withCredentials: true });
            const rows = res.data.heatmapData || [];
            setHeatmapData(rows);

            // Seed Redux presence store from fresh server snapshot
            const batch = {};
            rows.forEach((m) => {
                if (m.developer?._id && m.presence) {
                    batch[String(m.developer._id)] = m.presence;
                }
            });
            if (Object.keys(batch).length > 0) {
                dispatch(setPresenceBatch(batch));
            }

            if (currentUser) {
                const me = rows.find(m => m.developer && m.developer._id === currentUser._id);
                if (me) setMyRole(me.role);
            }
        } catch (err) {
            console.error("Failed to fetch team members", err);
            setAlertData({ type: 'error', message: "Failed to load team analytics." });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, [teamId, currentUser]);

    // Refresh relative "last seen" labels every 30s with zero network calls
    useEffect(() => {
        const timer = window.setInterval(() => setNowTs(Date.now()), 30000);
        return () => window.clearInterval(timer);
    }, []);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = () => setActiveDropdown(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const handleRoleChange = async (userId, newRole) => {
        try {
            await axios.patch(`${BASE_URL}/teams/${teamId}/members/${userId}/role`, { role: newRole }, { withCredentials: true });
            fetchMembers();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to update role" });
        }
    };

    const handleRemoveMember = async () => {
        if (!removingUserId) return;
        setRemoving(true);
        try {
            await axios.delete(`${BASE_URL}/teams/${teamId}/members/${removingUserId}`, { withCredentials: true });
            setRemovingUserId(null);
            fetchMembers();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to remove member" });
        } finally {
            setRemoving(false);
        }
    };

    // Deduplicate strictly by unique userId so one user can never be counted twice
    const uniqueMemberMap = new Map();
    heatmapData.forEach(m => {
        if (!m.developer?._id) return;
        const uid = String(m.developer._id);
        if (!uniqueMemberMap.has(uid)) uniqueMemberMap.set(uid, m);
    });

    const enrichedMembers = Array.from(uniqueMemberMap.values())
        .map(m => {
            const uid = String(m.developer._id);
            const merged = resolveUserPresence(
                livePresenceMap[uid],
                m.presence,
                m.capacity?.lastActivityAt
            );
            const display = computeDisplayPresence(merged, nowTs);
            return { ...m, presenceResolved: merged, presenceDisplay: display };
        });

    const liveCounts = enrichedMembers.reduce(
        (acc, m) => {
            if (m.presenceDisplay.status === 'online') acc.online += 1;
            else if (m.presenceDisplay.status === 'idle') acc.idle += 1;
            else acc.offline += 1;
            return acc;
        },
        { online: 0, idle: 0, offline: 0 }
    );

    const statusRank = { online: 0, idle: 1, offline: 2 };
    const filteredMembers = enrichedMembers
        .filter(m => {
            const search = searchQuery.toLowerCase();
            return (
                m.developer.firstName?.toLowerCase().includes(search) ||
                m.developer.lastName?.toLowerCase().includes(search) ||
                m.developer.email?.toLowerCase().includes(search)
            );
        })
        .sort((a, b) => {
            const ra = statusRank[a.presenceDisplay.status] ?? 2;
            const rb = statusRank[b.presenceDisplay.status] ?? 2;
            if (ra !== rb) return ra - rb;
            return (b.capacity?.committedHours || 0) - (a.capacity?.committedHours || 0);
        });

    if (loading) {
        return <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-4 py-1"><div className="h-4 bg-white/10 rounded w-3/4"></div><div className="space-y-2"><div className="h-4 bg-white/10 rounded"></div><div className="h-4 bg-white/10 rounded w-5/6"></div></div></div></div>;
    }

    return (
        <div className="bg-theme-bg-primary rounded-2xl p-6 shadow-xl border border-theme-border-primary/10 min-h-[500px]">
            <div className="mb-8">
                <TeamCapacityHeatmap teamId={teamId} />
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-bold text-theme-text-primary tracking-tight">Team Analytics & Members</h2>
                        <div className="inline-flex items-center gap-3 rounded-full bg-white/[0.04] border border-white/[0.08] px-3 py-1 text-[11px] font-mono tabular-nums">
                            <span className="inline-flex items-center gap-1.5 text-[#3291FF]">
                                <span className={`w-1.5 h-1.5 rounded-full bg-[#0070F3] ${liveCounts.online > 0 ? 'animate-pulse' : ''}`} />
                                {liveCounts.online} live
                            </span>
                            {liveCounts.idle > 0 && (
                                <span className="inline-flex items-center gap-1.5 text-[#3291FF]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#0070F3]" />
                                    {liveCounts.idle} idle
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 text-zinc-500">
                                <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                                {liveCounts.offline} offline
                            </span>
                        </div>
                    </div>
                    <p className="text-sm text-theme-text-disabled mt-1">Real-time presence, workload, and quality metrics across your team.</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-muted" />
                    <input
                        type="text"
                        placeholder="Search members..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 pr-4 py-2 bg-theme-bg-primary border border-theme-border-primary/10 rounded-xl text-sm text-theme-text-primary placeholder:text-zinc-600 focus:outline-none focus:border-theme-border-primary/20 transition-colors w-full md:w-64"
                    />
                </div>
            </div>

            <div className="space-y-4">
                {filteredMembers.map((item) => {
                    const user = item.developer;
                    const role = item.role;
                    const isLeader = role === 'leader';
                    const isAdmin = role === 'admin';
                    const capacity = item.capacity;
                    const stats = item.stats || { totalAssigned: 0, verified: 0, rejected: 0, pendingReview: 0, needsHumanReview: 0 };
                    const presenceUI = item.presenceDisplay;

                    return (
                        <div key={user._id} className="bg-theme-bg-primary border border-white/[0.08] rounded-xl p-5 hover:border-white/[0.15] transition-colors relative">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                
                                {/* Identity Block */}
                                <div className="flex items-center gap-4 lg:w-1/3">
                                    <div className="relative">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#ffffff] to-[#e4e4e7] p-[2px]">
                                            <div className="w-full h-full rounded-full bg-theme-bg-primary flex items-center justify-center overflow-hidden">
                                                {user.photoUrl?.url && user.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                    <img src={user.photoUrl.url} alt="Profile" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-theme-text-primary text-lg font-medium">{user.firstName?.charAt(0).toUpperCase()}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div
                                            className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 border-2 border-[#0a0a0a] rounded-full ${presenceUI.dotClass} ${presenceUI.isLive ? 'animate-pulse' : ''}`}
                                            title={presenceUI.label}
                                        />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <span className="text-base font-bold text-theme-text-primary">{user.firstName} {user.lastName}</span>
                                            {isLeader && (
                                                <span className="flex items-center gap-1 text-[9px] uppercase tracking-wider font-bold text-[#e4e4e7] bg-theme-bg-primary px-2 py-0.5 rounded shadow-inner border border-theme-border-primary/10">
                                                    <Shield className="w-3 h-3" /> Leader
                                                </span>
                                            )}
                                            {isAdmin && (
                                                <span className="flex items-center gap-1 text-[9px] uppercase tracking-wider font-bold text-[#3291FF] bg-theme-bg-primary px-2 py-0.5 rounded shadow-inner border border-theme-border-primary/10">
                                                    <User className="w-3 h-3" /> Admin
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-theme-text-disabled block mb-1.5">{user.email}</span>
                                        <div className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${presenceUI.textClass}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${presenceUI.dotClass}`} />
                                            {presenceUI.label}
                                        </div>
                                    </div>
                                </div>

                                {/* Analytics Blocks */}
                                <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-3 lg:pr-12">
                                    
                                    {/* Workload */}
                                    <div className="bg-theme-bg-primary p-3.5 rounded-xl border border-theme-border-primary/10 flex flex-col justify-between">
                                        <div className="text-[10px] text-theme-text-disabled uppercase tracking-wider mb-2 flex items-center gap-1.5"><Clock className="w-3 h-3" /> Load</div>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-xl font-bold text-theme-text-primary">{capacity.committedHours.toFixed(1)}</span>
                                            <span className="text-[10px] text-theme-text-disabled">/ {capacity.capacityCeiling}h</span>
                                        </div>
                                        <div className="w-full bg-theme-bg-primary rounded-full h-1 mt-2 border border-theme-border-primary/10 overflow-hidden">
                                            <div className={`h-full rounded-full ${capacity.committedHours > capacity.capacityCeiling ? 'bg-[#0070F3]' : 'bg-white/40'}`} style={{ width: `${Math.min(100, (capacity.committedHours / capacity.capacityCeiling) * 100)}%` }} />
                                        </div>
                                    </div>

                                    {/* Output Velocity */}
                                    <div className="bg-theme-bg-primary p-3.5 rounded-xl border border-theme-border-primary/10 flex flex-col justify-between">
                                        <div className="text-[10px] text-theme-text-disabled uppercase tracking-wider mb-2 flex items-center gap-1.5"><CheckCircle className="w-3 h-3" /> Verified Time</div>
                                        <div>
                                            <span className="text-xl font-bold text-[#3291FF]">{capacity.verifiedHoursTotal.toFixed(1)}</span>
                                            <span className="text-[10px] text-theme-text-disabled ml-1">hrs total</span>
                                        </div>
                                        <div className="text-[10px] text-zinc-600 mt-2">Lifetime productive hours</div>
                                    </div>

                                    {/* Volume */}
                                    <div className="bg-theme-bg-primary p-3.5 rounded-xl border border-theme-border-primary/10 flex flex-col justify-between">
                                        <div className="text-[10px] text-theme-text-disabled uppercase tracking-wider mb-2">Total Issues</div>
                                        <div className="text-xl font-bold text-theme-text-primary">{stats.totalAssigned}</div>
                                        <div className="text-[10px] text-theme-text-disabled mt-2">
                                            <span className="text-theme-text-primary/80">{capacity.activeIssueCount}</span> currently active
                                        </div>
                                    </div>

                                    {/* Quality Proxy */}
                                    <div className="bg-theme-bg-primary p-3.5 rounded-xl border border-theme-border-primary/10 flex flex-col justify-between">
                                        <div className="text-[10px] text-theme-text-disabled uppercase tracking-wider mb-2">Code Quality</div>
                                        <div className="flex gap-2.5 items-end">
                                            <div className="flex flex-col items-center">
                                                <span className="text-sm font-bold text-[#3291FF]">{stats.verified}</span>
                                                <span className="text-[8px] uppercase text-theme-text-disabled mt-0.5">Pass</span>
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <span className="text-sm font-bold text-[#0070F3]">{stats.pendingReview + stats.needsHumanReview}</span>
                                                <span className="text-[8px] uppercase text-theme-text-disabled mt-0.5">Pend</span>
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <span className="text-sm font-bold text-red-400">{stats.rejected}</span>
                                                <span className="text-[8px] uppercase text-theme-text-disabled mt-0.5">Fail</span>
                                            </div>
                                        </div>
                                    </div>

                                </div>

                                {/* Leader Actions */}
                                {(myRole === 'leader' || myRole === 'admin') && !isLeader && (
                                    <div className="absolute right-4 top-4 lg:relative lg:right-auto lg:top-auto">
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveDropdown(activeDropdown === user._id ? null : user._id);
                                            }}
                                            className="p-2 text-theme-text-muted hover:text-theme-text-primary hover:bg-white/10 rounded-full transition-colors"
                                        >
                                            <MoreVertical className="w-5 h-5" />
                                        </button>

                                        {activeDropdown === user._id && (
                                            <div 
                                                className="absolute right-0 top-full mt-1 w-40 bg-theme-bg-primary border border-[#333] rounded-xl shadow-2xl py-1 z-20"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {isAdmin ? (
                                                    <button onClick={() => { handleRoleChange(user._id, 'member'); setActiveDropdown(null); }} className="w-full text-left px-4 py-2 text-sm text-theme-text-secondary hover:bg-theme-border-primary/5 hover:text-theme-text-primary transition-colors">
                                                        Remove Admin
                                                    </button>
                                                ) : (
                                                    <button onClick={() => { handleRoleChange(user._id, 'admin'); setActiveDropdown(null); }} className="w-full text-left px-4 py-2 text-sm text-[#3291FF] hover:bg-theme-border-primary/5 hover:text-[#3291FF] transition-colors">
                                                        Make Admin
                                                    </button>
                                                )}
                                                {myRole === 'leader' && (
                                                    <button onClick={() => { setTransferModalOpen(user._id); setActiveDropdown(null); }} className="w-full text-left px-4 py-2 text-sm text-theme-text-secondary hover:bg-theme-border-primary/5 hover:text-theme-text-primary transition-colors">
                                                        Make Leader
                                                    </button>
                                                )}
                                                <div className="h-px bg-[#333] my-1 mx-2"></div>
                                                <button onClick={() => { setRemovingUserId(user._id); setActiveDropdown(null); }} className="w-full text-left px-4 py-2 text-sm text-[#0070F3] hover:bg-theme-border-primary/5 hover:text-[#3291FF] transition-colors">
                                                    Remove
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <TransferOwnershipModal
                isOpen={!!transferModalOpen}
                onClose={() => setTransferModalOpen(false)}
                teamId={teamId}
                targetUserId={transferModalOpen}
                members={heatmapData.map(d => ({ userId: d.developer, role: d.role }))} // Mock standard members array format
                onSuccess={() => {
                    setTransferModalOpen(false);
                    window.location.reload();
                }}
            />
            <DeleteConfirmModal
                isOpen={!!removingUserId}
                onClose={() => setRemovingUserId(null)}
                onConfirm={handleRemoveMember}
                title="Remove Member"
                itemType="Member"
                itemName={(() => {
                    const u = heatmapData.find(m => m.developer?._id === removingUserId)?.developer;
                    return u ? `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email : '';
                })()}
                requiredText="REMOVE"
                description="You are about to remove this member from the team."
                warning="They will lose access to all team resources immediately."
                buttonText="Remove Member"
                theme="red"
                loading={removing}
            />
            <AlertModal
                isOpen={!!alertData}
                onClose={() => setAlertData(null)}
                {...alertData}
            />
        </div>
    );
};

export default TeamMembersPanel;
