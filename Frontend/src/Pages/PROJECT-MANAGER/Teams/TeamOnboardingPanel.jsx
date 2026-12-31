import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { setTeamProjects } from '../../../utils/projectSlice';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getVanityProjectUrl } from '../../../utils/vanityUrls';

const pastelCards = [
    { topBg: 'bg-[#211e1d]', text: 'text-zinc-100' }, // Subtle Warm Charcoal
    { topBg: 'bg-[#1a221f]', text: 'text-zinc-100' }, // Subtle Sage Charcoal
    { topBg: 'bg-[#1c1d22]', text: 'text-zinc-100' }, // Subtle Charcoal
    { topBg: 'bg-[#1a2026]', text: 'text-zinc-100' }, // Subtle Slate Blue
    { topBg: 'bg-[#231c20]', text: 'text-zinc-100' }, // Subtle Rose Charcoal
    { topBg: 'bg-[#1d1f25]', text: 'text-zinc-100' }  // Neutral Graphite
];

const getColorTheme = (str) => {
    if (!str) return pastelCards[0];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return pastelCards[Math.abs(hash) % pastelCards.length];
};

const TeamOnboardingPanel = ({ teamId }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const cachedProjects = useSelector(store => store.projects?.teamProjects?.[teamId]);
    const team = useSelector(store => store.projects?.teams?.find(t => t._id === teamId) || store.projects?.teamDetails?.[teamId]?.team);
    const [projects, setProjects] = useState(cachedProjects?.projects || []);
    const [loading, setLoading] = useState(!cachedProjects?.isFetched);

    useEffect(() => {
        if (cachedProjects?.isFetched) {
            setProjects(cachedProjects.projects);
            setLoading(false);
        } else {
            fetchProjects();
        }
    }, [teamId, cachedProjects?.isFetched, cachedProjects?.projects]);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}/teams/${teamId}/projects`, { withCredentials: true });
            setProjects(res.data.projects);
            dispatch(setTeamProjects({ teamId, projects: res.data.projects }));
        } catch (err) {
            console.error("Failed to fetch projects", err);
        } finally {
            setLoading(false);
        }
    };

    const handleProjectSelect = (project) => {
        const enrichedProject = { ...project, teamName: team?.name };
        navigate(getVanityProjectUrl(enrichedProject) + '/architecture');
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => <div key={i} className="h-40 bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl animate-pulse"></div>)}
            </div>
        );
    }



    if (projects.length === 0) {
        return (
            <div className="text-center py-12 bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl">
                <p className="text-theme-text-muted font-medium">No projects available for onboarding.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(project => {
                const creatorPhoto = project.createdBy?.photoUrl?.url;
                const hasPhoto = creatorPhoto && creatorPhoto !== "https://geographyandyou.com/images/user-profile.png";
                const creatorInitials = `${project.createdBy?.firstName ? project.createdBy.firstName[0].toUpperCase() : 'U'}${project.createdBy?.lastName ? project.createdBy.lastName[0].toUpperCase() : ''}`;
                const creatorName = `${project.createdBy?.firstName || 'Unknown'} ${project.createdBy?.lastName || ''}`.trim();
                const theme = getColorTheme(project._id);

                return (
                    <div
                        key={project._id}
                        onClick={() => handleProjectSelect(project)}
                        className="flex flex-col bg-[#15161a] hover:bg-[#1b1c21] rounded-[32px] cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1 shadow-[0_4px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.65)] p-2 group"
                    >
                        {/* Inner Colored Top Section */}
                        <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                            <div className="flex justify-between items-start mb-8">
                                <div className="bg-[#121317]/80 backdrop-blur-sm text-zinc-100 text-[14px] font-bold px-4 py-2 rounded-full flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-zinc-200" />
                                    {project.status ? project.status.replace('_', ' ') : 'PLANNING'}
                                </div>
                            </div>
                            <div className="flex justify-between items-start gap-4 mb-8">
                                <div className="flex-1 min-w-0 pt-1">
                                    <p className="text-zinc-400 text-[15px] font-semibold mb-2 uppercase tracking-wide">{project.priority || 'MEDIUM'}</p>
                                    <h3 className={`${theme.text} text-[26px] font-bold leading-[1.2] line-clamp-3 pr-2`}>{project.title}</h3>
                                </div>
                                <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-[#262830] shadow-sm mt-1 relative">
                                    {hasPhoto ? (
                                        <img src={creatorPhoto} alt={creatorName} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-lg font-bold text-zinc-100">{creatorInitials}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="bg-transparent px-5 py-4 pt-5 pb-5 flex justify-between items-center rounded-b-[24px]">
                            <div className="flex flex-col min-w-0">
                                <span className="text-zinc-100 font-bold text-[20px] mb-1 truncate max-w-[150px]">
                                    {creatorName}
                                </span>
                            </div>
                            <button className="bg-white hover:bg-zinc-200 text-black font-bold px-7 py-3 rounded-full text-[15px] transition-colors shrink-0">
                                Architecture
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default TeamOnboardingPanel;
