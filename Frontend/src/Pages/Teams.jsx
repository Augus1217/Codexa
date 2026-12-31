import { useState, useEffect, useMemo, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";
import { getVanityTeamUrl } from "../utils/vanityUrls";
import axios from "axios";
import BASE_URL from "./auth/baseURL";
import { setTeams, addTeam, updateTeamInList, removeTeam } from "../utils/projectSlice";
import CreateTeamModal from "./PROJECT-MANAGER/Teams/CreateTeamModal";
import JoinTeamModal from "./PROJECT-MANAGER/Teams/JoinTeamModal";
import TeamDetail from "./PROJECT-MANAGER/Teams/TeamDetail";
import { Users, Bookmark, AlignLeft, MoreHorizontal, Pin, Settings, Archive, Pencil, Plus, UserPlus } from 'lucide-react';
import { writingToPlainText } from "../components/WritingBench";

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
    const [loading, setLoading] = useState(!isTeamsFetched);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [initialTeamName, setInitialTeamName] = useState("");
    const { teamId: routeTeamId } = useParams();
    const selectedTeamId = routeTeamId || null;
    const [searchParams, setSearchParams] = useSearchParams();
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [joinModalOpen, setJoinModalOpen] = useState(false);
    const [actionDropdownOpen, setActionDropdownOpen] = useState(false);
    const actionDropdownRef = useRef(null);

    useEffect(() => {
        if (!actionDropdownOpen) return;
        const handleOutsideClick = (e) => {
            if (actionDropdownRef.current && !actionDropdownRef.current.contains(e.target)) {
                setActionDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [actionDropdownOpen]);

    const sortedTeams = useMemo(() => {
        return [...teams].sort((a, b) => {
            const aPinned = Boolean(a.isPinned);
            const bPinned = Boolean(b.isPinned);
            if (aPinned === bPinned) return 0;
            return aPinned ? -1 : 1;
        });
    }, [teams]);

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
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-theme-border-primary/10 pb-6">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Teams</h1>
                        <p className="text-theme-text-muted">Collaborate, manage, and build together.</p>
                    </div>
                    {/* Pencil Action Button & Dropdown */}
                    <div className="relative" ref={actionDropdownRef}>
                        <button
                            type="button"
                            onClick={() => setActionDropdownOpen(prev => !prev)}
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm ${
                                actionDropdownOpen 
                                    ? 'bg-white text-black ring-2 ring-black/10 scale-95' 
                                    : 'bg-theme-bg-primary border border-theme-border-primary/15 hover:border-theme-border-primary/30 text-theme-text-primary hover:bg-theme-bg-secondary'
                            }`}
                            title="Team Actions"
                            aria-label="Team Actions"
                        >
                            <Pencil size={18} />
                        </button>

                        {actionDropdownOpen && (
                            <div className="absolute right-0 top-full mt-2 w-56 bg-theme-bg-primary border border-theme-border-primary/15 shadow-2xl rounded-2xl overflow-hidden z-50 py-1.5 animate-in fade-in zoom-in-95 duration-150">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActionDropdownOpen(false);
                                        setCreateModalOpen(true);
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm font-semibold text-theme-text-primary hover:bg-theme-border-primary/10 flex items-center gap-3 transition-colors cursor-pointer group"
                                >
                                    <div className="w-8 h-8 rounded-xl bg-theme-border-primary/10 group-hover:bg-theme-text-primary group-hover:text-theme-bg-primary flex items-center justify-center text-theme-text-primary transition-colors shrink-0">
                                        <Plus size={16} />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-[13px] leading-tight">Create New Team</div>
                                        <div className="text-[11px] text-theme-text-muted font-normal mt-0.5">Start a new workspace</div>
                                    </div>
                                </button>

                                <div className="h-px bg-theme-border-primary/10 my-1 mx-2" />

                                <button
                                    type="button"
                                    onClick={() => {
                                        setActionDropdownOpen(false);
                                        setJoinModalOpen(true);
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm font-semibold text-theme-text-primary hover:bg-theme-border-primary/10 flex items-center gap-3 transition-colors cursor-pointer group"
                                >
                                    <div className="w-8 h-8 rounded-xl bg-theme-border-primary/10 group-hover:bg-theme-text-primary group-hover:text-theme-bg-primary flex items-center justify-center text-theme-text-primary transition-colors shrink-0">
                                        <UserPlus size={16} />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-[13px] leading-tight">Join New Team</div>
                                        <div className="text-[11px] text-theme-text-muted font-normal mt-0.5">Enter invite code</div>
                                    </div>
                                </button>
                            </div>
                        )}
                    </div>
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
                                    className="bg-[#15161a] hover:bg-[#1b1c21] rounded-[26px] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.65)] flex flex-col gap-4 group cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1"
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
                                                className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shrink-0 transition-colors cursor-pointer"
                                                title="Pinned Team (Click to unpin)"
                                            >
                                                <Pin size={12} className="fill-amber-400 text-amber-400 -rotate-45" />
                                                <span>PINNED</span>
                                            </button>
                                        )}
                                    </div>
                                    

                                    {/* Gray info block */}
                                    <div className="bg-[#1d1f25] rounded-[20px] p-4 flex flex-col gap-3 mt-1 transition-colors duration-300 group-hover:bg-[#21232a]">
                                        <div className="flex items-center gap-2 text-zinc-300 text-[13px] font-semibold">
                                            <Users size={15} className="text-zinc-400" />
                                            <span>{team.memberCount} Team {team.memberCount === 1 ? 'Member' : 'Members'}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-zinc-400 text-[13px] font-medium">
                                            <AlignLeft size={15} className="shrink-0 mt-0.5 text-zinc-400" />
                                            <span className="line-clamp-2 leading-relaxed text-zinc-400">{writingToPlainText(team.description) || "No description provided."}</span>
                                        </div>
                                        
                                        {/* Member Avatars */}
                                        <div className="flex -space-x-2 overflow-hidden mt-2 ml-1">
                                            {(team.members && team.members.length > 0 ? team.members.slice(0, 5) : []).map(member => {
                                                const hasPhoto = member?.photoUrl?.url && member.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png";
                                                return (
                                                    <div 
                                                        key={member._id}
                                                        className="w-8 h-8 rounded-full border-2 border-[#1d1f25] flex items-center justify-center overflow-hidden shrink-0 bg-[#2a2c34] shadow-sm"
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
                                                <div className="w-8 h-8 rounded-full border-2 border-[#1d1f25] flex items-center justify-center shrink-0 bg-[#2a2c34] shadow-sm">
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
                                                    className="absolute bottom-full left-0 mb-2 w-48 bg-[#1d1f25] shadow-2xl rounded-2xl overflow-hidden z-50 py-1"
                                                >
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handlePinTeam(team._id); setActiveMenuId(null); }}
                                                        className="w-full text-left px-4 py-3 text-[13px] font-semibold text-zinc-200 hover:bg-white/[0.06] flex items-center gap-3 transition-colors cursor-pointer"
                                                    >
                                                        <Pin size={16} className={team.isPinned ? "fill-amber-400 text-amber-400 -rotate-45" : "text-zinc-400 -rotate-45"} /> {team.isPinned ? 'Unpin Team' : 'Pin Team'}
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