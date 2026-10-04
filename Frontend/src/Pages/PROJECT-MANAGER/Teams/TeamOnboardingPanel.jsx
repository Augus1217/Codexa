import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { setTeamProjects } from '../../../utils/projectSlice';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getVanityProjectUrl } from '../../../utils/vanityUrls';

const pastelCards = [
    { topBg: 'bg-[#FDECE0]', text: 'text-[#1f1611]', tagBorder: 'border-[#1f1611]/20', tagText: 'text-[#1f1611]' }, 
    { topBg: 'bg-[#E0F8EC]', text: 'text-[#111f18]', tagBorder: 'border-[#111f18]/20', tagText: 'text-[#111f18]' }, 
    { topBg: 'bg-[#E9E0FD]', text: 'text-[#18111f]', tagBorder: 'border-[#18111f]/20', tagText: 'text-[#18111f]' }, 
    { topBg: 'bg-[#E0F2FD]', text: 'text-[#11181f]', tagBorder: 'border-[#11181f]/20', tagText: 'text-[#11181f]' }, 
    { topBg: 'bg-[#FDE0EA]', text: 'text-[#1f1116]', tagBorder: 'border-[#1f1116]/20', tagText: 'text-[#1f1116]' }, 
    { topBg: 'bg-[#F0F2F5]', text: 'text-[#1a1a1a]', tagBorder: 'border-[#1a1a1a]/20', tagText: 'text-[#1a1a1a]' }  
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
    const team = useSelector(store => store.teams.teams.find(t => t._id === teamId));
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
        navigate(getVanityProjectUrl(enrichedProject) + '?tab=architecture');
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
                        className="flex flex-col bg-white rounded-[32px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border border-gray-200 p-2 group"
                    >
                        {/* Inner Colored Top Section */}
                        <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                            <div className="flex justify-between items-start mb-8">
                                <div className="bg-theme-text-primary text-theme-bg-primary text-[14px] font-bold px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-theme-bg-primary/80" />
                                    {project.status ? project.status.replace('_', ' ') : 'PLANNING'}
                                </div>
                            </div>
                            <div className="flex justify-between items-start gap-4 mb-8">
                                <div className="flex-1 min-w-0 pt-1">
                                    <p className={`${theme.text} text-[15px] font-semibold mb-2 uppercase tracking-wide`}>{project.priority || 'MEDIUM'}</p>
                                    <h3 className={`${theme.text} text-[26px] font-bold leading-[1.2] line-clamp-3 pr-2`}>{project.title}</h3>
                                </div>
                                <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-white shadow-sm border border-black/5 mt-1 relative">
                                    {hasPhoto ? (
                                        <img src={creatorPhoto} alt={creatorName} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-lg font-bold text-black">{creatorInitials}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="bg-white px-5 py-4 pt-5 pb-5 flex justify-between items-center rounded-b-[24px]">
                            <div className="flex flex-col min-w-0">
                                <span className="text-[#1a1a1a] font-bold text-[20px] mb-1 truncate max-w-[150px]">
                                    {creatorName}
                                </span>
                            </div>
                            <button className="bg-theme-bg-primary text-theme-text-primary font-bold px-7 py-3 rounded-full text-[15px] hover:bg-theme-bg-primary transition-colors shrink-0">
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
