import { useState, useEffect, useMemo, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";
import { getVanityTeamUrl } from "../utils/vanityUrls";
import axios from "axios";
import BASE_URL from "./auth/baseURL";
import { setTeams, addTeam, updateTeamInList, removeTeam } from "../utils/projectSlice";
import { setPresenceBatch } from "../utils/presenceSlice";
import { resolveUserPresence } from "../utils/presenceFormat";
import CreateTeamModal from "./PROJECT-MANAGER/Teams/CreateTeamModal";
import JoinTeamModal from "./PROJECT-MANAGER/Teams/JoinTeamModal";
import TeamDetail from "./PROJECT-MANAGER/Teams/TeamDetail";
import { Users, Bookmark, AlignLeft, MoreHorizontal, Pin, Settings, Archive, Plus, UserPlus, X, ArrowUpRight } from 'lucide-react';
import { WritingBenchContent } from "../components/WritingBench";

const formatTimeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 30) return `${days} days ago`;
    const months = Math.floor(days / 30);
    if (months === 1) return '1 month ago';
    if (months < 12) return `${months} months ago`;
    const years = Math.floor(days / 365);
    return `${years} year${years > 1 ? 's' : ''} ago`;
};

const pastelCards = [
    { topBg: 'bg-[#FDECE0]', text: 'text-[#1f1611]', tagBorder: 'border-[#1f1611]/20', tagText: 'text-[#1f1611]' }, // Soft Orange
    { topBg: 'bg-[#E0F8EC]', text: 'text-[#111f18]', tagBorder: 'border-[#111f18]/20', tagText: 'text-[#111f18]' }, // Soft Green
    { topBg: 'bg-[#F0F0F2]', text: 'text-[#18111f]', tagBorder: 'border-[#18111f]/20', tagText: 'text-[#18111f]' }, // Soft Purple
    { topBg: 'bg-[#E0F2FD]', text: 'text-[#11181f]', tagBorder: 'border-[#11181f]/20', tagText: 'text-[#11181f]' }, // Soft Blue
    { topBg: 'bg-[#FDE0EA]', text: 'text-[#1f1116]', tagBorder: 'border-[#1f1116]/20', tagText: 'text-[#1f1116]' }, // Soft Pink
    { topBg: 'bg-[#F0F2F5]', text: 'text-[#1a1a1a]', tagBorder: 'border-[#1a1a1a]/20', tagText: 'text-[#1a1a1a]' }  // Soft Gray
];

const getColorTheme = (str) => {
    if (!str) return pastelCards[0];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return pastelCards[Math.abs(hash) % pastelCards.length];
};


const Teams = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { teams, isTeamsFetched } = useSelector((store) => store.projects || { teams: [], isTeamsFetched: false });
    const livePresenceMap = useSelector((store) => store.presence?.byUserId || {});
    const [loading, setLoading] = useState(!isTeamsFetched);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [initialTeamName, setInitialTeamName] = useState("");
    const { teamId: routeTeamId } = useParams();
    const selectedTeamId = routeTeamId || null;
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [joinModalOpen, setJoinModalOpen] = useState(false);
    const [actionModalOpen, setActionModalOpen] = useState(false);
    const actionButtonRef = useRef(null);
    const modalContainerRef = useRef(null);
    const createOptionRef = useRef(null);
    const modalTitleId = useId();
    const shouldReduceMotion = useReducedMotion();
    const wasModalOpenRef = useRef(false);

    // Trigger the pencil button on N+T (simultaneous chord or quick N → T sequence)
    useEffect(() => {
        if (selectedTeamId || createModalOpen || joinModalOpen) return;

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
            if (key !== 'n' && key !== 't') return;

            const now = Date.now();
            pressedKeys.add(key);

            if (key === 'n') {
                if (pressedKeys.has('t')) {
                    e.preventDefault();
                    clearKeys();
                    actionButtonRef.current?.click();
                } else {
                    nPressedAt = now;
                }
                return;
            }

            if (key === 't' && (pressedKeys.has('n') || now - nPressedAt <= SEQUENCE_WINDOW_MS)) {
                e.preventDefault();
                clearKeys();
                actionButtonRef.current?.click();
            }
        };

        const handleKeyUp = (e) => {
            const key = e.key?.toLowerCase();
            if (key === 'n' || key === 't') {
                pressedKeys.delete(key);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        window.addEventListener("blur", clearKeys);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
            window.removeEventListener("blur", clearKeys);
        };
    }, [selectedTeamId, createModalOpen, joinModalOpen]);

    // Scroll lock, Escape close, focus trap, and focus restoration for the action modal
    useEffect(() => {
        if (!actionModalOpen) {
            if (wasModalOpenRef.current) {
                wasModalOpenRef.current = false;
                actionButtonRef.current?.focus();
            }
            return;
        }

        wasModalOpenRef.current = true;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const focusTimer = requestAnimationFrame(() => {
            createOptionRef.current?.focus();
        });

        const handleModalKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                setActionModalOpen(false);
                return;
            }
            if (e.key !== "Tab" || !modalContainerRef.current) return;
            const focusable = Array.from(
                modalContainerRef.current.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')
            );
            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };

        window.addEventListener("keydown", handleModalKeyDown);
        return () => {
            cancelAnimationFrame(focusTimer);
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", handleModalKeyDown);
        };
    }, [actionModalOpen]);

    const sortedTeams = useMemo(() => {
        return [...teams].sort((a, b) => {
            const aPinned = Boolean(a.isPinned);
            const bPinned = Boolean(b.isPinned);
            if (aPinned === bPinned) return 0;
            return aPinned ? -1 : 1;
        });
    }, [teams]);

    // Deduplicate unique users across ALL joined teams so someone in multiple teams counts ONCE
    const uniqueTeamPresence = useMemo(() => {
        const uniqueUsers = new Map();
        sortedTeams.forEach((team) => {
            (team.members || []).forEach((member) => {
                if (!member?._id) return;
                const uid = String(member._id);
                if (!uniqueUsers.has(uid)) {
                    uniqueUsers.set(uid, member);
                }
            });
        });

        let activeCount = 0;
        const activeNames = [];
        uniqueUsers.forEach((member, uid) => {
            const resolved = resolveUserPresence(livePresenceMap[uid], member.presence);
            if (resolved.status === "online") {
                activeCount += 1;
                const name = `${member.firstName || ""} ${member.lastName || ""}`.trim() || member.email || "Member";
                activeNames.push(name);
            }
        });

        return {
            activeCount,
            uniqueTotal: uniqueUsers.size,
            activeNames,
        };
    }, [sortedTeams, livePresenceMap]);

    useEffect(() => {
        if (!activeMenuId) return;
        const handleClickOutside = (e) => {
            if (!e.target.closest(`[data-menu-id="${activeMenuId}"]`)) {
                setActiveMenuId(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [activeMenuId]);

    const handlePinTeam = async (teamId) => {
        const targetTeam = teams.find(t => t._id === teamId);
        if (!targetTeam) return;
        const newPinnedStatus = !targetTeam.isPinned;

        // 1. Optimistic update: Update state immediately so UI smoothly updates with zero blink
        dispatch(updateTeamInList({ _id: teamId, isPinned: newPinnedStatus }));

        try {
            const res = await axios.patch(`${BASE_URL}/teams/${teamId}/pin`, {}, { withCredentials: true });
            if (res.data?.isPinned !== undefined && res.data.isPinned !== newPinnedStatus) {
                dispatch(updateTeamInList({ _id: teamId, isPinned: res.data.isPinned }));
            }
        } catch (err) {
            console.error("Failed to toggle pin", err);
            // Rollback on error
            dispatch(updateTeamInList({ _id: teamId, isPinned: !newPinnedStatus }));
        }
    };

    const handleArchiveTeam = async (teamId) => {
        if (!window.confirm("Are you sure you want to archive this team?")) return;
        // Optimistic removal
        dispatch(removeTeam(teamId));
        try {
            await axios.patch(`${BASE_URL}/teams/${teamId}/archive`, {}, { withCredentials: true });
        } catch (err) {
            console.error("Failed to archive team", err);
            fetchMyTeams(false);
        }
    };

    useEffect(() => {
        const action = searchParams.get('action');
        const name = searchParams.get('name');
        if (action === 'create-team' && name) {
            window.history.replaceState(null, '', window.location.pathname);
            setSearchParams({}, { replace: true });
            const autoCreateTeam = async () => {
                try {
                    const res = await axios.post(`${BASE_URL}/teams`, { name, description: "Auto-created by Shastra AI" }, { withCredentials: true });
                    dispatch(addTeam(res.data.team));
                    navigate(getVanityTeamUrl(res.data.team));
                } catch (err) {
                    console.error("Failed to auto-create team", err);
                    setCreateModalOpen(true);
                    setInitialTeamName(name);
                }
            };
            autoCreateTeam();
        } else if (action === 'create-team') {
            window.history.replaceState(null, '', window.location.pathname);
            setCreateModalOpen(true);
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams, dispatch]);

    useEffect(() => {
        if (!selectedTeamId && !isTeamsFetched) {
            fetchMyTeams(true);
        } else if (!selectedTeamId && isTeamsFetched) {
            setLoading(false);
        }
    }, [selectedTeamId, isTeamsFetched]);

    const fetchMyTeams = async (showLoading = false) => {
        if (showLoading) setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}/teams/mine`, { withCredentials: true });
            dispatch(setTeams(res.data.teams));
            if (res.data?.uniquePresence) {
                dispatch(setPresenceBatch(res.data.uniquePresence));
            }
        } catch (err) {
            console.error("Failed to fetch teams", err);
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    if (selectedTeamId) {
        return <TeamDetail teamId={selectedTeamId} onBack={() => navigate('/app/teams')} />;
    }

    return (
        <div className="w-full min-h-screen bg-transparent font-sans text-theme-text-primary p-6 md:p-12 overflow-y-auto scrollbar-none">
            <div className=" mx-auto">
                <div className="flex flex-row justify-between items-start sm:items-end gap-4 mb-10 sm:mb-12 border-b border-theme-border-primary/10 pb-6">
                    <div className="min-w-0">
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">My Teams</h1>
                        <p className="text-sm sm:text-base text-theme-text-muted">Collaborate, manage, and build together.</p>
                    </div>
                    {/* Solid White + Team Action Button with N + T Keycap Hint */}
                    <button
                        ref={actionButtonRef}
                        type="button"
                        onClick={() => setActionModalOpen(prev => !prev)}
                        className="h-11 px-4 shrink-0 rounded-2xl bg-white hover:bg-zinc-200 active:scale-95 text-black inline-flex items-center justify-center gap-2 sm:gap-2.5 transition-all duration-200 cursor-pointer shadow-[0_6px_20px_rgba(255,255,255,0.12)] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                        title="Add Team (N + T)"
                        aria-label="Add Team (N + T)"
                        aria-keyshortcuts="n t"
                        aria-haspopup="dialog"
                        aria-expanded={actionModalOpen}
                    >
                        <Plus size={18} className="text-black shrink-0" strokeWidth={2.5} />
                        <span className="text-[14px] font-bold tracking-tight text-black leading-none">
                            Team
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1 select-none pl-0.5" aria-hidden="true">
                            <kbd className="min-w-[20px] h-5 px-1.5 rounded-md bg-black/[0.08] text-black/80 font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none">
                                N
                            </kbd>
                            <span className="text-[10px] font-semibold text-black/45 leading-none">+</span>
                            <kbd className="min-w-[20px] h-5 px-1.5 rounded-md bg-black/[0.08] text-black/80 font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none">
                                T
                            </kbd>
                        </span>
                    </button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-theme-bg-primary border border-theme-border-primary/10 h-48 rounded-2xl animate-pulse"></div>
                        ))}
                    </div>
                ) : sortedTeams.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl">
                        <div className="w-20 h-20 bg-theme-border-primary/5 rounded-full flex items-center justify-center mb-6">
                            <svg className="w-10 h-10 text-theme-text-disabled" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                        <h3 className="text-xl font-bold mb-2">No teams yet</h3>
                        <p className="text-theme-text-disabled max-w-sm mb-6">Create a new team or join an existing one using an invite code to get started.</p>
                        <button onClick={() => setCreateModalOpen(true)} className="text-[#e4e4e7] hover:text-theme-text-primary font-medium hover:underline">Create your first team</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sortedTeams.map(team => {
                            return (
                                <div
                                    key={team._id}
                                    onClick={() => navigate(getVanityTeamUrl(team))}
                                    className="bg-[#0b0c0f] hover:bg-[#1b1c21] rounded-[26px] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.65)] flex flex-col gap-4 group cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1"
                                >
                                    {/* Top Section */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex gap-3 min-w-0">
                                            <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden shrink-0 bg-[#22242b] shadow-sm">
                                                {team.logo ? (
                                                    <img src={team.logo} className="w-full h-full object-cover" alt={team.name} />
                                                ) : (
                                                    <Users className="text-zinc-200" size={24} />
                                                )}
                                            </div>
                                            <div className="pt-0.5 min-w-0">
                                                <h3 className="font-bold text-zinc-100 text-lg leading-tight line-clamp-1">{team.name}</h3>
                                                <p className="text-zinc-400 text-[13px] font-medium mt-0.5 truncate">
                                                    {team.owner?.firstName ? `Owner: ${team.owner.firstName}` : 'Workspace'}
                                                </p>
                                            </div>
                                        </div>

                                        {team.isPinned && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handlePinTeam(team._id);
                                                }}
                                                className="flex items-center gap-1.5 bg-[#0070F3]/15 hover:bg-[#0070F3]/25 text-[#3291FF] px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shrink-0 transition-colors cursor-pointer"
                                                title="Pinned Team (Click to unpin)"
                                            >
                                                <Pin size={12} className="fill-[#0070F3] text-[#3291FF] -rotate-45" />
                                                <span>PINNED</span>
                                            </button>
                                        )}
                                    </div>
                                    

                                    {/* Gray info block */}
                                    <div className="bg-[#111318] rounded-[20px] p-4 flex flex-col gap-3 mt-1 transition-colors duration-300 group-hover:bg-[#21232a]">
                                        <div className="flex items-center gap-2 text-zinc-300 text-[13px] font-semibold">
                                            <Users size={15} className="text-zinc-400" />
                                            <span>{team.memberCount} Team {team.memberCount === 1 ? 'Member' : 'Members'}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-zinc-400 text-[13px] font-medium">
                                            <AlignLeft size={15} className="shrink-0 mt-0.5 text-zinc-400" />
                                            <div className="min-w-0 flex-1 max-h-[84px] overflow-hidden">
                                                <WritingBenchContent
                                                    value={team.description}
                                                    fallbackMode="markdown"
                                                    emptyText="No description provided."
                                                    className="wb-card-preview"
                                                />
                                            </div>
                                        </div>
                                        
                                        {/* Member Avatars */}
                                        <div className="flex -space-x-2 overflow-hidden mt-2 ml-1">
                                            {(team.members && team.members.length > 0 ? team.members.slice(0, 5) : []).map(member => {
                                                const hasPhoto = member?.photoUrl?.url && member.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png";
                                                return (
                                                    <div 
                                                        key={member._id}
                                                        className="w-8 h-8 rounded-full border-2 border-[#111318] flex items-center justify-center overflow-hidden shrink-0 bg-[#2a2c34] shadow-sm"
                                                        title={`${member.firstName} ${member.lastName}`}
                                                    >
                                                        {hasPhoto ? (
                                                            <img src={member.photoUrl.url} alt={member.firstName} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span className="text-[10px] font-extrabold tracking-tight text-[#c28e46]">
                                                                {member.firstName ? member.firstName.charAt(0).toUpperCase() : 'U'}
                                                            </span>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                            {team.memberCount > 5 && (
                                                <div className="w-8 h-8 rounded-full border-2 border-[#111318] flex items-center justify-center shrink-0 bg-[#2a2c34] shadow-sm">
                                                    <span className="text-[10px] font-extrabold tracking-tight text-zinc-300">
                                                        +{team.memberCount - 5}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Footer (Button) */}
                                    <div className="flex items-center gap-3 mt-2">
                                        <div 
                                            className="relative"
                                            data-menu-id={team._id}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveMenuId(activeMenuId === team._id ? null : team._id);
                                                }}
                                                className="w-12 h-12 flex items-center justify-center rounded-full bg-[#22242b] text-zinc-300 hover:bg-[#2c2f38] hover:text-white transition-colors duration-200 shrink-0 cursor-pointer"
                                            >
                                                <MoreHorizontal size={20} className="text-zinc-300" />
                                            </button>
                                            
                                            {activeMenuId === team._id && (
                                                <div 
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="absolute bottom-full left-0 mb-2 w-48 bg-[#111318] shadow-2xl rounded-2xl overflow-hidden z-50 py-1"
                                                >
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handlePinTeam(team._id); setActiveMenuId(null); }}
                                                        className="w-full text-left px-4 py-3 text-[13px] font-semibold text-zinc-200 hover:bg-white/[0.06] flex items-center gap-3 transition-colors cursor-pointer"
                                                    >
                                                        <Pin size={16} className={team.isPinned ? "fill-[#0070F3] text-[#3291FF] -rotate-45" : "text-zinc-400 -rotate-45"} /> {team.isPinned ? 'Unpin Team' : 'Pin Team'}
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { 
                                                            e.stopPropagation(); 
                                                            navigate(getVanityTeamUrl(team), { state: { initialTab: 'settings' } }); 
                                                            setActiveMenuId(null); 
                                                        }}
                                                        className="w-full text-left px-4 py-3 text-[13px] font-semibold text-zinc-200 hover:bg-white/[0.06] flex items-center gap-3 transition-colors cursor-pointer"
                                                    >
                                                        <Settings size={16} /> Open Settings
                                                    </button>
                                                    {team.myRole === 'leader' && (
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); handleArchiveTeam(team._id); setActiveMenuId(null); }}
                                                            className="w-full text-left px-4 py-3 text-[13px] font-semibold text-red-400 hover:bg-red-500/10 flex items-center gap-3 transition-colors cursor-pointer"
                                                        >
                                                            <Archive size={16} /> Archive Team
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(getVanityTeamUrl(team));
                                            }}
                                            className="flex-1 bg-white hover:bg-zinc-200 text-black font-semibold py-3.5 rounded-full shadow-sm transition-colors duration-200 text-[15px] cursor-pointer"
                                        >
                                            Open Workspace
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {!loading && (
                <div
                    title={
                        uniqueTeamPresence.activeNames.length > 0
                            ? `Unique active (${uniqueTeamPresence.activeCount} of ${uniqueTeamPresence.uniqueTotal} unique members): ${uniqueTeamPresence.activeNames.join(", ")}`
                            : `${uniqueTeamPresence.uniqueTotal} unique members across ${sortedTeams.length} teams`
                    }
                    aria-label={`${uniqueTeamPresence.activeCount} unique active members across ${sortedTeams.length} joined teams`}
                    className="fixed bottom-4 right-0 z-30 inline-flex items-center gap-2 rounded-l-full rounded-r-none bg-[#0b0c0f] border border-r-0 border-[#0070F3]/30 pl-3 pr-3.5 py-1.5 text-[11px] font-mono font-semibold text-[#3291FF] tabular-nums shadow-[-6px_4px_24px_rgba(0,0,0,0.65)] select-none"
                >
                    <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            uniqueTeamPresence.activeCount > 0 ? "bg-[#0070F3] animate-pulse" : "bg-zinc-600"
                        }`}
                        aria-hidden="true"
                    />
                    <span>
                        {uniqueTeamPresence.activeCount} active
                    </span>
                    <span className="text-zinc-600 font-normal" aria-hidden="true">·</span>
                    <span className="text-[#3291FF]">
                        {sortedTeams.length} {sortedTeams.length === 1 ? 'Team' : 'Teams'} joined
                    </span>
                </div>
            )}

            {typeof document !== "undefined" && createPortal(
                <AnimatePresence>
                    {actionModalOpen && (
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby={modalTitleId}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
                            onClick={() => setActionModalOpen(false)}
                            className="fixed inset-0 z-[220] flex items-center justify-center overflow-y-auto bg-black/65 backdrop-blur-2xl p-3 sm:p-6"
                        >
                            <motion.div
                                ref={modalContainerRef}
                                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 12 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                                transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-[460px] sm:max-w-[520px] my-auto rounded-[28px] bg-[#141519]/95 p-4 min-[400px]:p-5 sm:p-7 shadow-[0_28px_90px_rgba(0,0,0,0.8)]"
                            >
                                <div className="flex items-start justify-between gap-3 mb-4 sm:mb-6">
                                    <div className="min-w-0">
                                        <h2
                                            id={modalTitleId}
                                            className="text-lg sm:text-xl font-bold text-white tracking-tight"
                                        >
                                            Add a Team
                                        </h2>
                                        <p className="text-xs sm:text-[13px] text-zinc-400 mt-1">
                                            Choose how you want to get started.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActionModalOpen(false)}
                                        aria-label="Close modal"
                                        className="w-9 h-9 shrink-0 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                    {/* Create Team Option (Square on mobile, vertical rectangle on >= sm) */}
                                    <button
                                        ref={createOptionRef}
                                        type="button"
                                        onClick={() => {
                                            wasModalOpenRef.current = false;
                                            setActionModalOpen(false);
                                            setCreateModalOpen(true);
                                        }}
                                        className="group relative aspect-square sm:aspect-[4/5] w-full min-w-0 rounded-[22px] bg-[#111318] hover:bg-[#252830] active:scale-[0.98] p-3 min-[400px]:p-4 sm:p-6 flex flex-col items-center sm:items-start justify-center sm:justify-between text-center sm:text-left transition-all duration-200 hover:-translate-y-0.5 shadow-[0_8px_28px_rgba(0,0,0,0.35)] cursor-pointer overflow-hidden"
                                    >
                                        <div className="w-full flex items-center justify-center sm:justify-between mb-2.5 sm:mb-0">
                                            <div className="w-10 h-10 min-[400px]:w-11 min-[400px]:h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/[0.08] group-hover:bg-white text-white group-hover:text-black flex items-center justify-center transition-colors duration-200 shrink-0">
                                                <Plus size={20} strokeWidth={2.2} className="sm:w-[22px] sm:h-[22px]" />
                                            </div>
                                            <ArrowUpRight
                                                size={18}
                                                className="hidden sm:block text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                                            />
                                        </div>
                                        <div className="w-full min-w-0">
                                            <div className="text-[13px] min-[400px]:text-[15px] sm:text-lg font-bold text-white leading-tight">
                                                Create Team
                                            </div>
                                            <div className="hidden min-[360px]:block text-[11px] sm:text-[13px] text-zinc-400 group-hover:text-zinc-300 mt-1 sm:mt-1.5 leading-snug transition-colors">
                                                Start a new workspace
                                            </div>
                                        </div>
                                    </button>

                                    {/* Join Team Option (Square on mobile, vertical rectangle on >= sm) */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            wasModalOpenRef.current = false;
                                            setActionModalOpen(false);
                                            setJoinModalOpen(true);
                                        }}
                                        className="group relative aspect-square sm:aspect-[4/5] w-full min-w-0 rounded-[22px] bg-[#111318] hover:bg-[#252830] active:scale-[0.98] p-3 min-[400px]:p-4 sm:p-6 flex flex-col items-center sm:items-start justify-center sm:justify-between text-center sm:text-left transition-all duration-200 hover:-translate-y-0.5 shadow-[0_8px_28px_rgba(0,0,0,0.35)] cursor-pointer overflow-hidden"
                                    >
                                        <div className="w-full flex items-center justify-center sm:justify-between mb-2.5 sm:mb-0">
                                            <div className="w-10 h-10 min-[400px]:w-11 min-[400px]:h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/[0.08] group-hover:bg-white text-white group-hover:text-black flex items-center justify-center transition-colors duration-200 shrink-0">
                                                <UserPlus size={20} strokeWidth={2.2} className="sm:w-[22px] sm:h-[22px]" />
                                            </div>
                                            <ArrowUpRight
                                                size={18}
                                                className="hidden sm:block text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                                            />
                                        </div>
                                        <div className="w-full min-w-0">
                                            <div className="text-[13px] min-[400px]:text-[15px] sm:text-lg font-bold text-white leading-tight">
                                                Join Team
                                            </div>
                                            <div className="hidden min-[360px]:block text-[11px] sm:text-[13px] text-zinc-400 group-hover:text-zinc-300 mt-1 sm:mt-1.5 leading-snug transition-colors">
                                                Enter an invite code
                                            </div>
                                        </div>
                                    </button>
                                </div>

                                <div className="hidden sm:flex items-center justify-center gap-4 mt-5 text-[11px] text-zinc-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <kbd className="px-1.5 py-0.5 rounded-md bg-white/[0.07] text-zinc-300 font-mono text-[10px]">N</kbd>
                                        <span>+</span>
                                        <kbd className="px-1.5 py-0.5 rounded-md bg-white/[0.07] text-zinc-300 font-mono text-[10px]">T</kbd>
                                        <span>to toggle</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <kbd className="px-1.5 py-0.5 rounded-md bg-white/[0.07] text-zinc-300 font-mono text-[10px]">Esc</kbd>
                                        <span>to close</span>
                                    </span>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            <CreateTeamModal
                isOpen={createModalOpen}
                initialName={initialTeamName}
                onClose={() => {
                    setCreateModalOpen(false);
                    setInitialTeamName("");
                }}
                onSuccess={(newTeam) => {
                    dispatch(addTeam(newTeam));
                    navigate(getVanityTeamUrl(newTeam));
                }}
            />

            <JoinTeamModal
                isOpen={joinModalOpen}
                onClose={() => setJoinModalOpen(false)}
                onSuccess={(newTeam) => {
                    dispatch(addTeam(newTeam));
                    navigate(getVanityTeamUrl(newTeam));
                }}
            />
        </div>
    );
};

export default Teams;