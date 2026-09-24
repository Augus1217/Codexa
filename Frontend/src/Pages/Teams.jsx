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
import { Users } from 'lucide-react';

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
        <div className="w-full min-h-screen bg-[#000000] font-sans text-white p-6 md:p-12 overflow-y-auto">
            <div className=" mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-white/10 pb-6">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Teams</h1>
                        <p className="text-zinc-400">Collaborate, manage, and build together.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
                        <JoinTeamForm onSuccess={(newTeam) => {
                            dispatch(addTeam(newTeam));
                            navigate(getVanityTeamUrl(newTeam));
                        }} />
                        <button
                            onClick={() => setCreateModalOpen(true)}
                            className="bg-[#0a0a0a] border border-white/10 hover:border-white/20 hover:opacity-90 text-[#FFFFFF] font-semibold py-3.5 px-6 rounded-xl transition-all whitespace-nowrap"
                        >
                            + New Team
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-[#0a0a0a] border border-white/10 h-48 rounded-2xl animate-pulse"></div>
                        ))}
                    </div>
                ) : teams.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center bg-[#0a0a0a] border border-white/10 rounded-3xl">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                            <svg className="w-10 h-10 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                        <h3 className="text-xl font-bold mb-2">No teams yet</h3>
                        <p className="text-zinc-500 max-w-sm mb-6">Create a new team or join an existing one using an invite code to get started.</p>
                        <button onClick={() => setCreateModalOpen(true)} className="text-[#A7A0F8] hover:text-white font-medium hover:underline">Create your first team</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teams.map(team => {
                            const theme = getColorTheme(team._id);

                            return (
                                <div
                                    key={team._id}
                                    onClick={() => navigate(getVanityTeamUrl(team))}
                                    className="flex flex-col bg-white rounded-[32px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border border-gray-200 p-2 group"
                                >
                                    {/* Inner Colored Top Section */}
                                    <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                                        {/* Tag & Icon */}
                                        <div className="flex justify-between items-start mb-8">
                                            <div className="bg-white text-black text-[14px] font-bold px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-black/80" />
                                                Team Workspace
                                            </div>
                                            <button className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black hover:bg-gray-50 transition-colors shadow-sm shrink-0">
                                                <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                                            </button>
                                        </div>

                                        {/* Role & Title */}
                                        <div className="flex justify-between items-start gap-4 mb-8">
                                            <div className="flex-1 min-w-0 pt-1">
                                                <p className={`${theme.text} text-[15px] font-semibold mb-2 uppercase tracking-wide`}>
                                                    {team.myRole === 'leader' ? 'Leader' : team.myRole || 'Member'}
                                                </p>
                                                <h3 className={`${theme.text} text-[26px] font-bold leading-[1.2] line-clamp-3 pr-2`}>{team.name}</h3>
                                            </div>
                                            <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-white shadow-sm border border-black/5 mt-1 relative text-black">
                                                {team.logo ? (
                                                    <img src={team.logo} alt={`${team.name} logo`} className="w-full h-full object-cover relative z-10" />
                                                ) : (
                                                    <Users size={24} />
                                                )}
                                                <div className="absolute inset-0 bg-black opacity-10 pointer-events-none"></div>
                                            </div>
                                        </div>

                                        {/* Description excerpt */}
                                        <div className="mt-auto">
                                            <p className={`border ${theme.tagBorder} ${theme.tagText} px-4 py-3 rounded-2xl text-[13px] font-medium leading-relaxed bg-transparent line-clamp-3`}>
                                                {team.description || "No description provided."}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Bottom Section */}
                                    <div className="bg-white px-5 py-4 pt-5 pb-5 flex justify-between items-center rounded-b-[24px]">
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-[#1a1a1a] font-bold text-[20px] mb-1 truncate max-w-[150px]">
                                                {team.memberCount} {team.memberCount === 1 ? 'Member' : 'Members'}
                                            </span>
                                            <div className="flex flex-wrap items-center gap-1.5 text-gray-400 text-[14px] font-medium">
                                                <div className="flex -space-x-2 overflow-hidden mt-1">
                                                    {(team.members && team.members.length > 0 ? team.members.slice(0, 3) : []).map((member, idx) => {
                                                        const hasPhoto = member?.photoUrl?.url && member.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png";
                                                        return (
                                                            <div
                                                                key={member._id || idx}
                                                                className="w-6 h-6 rounded-full border border-white flex items-center justify-center overflow-hidden shrink-0 bg-gray-100 text-gray-600"
                                                            >
                                                                {hasPhoto ? (
                                                                    <img src={member.photoUrl.url} alt="Member" className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <span className="text-[9px] font-extrabold tracking-tight">
                                                                        {member.firstName ? member.firstName.charAt(0).toUpperCase() : 'U'}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                    {team.memberCount > 3 && (
                                                        <div className="w-6 h-6 rounded-full bg-gray-100 border border-white flex items-center justify-center text-[9px] font-bold text-gray-600 shrink-0">
                                                            +{team.memberCount - 3}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <button className="bg-[#1a1a1a] text-white font-bold px-7 py-3 rounded-full text-[15px] hover:bg-black transition-colors shrink-0">
                                            Enter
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