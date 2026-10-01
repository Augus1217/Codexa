import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { setTeamProjects, addProjectToTeam, updateProjectInTeam } from '../../../utils/projectSlice';
import CreateProjectModal from './CreateProjectModal';
import { Github } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';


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


const ProjectListView = ({ teamId, onProjectSelect }) => {
    const dispatch = useDispatch();
    const cachedProjects = useSelector(store => store.projects?.teamProjects?.[teamId]);
    const [projects, setProjects] = useState(cachedProjects?.projects || []);
    const [loading, setLoading] = useState(!cachedProjects?.isFetched);
    const [createModalOpen, setCreateModalOpen] = useState(false);

    // Filters
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    useEffect(() => {
        if (!statusFilter && !priorityFilter && cachedProjects?.isFetched) {
            setProjects(cachedProjects.projects);
            setLoading(false);
        } else if (cachedProjects?.isFetched) {
            let filtered = cachedProjects.projects;
            if (statusFilter) filtered = filtered.filter(p => p.status === statusFilter);
            if (priorityFilter) filtered = filtered.filter(p => p.priority === priorityFilter);
            setProjects(filtered);
            setLoading(false);
        } else {
            fetchProjects();
        }
    }, [teamId, statusFilter, priorityFilter, cachedProjects?.isFetched, cachedProjects?.projects]);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.append('status', statusFilter);
            if (priorityFilter) params.append('priority', priorityFilter);

            const res = await axios.get(`${BASE_URL}/teams/${teamId}/projects?${params.toString()}`, { withCredentials: true });
            setProjects(res.data.projects);
            if (!statusFilter && !priorityFilter) {
                dispatch(setTeamProjects({ teamId, projects: res.data.projects }));
            }
        } catch (err) {
            console.error("Failed to fetch projects", err);
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex gap-2">
                    <CustomSelect
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-theme-bg-primary border border-theme-border-primary/10 text-sm font-semibold text-theme-text-secondary rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Statuses</option>
                        <option value="planning">Planning</option>
                        <option value="active">Active</option>
                        <option value="on_hold">On Hold</option>
                        <option value="completed">Completed</option>
                    </CustomSelect>
                    <CustomSelect
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="bg-theme-bg-primary border border-theme-border-primary/10 text-sm font-semibold text-theme-text-secondary rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Priorities</option>
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </CustomSelect>
                </div>

                <button
                    onClick={() => setCreateModalOpen(true)}
                    className="bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-[0_0_15px_rgba(255,255,255,0.1)] text-sm active:scale-95 flex items-center gap-1.5"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                    New Project
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-40 bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl animate-pulse"></div>)}
                </div>
            ) : projects.length === 0 ? (
                <div className="text-center py-12 bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl">
                    <p className="text-theme-text-muted font-medium">No projects found. Create one to get started.</p>
                </div>
            ) : (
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
                                onClick={() => onProjectSelect(project)}
                                className="flex flex-col bg-white rounded-[32px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border border-gray-200 p-2 group"
                            >
                                {/* Inner Colored Top Section */}
                                <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                                    {/* Status & Github */}
                                    <div className="flex justify-between items-start mb-8">
                                        <div className="bg-theme-text-primary text-theme-bg-primary text-[14px] font-bold px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-theme-bg-primary/80" />
                                            {project.status ? project.status.replace('_', ' ') : 'PLANNING'}
                                        </div>
                                        {project.githubRepo ? (
                                            <a 
                                                href={project.githubRepo.startsWith('http') ? project.githubRepo : `https://github.com/${project.githubRepo}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black hover:bg-gray-50 transition-colors shadow-sm shrink-0"
                                                title="View on GitHub"
                                            >
                                                <Github size={18} />
                                            </a>
                                        ) : (
                                            <button className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black hover:bg-gray-50 transition-colors shadow-sm shrink-0">
                                                <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                                            </button>
                                        )}
                                    </div>

                                    {/* Role, Title & Logo */}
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
                                            <div className="absolute inset-0 bg-theme-bg-primary opacity-10"></div>
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mt-auto">
                                        <span className={`border ${theme.tagBorder} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium tracking-wide bg-transparent uppercase`}>
                                            {project.status ? project.status.replace('_', ' ') : 'PLANNING'}
                                        </span>
                                        <span className={`border ${theme.tagBorder} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium tracking-wide bg-transparent uppercase`}>
                                            {project.priority || 'MEDIUM'}
                                        </span>
                                        {(project.links && project.links.length > 0) && (
                                            <span className={`border ${theme.tagBorder} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium bg-transparent flex items-center gap-1`}>
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                                {project.links.length} Links
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Bottom Section */}
                                <div className="bg-white px-5 py-4 pt-5 pb-5 flex justify-between items-center rounded-b-[24px]">
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-[#1a1a1a] font-bold text-[20px] mb-1 truncate max-w-[150px]">
                                            {creatorName}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1.5 text-theme-text-muted text-[14px] font-medium">
                                            <span>Created</span>
                                            <span>{project.createdAt ? new Date(project.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}</span>
                                        </div>
                                    </div>
                                    
                                    <button className="bg-theme-bg-primary text-theme-text-primary font-bold px-7 py-3 rounded-full text-[15px] hover:bg-theme-bg-primary transition-colors shrink-0">
                                        Details
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <CreateProjectModal
                isOpen={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                teamId={teamId}
                onSuccess={(newProject) => {
                    const exists = cachedProjects?.projects?.some(p => p._id === newProject._id);
                    if (exists) {
                        dispatch(updateProjectInTeam({ teamId, project: newProject }));
                    } else {
                        dispatch(addProjectToTeam({ teamId, project: newProject }));
                    }
                }}
            />
        </div>
    );
};

export default ProjectListView;
