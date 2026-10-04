import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";
import { getVanityTeamUrl } from "../utils/vanityUrls";
import axios from "axios";
import BASE_URL from "./auth/baseURL";
import { setTeams, addTeam } from "../utils/projectSlice";
import CreateTeamModal from "./PROJECT-MANAGER/Teams/CreateTeamModal";
import JoinTeamForm from "./PROJECT-MANAGER/Teams/JoinTeamForm";
import TeamDetail from "./PROJECT-MANAGER/Teams/TeamDetail";
import { Users, Bookmark, AlignLeft, MoreHorizontal, Pin, Settings, Archive } from 'lucide-react';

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
    { topBg: 'bg-[#E9E0FD]', text: 'text-[#18111f]', tagBorder: 'border-[#18111f]/20', tagText: 'text-[#18111f]' }, // Soft Purple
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

    const handlePinTeam = async (teamId) => {
        try {
            await axios.patch(`${BASE_URL}/teams/${teamId}/pin`, {}, { withCredentials: true });
            fetchMyTeams();
        } catch (err) {
            console.error(err);
        }
    };

    const handleArchiveTeam = async (teamId) => {
        if (!window.confirm("Are you sure you want to archive this team?")) return;
        try {
            await axios.patch(`${BASE_URL}/teams/${teamId}/archive`, {}, { withCredentials: true });
            fetchMyTeams();
        } catch (err) {
            console.error(err);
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
            fetchMyTeams();
        } else if (!selectedTeamId && isTeamsFetched) {
            setLoading(false);
        }
    }, [selectedTeamId, isTeamsFetched]);

    const fetchMyTeams = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}/teams/mine`, { withCredentials: true });
            dispatch(setTeams(res.data.teams));
        } catch (err) {
            console.error("Failed to fetch teams", err);
        } finally {
            setLoading(false);
        }
    };

    if (selectedTeamId) {
        return <TeamDetail teamId={selectedTeamId} onBack={() => navigate('/app/teams')} />;
    }

    return (
        <div className="w-full min-h-screen bg-theme-bg-secondary font-sans text-theme-text-primary p-6 md:p-12 overflow-y-auto scrollbar-none">
            <div className=" mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-theme-border-primary/10 pb-6">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Teams</h1>
                        <p className="text-theme-text-muted">Collaborate, manage, and build together.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
                        <JoinTeamForm onSuccess={(newTeam) => {
                            dispatch(addTeam(newTeam));
                            navigate(getVanityTeamUrl(newTeam));
                        }} />
                        <button
                            onClick={() => setCreateModalOpen(true)}
                            className="bg-theme-bg-primary border border-theme-border-primary/10 hover:border-theme-border-primary/20 hover:opacity-90 text-[#FFFFFF] font-semibold py-3.5 px-6 rounded-xl transition-all whitespace-nowrap"
                        >
                            + New Team
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-theme-bg-primary border border-theme-border-primary/10 h-48 rounded-2xl animate-pulse"></div>
                        ))}
                    </div>
                ) : teams.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl">
                        <div className="w-20 h-20 bg-theme-border-primary/5 rounded-full flex items-center justify-center mb-6">
                            <svg className="w-10 h-10 text-theme-text-disabled" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                        <h3 className="text-xl font-bold mb-2">No teams yet</h3>
                        <p className="text-theme-text-disabled max-w-sm mb-6">Create a new team or join an existing one using an invite code to get started.</p>
                        <button onClick={() => setCreateModalOpen(true)} className="text-[#A7A0F8] hover:text-theme-text-primary font-medium hover:underline">Create your first team</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teams.map(team => {
                            return (
                                <div
                                    key={team._id}
                                    onClick={() => navigate(getVanityTeamUrl(team))}
                                    className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col gap-4 group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                                >
                                    {/* Top Section */}
                                    <div className="flex items-start justify-between">
                                        <div className="flex gap-3">
                                            <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden border border-gray-100 shrink-0 bg-white shadow-sm">
                                                {team.logo ? (
                                                    <img src={team.logo} className="w-full h-full object-cover" alt={team.name} />
                                                ) : (
                                                    <Users className="text-black" size={24} />
                                                )}
                                            </div>
                                            <div className="pt-0.5">
                                                <h3 className="font-bold text-[#1f2937] text-lg leading-tight line-clamp-1">{team.name}</h3>
                                                <p className="text-theme-text-muted text-[13px] font-medium mt-0.5">
                                                    {team.owner?.firstName ? `Owner: ${team.owner.firstName}` : 'Workspace'}
                                                </p>
                                            </div>
                                        </div>

                                    </div>
                                    
                                    {/* Tags under Title */}
                                    <div className="flex gap-2">
                                        <span className="bg-[#fcf3e3] text-[#c28e46] font-bold text-[10px] px-3 py-1.5 rounded-lg uppercase tracking-wider">
                                            {team.status || 'ACTIVE'}
                                        </span>
                                        <span className="bg-[#fcf3e3] text-[#c28e46] font-bold text-[10px] px-3 py-1.5 rounded-lg uppercase tracking-wider">
                                            {team.myRole === 'leader' ? 'LEADER' : team.myRole || 'MEMBER'}
                                        </span>
                                    </div>

                                    {/* Gray info block */}
                                    <div className="bg-[#f5f6fb] rounded-[20px] p-4 flex flex-col gap-3 mt-1">
                                        <div className="flex items-center gap-2 text-gray-600 text-[13px] font-semibold">
                                            <Users size={15} className="text-theme-text-muted" />
                                            <span>{team.memberCount} Team {team.memberCount === 1 ? 'Member' : 'Members'}</span>
                                        </div>
                                        <div className="flex items-start gap-2 text-gray-600 text-[13px] font-medium">
                                            <AlignLeft size={15} className="shrink-0 mt-0.5 text-theme-text-muted" />
                                            <span className="line-clamp-2 leading-relaxed text-theme-text-muted">{team.description || "No description provided."}</span>
                                        </div>
                                        
                                        {/* Member Avatars */}
                                        <div className="flex -space-x-2 overflow-hidden mt-2 ml-1">
                                            {(team.members && team.members.length > 0 ? team.members.slice(0, 5) : []).map(member => {
                                                const hasPhoto = member?.photoUrl?.url && member.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png";
                                                return (
                                                    <div 
                                                        key={member._id}
                                                        className="w-8 h-8 rounded-full border-2 border-[#f5f6fb] flex items-center justify-center overflow-hidden shrink-0 bg-white shadow-sm"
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
                                                <div className="w-8 h-8 rounded-full border-2 border-[#f5f6fb] flex items-center justify-center shrink-0 bg-white shadow-sm">
                                                    <span className="text-[10px] font-extrabold tracking-tight text-theme-text-muted">
                                                        +{team.memberCount - 5}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Footer (Button) */}
                                    <div className="flex items-center gap-3 mt-2">
                                        <div className="relative" onMouseLeave={() => setActiveMenuId(null)}>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveMenuId(activeMenuId === team._id ? null : team._id);
                                                }}
                                                className="w-12 h-12 flex items-center justify-center rounded-full border border-gray-200 text-[#5a67f8] hover:bg-gray-50 transition-colors shrink-0 shadow-sm"
                                            >
                                                <MoreHorizontal size={20} className="text-theme-text-muted" />
                                            </button>
                                            
                                            {activeMenuId === team._id && (
                                                <div className="absolute bottom-full left-0 mb-2 w-48 bg-white border border-gray-100 shadow-xl rounded-2xl overflow-hidden z-50">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handlePinTeam(team._id); setActiveMenuId(null); }}
                                                        className="w-full text-left px-4 py-3 text-[13px] font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 transition-colors"
                                                    >
                                                        <Pin size={16} className={team.isPinned ? "fill-current" : ""} /> {team.isPinned ? 'Unpin Team' : 'Pin Team'}
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { 
                                                            e.stopPropagation(); 
                                                            navigate(getVanityTeamUrl(team), { state: { initialTab: 'settings' } }); 
                                                            setActiveMenuId(null); 
                                                        }}
                                                        className="w-full text-left px-4 py-3 text-[13px] font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 transition-colors"
                                                    >
                                                        <Settings size={16} /> Open Settings
                                                    </button>
                                                    {team.myRole === 'leader' && (
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); handleArchiveTeam(team._id); setActiveMenuId(null); }}
                                                            className="w-full text-left px-4 py-3 text-[13px] font-semibold text-red-500 hover:bg-red-50 flex items-center gap-3 transition-colors"
                                                        >
                                                            <Archive size={16} /> Archive Team
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        <button className="flex-1 bg-[#5a67f8] hover:bg-[#4c57d8] text-theme-text-primary font-semibold py-3.5 rounded-full shadow-sm transition-colors text-[15px]">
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
        </div>
    );
};

export default Teams;