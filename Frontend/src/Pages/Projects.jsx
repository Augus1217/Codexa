import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import BASE_URL from './auth/baseURL';
import { setTeams, setAllProjects } from '../utils/projectSlice';
import CreateProjectModal from './PROJECT-MANAGER/Projects/CreateProjectModal';
import ProjectDetailPanel from './PROJECT-MANAGER/Projects/ProjectDetailPanel';

import { getVanityProjectUrl } from '../utils/vanityUrls';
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

const Projects = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const params = useParams();
    const issueId = params.issueId;
    // Because of route ambiguity with vanity URLs, React Router might assign the actual projectId to `tab` or `projectName`.
    // In project vanity URLs (without issue), the projectId is the ONLY 24-character hex string.
    // If issueId is present, the static '/issue/' segment disambiguates the route, so params.projectId is correct.
    const projectId = issueId 
        ? params.projectId 
        : Object.values(params).find(val => val && /^[0-9a-fA-F]{24}$/.test(val));
    const loggedInUser = useSelector(store => store.user?.user);
    const { teams, isTeamsFetched, allProjects: cachedProjects, isAllProjectsFetched } = useSelector((store) => store.projects || { teams: [], isTeamsFetched: false, allProjects: [], isAllProjectsFetched: false });

    const [allProjects, setAllProjectsState] = useState(cachedProjects || []);
    const [loading, setLoading] = useState(!isAllProjectsFetched);
    const [selectedProject, setSelectedProject] = useState(null);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [initialProjectName, setInitialProjectName] = useState("");
    const [searchParams, setSearchParams] = useSearchParams();

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTeamFilter, setSelectedTeamFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    useEffect(() => {
        if (!isAllProjectsFetched) {
            fetchData();
        } else {
            setAllProjectsState(cachedProjects);
            setLoading(false);
        }

        const action = searchParams.get('action');
        const name = searchParams.get('name');

        if (action === 'create-project' && name) {
            window.history.replaceState(null, '', window.location.pathname);
            setSearchParams({}, { replace: true });
            const autoCreateProject = async () => {
                try {
                    let targetTeamId = teams.length > 0 ? teams[0]._id : null;
                    if (!targetTeamId) {
                        const teamsRes = await axios.get(`${BASE_URL}/teams/mine`, { withCredentials: true });
                        const currentTeams = teamsRes.data.teams || [];
                        dispatch(setTeams(currentTeams));
                        targetTeamId = currentTeams.length > 0 ? currentTeams[0]._id : null;
                    }
                    if (!targetTeamId) throw new Error("No team available");

                    const res = await axios.post(`${BASE_URL}/teams/${targetTeamId}/projects`, {
                        title: name,
                        description: "Auto-created by Shastra AI",
                        status: 'planning',
                        priority: 'medium'
                    }, { withCredentials: true });

                    // Route directly to the newly created project using vanity URL
                    const newProject = res.data.project;
                    const fullProject = { ...newProject, teamName: currentTeams.find(t => t._id === targetTeamId)?.name || 'Independent' };
                    navigate(getVanityProjectUrl(fullProject));
                } catch (err) {
                    console.error("Failed to auto-create project", err);
                    setCreateModalOpen(true);
                    setInitialProjectName(name);
                }
            };
            autoCreateProject();
        } else if (action === 'create-project') {
            window.history.replaceState(null, '', window.location.pathname);
            setCreateModalOpen(true);
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    useEffect(() => {
        if (projectId && allProjects.length > 0) {
            const projectToSelect = allProjects.find(p => p._id === projectId);
            if (projectToSelect) {
                setSelectedProject(projectToSelect);
            }
        } else if (!projectId) {
            setSelectedProject(null);
        }
    }, [allProjects, projectId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Fetch user's teams first to gather roles and IDs
            let currentTeams = teams;
            if (!isTeamsFetched || currentTeams.length === 0) {
                const teamsRes = await axios.get(`${BASE_URL}/teams/mine`, { withCredentials: true });
                currentTeams = teamsRes.data.teams || [];
                dispatch(setTeams(currentTeams));
            }

            // 2. Fetch projects for each team in parallel
            const projectPromises = currentTeams.map(async (team) => {
                try {
                    const res = await axios.get(`${BASE_URL}/teams/${team._id}/projects`, { withCredentials: true });
                    return (res.data.projects || []).map(p => ({
                        ...p,
                        teamId: team._id,
                        teamName: team.name,
                        myRole: team.myRole || 'member'
                    }));
                } catch (err) {
                    console.error(`Failed to fetch projects for team ${team._id}`, err);
                    return [];
                }
            });

            const projectsArrays = await Promise.all(projectPromises);

            // 3. Fetch personal projects
            let personalProjects = [];
            try {
                const res = await axios.get(`${BASE_URL}/personal-projects`, { withCredentials: true });
                personalProjects = (res.data.projects || []).map(p => ({
                    ...p,
                    teamId: null,
                    teamName: 'Personal',
                    myRole: 'leader'
                }));
            } catch (err) {
                console.error("Failed to fetch personal projects", err);
            }

            const combinedProjects = [...projectsArrays.flat(), ...personalProjects].sort((a, b) => {
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            });

            setAllProjectsState(combinedProjects);
            dispatch(setAllProjects(combinedProjects));
        } catch (err) {
            console.error("Error fetching projects dashboard data:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSuccess = (newProject, targetTeamId) => {
        let enrichedProject;
        if (!targetTeamId) {
            enrichedProject = {
                ...newProject,
                teamId: null,
                teamName: 'Personal',
                myRole: 'leader'
            };
        } else {
            const targetTeam = teams.find(t => t._id === targetTeamId);
            enrichedProject = {
                ...newProject,
                teamId: targetTeamId,
                teamName: targetTeam ? targetTeam.name : 'Team',
                myRole: targetTeam ? targetTeam.myRole : 'member'
            };
        }
        const updatedProjects = (() => {
            const exists = allProjects.some(p => p._id === enrichedProject._id);
            if (exists) {
                return allProjects.map(p => p._id === enrichedProject._id ? enrichedProject : p);
            }
            return [enrichedProject, ...allProjects];
        })();

        setAllProjectsState(updatedProjects);
        dispatch(setAllProjects(updatedProjects));
        setSelectedProject(enrichedProject);
        navigate(getVanityProjectUrl(enrichedProject));
    };

    const getStatusColor = (status = '') => {
        switch (status.toLowerCase()) {
            case 'planning': return 'bg-theme-bg-secondary text-theme-text-secondary border-white/[0.08]';
            case 'active': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            case 'on_hold': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 'completed': return 'bg-theme-text-primary/[0.08] text-theme-text-primary border-white/[0.12]';
            default: return 'bg-theme-bg-secondary text-theme-text-muted border-theme-border-primary/10';
        }
    };

    const getPriorityColor = (priority = '') => {
        switch (priority.toLowerCase()) {
            case 'urgent': return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 'high': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
            case 'medium': return 'bg-theme-bg-tertiary text-theme-text-secondary border-white/[0.08]';
            case 'low': return 'bg-theme-bg-secondary text-theme-text-muted border-theme-border-primary/10';
            default: return 'bg-theme-bg-secondary text-theme-text-muted border-theme-border-primary/10';
        }
    };

    const getRoleBadge = (role = '') => {
        switch (role.toLowerCase()) {
            case 'leader':
                return 'bg-theme-text-primary/[0.1] text-theme-text-primary border border-white/[0.15]';
            case 'admin':
                return 'bg-theme-bg-tertiary text-theme-text-secondary border border-white/[0.1]';
            default:
                return 'bg-theme-bg-secondary text-theme-text-muted border border-theme-border-primary/10';
        }
    };

    // Filtered project stream
    const filteredProjects = allProjects.filter(project => {
        const matchesSearch = !searchQuery.trim() ||
            (project.title && project.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (project.description && project.description.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesTeam = !selectedTeamFilter || project.teamId === selectedTeamFilter;
        const matchesStatus = !statusFilter || project.status === statusFilter;
        const matchesPriority = !priorityFilter || project.priority === priorityFilter;
        return matchesSearch && matchesTeam && matchesStatus && matchesPriority;
    });

    const isFiltered = Boolean(searchQuery || selectedTeamFilter || statusFilter || priorityFilter);

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedTeamFilter('');
        setStatusFilter('');
        setPriorityFilter('');
    };

    // Render detail panel if a project is selected (No Team front-end displayed!)
    if (selectedProject) {
        return (
            <div className="flex flex-col w-full min-h-screen bg-theme-bg-secondary text-theme-text-primary p-4 md:p-12 font-sans">
                <div className="flex-1 flex flex-col">
                    <ProjectDetailPanel
                        teamId={selectedProject.teamId}
                        projectId={selectedProject._id}
                        myRole={selectedProject.myRole}
                        initialIssueId={issueId}
                        onBack={() => {
                            setSelectedProject(null);
                            navigate('/app/projects');
                        }}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-theme-bg-secondary text-theme-text-primary p-4 md:p-12 overflow-y-auto scrollbar-none font-sans selection:bg-theme-text-primary/20">
            <div className="w-full mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-theme-border-primary/10 pb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-theme-text-primary via-theme-text-primary to-theme-text-muted bg-clip-text text-transparent">
                                Projects
                            </h1>
                            {!loading && (
                                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-theme-bg-primary border border-theme-border-primary/10 text-theme-text-secondary">
                                    {allProjects.length} {allProjects.length === 1 ? 'Initiative' : 'Initiatives'}
                                </span>
                            )}
                        </div>
                        <p className="text-theme-text-muted text-sm md:text-base max-w-2xl">
                            Collaborate, oversee tasks, and drive your initiatives forward across all your teams in a single command dashboard.
                        </p>
                    </div>
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <button
                            onClick={() => setCreateModalOpen(true)}
                            title="Create a new project"
                            className="w-full sm:w-auto bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-bold py-2.5 px-5 rounded-xl transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_25px_rgba(255,255,255,0.25)] active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2 text-sm"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                            New Project
                        </button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Total Projects Card */}
                    <div
                        onClick={() => { resetFilters(); navigate('/app/projects'); }}
                        className="group relative bg-theme-bg-primary border border-theme-border-primary/10 hover:border-white/[0.12] rounded-2xl p-4 md:p-6 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 overflow-hidden flex items-center justify-between"
                    >
                        <div className="relative z-10">
                            <div className="flex items-center gap-2.5 mb-3">
                                <div className="w-9 h-9 rounded-xl bg-theme-bg-secondary border border-white/[0.08] flex items-center justify-center text-theme-text-primary">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-theme-text-muted group-hover:text-theme-text-secondary transition-colors">
                                    Total Projects
                                </span>
                            </div>
                            <div className="text-3xl md:text-4xl font-black text-theme-text-primary tracking-tight flex items-baseline gap-2">
                                {loading ? <span className="text-2xl text-zinc-600 animate-pulse">---</span> : allProjects.length}
                                <span className="text-xs text-theme-text-disabled font-normal">Across all teams</span>
                            </div>
                        </div>
                        <div className="relative z-10 flex flex-col items-end justify-between h-full">
                            <span className="text-xs font-semibold text-theme-text-muted group-hover:text-theme-text-primary flex items-center gap-1 mt-2 transition-colors">
                                View Initiatives
                                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                            </span>
                        </div>
                    </div>

                    {/* Total Teams Card */}
                    <div
                        onClick={() => navigate('/app/teams')}
                        className="group relative bg-theme-bg-primary border border-theme-border-primary/10 hover:border-white/[0.12] rounded-2xl p-4 md:p-6 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 overflow-hidden flex items-center justify-between"
                    >
                        <div className="relative z-10">
                            <div className="flex items-center gap-2.5 mb-3">
                                <div className="w-9 h-9 rounded-xl bg-theme-bg-secondary border border-white/[0.08] flex items-center justify-center text-theme-text-primary">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-theme-text-muted group-hover:text-theme-text-secondary transition-colors">
                                    Total Teams
                                </span>
                            </div>
                            <div className="text-3xl md:text-4xl font-black text-theme-text-primary tracking-tight flex items-baseline gap-2">
                                {!isTeamsFetched && teams.length === 0 ? <span className="text-2xl text-zinc-600 animate-pulse">---</span> : teams.length}
                                <span className="text-xs text-theme-text-disabled font-normal">Active workspaces</span>
                            </div>
                        </div>
                        <div className="relative z-10 flex flex-col items-end justify-between h-full">
                            <span className="text-xs font-semibold text-theme-text-muted group-hover:text-theme-text-primary flex items-center gap-1 mt-2 transition-colors">
                                Manage Teams
                                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl p-4 md:p-3 md:p-5 shadow-lg">
                    <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                        {/* Search Input */}
                        <div className="relative flex-1">
                            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-disabled" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search project titles or descriptions..."
                                className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-theme-text-primary placeholder-zinc-500 focus:outline-none focus:border-white/[0.2] transition-all"
                            />
                        </div>

                        {/* Filter Dropdowns */}
                        <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
                            <CustomSelect
                                value={selectedTeamFilter}
                                onChange={(e) => setSelectedTeamFilter(e.target.value)}
                                aria-label="Filter by Team"
                                className="bg-theme-bg-secondary border border-theme-border-primary/10 text-xs font-medium text-theme-text-secondary rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer min-w-[130px]"
                            >
                                <option value="">All Teams</option>
                                {teams.map(t => (
                                    <option key={t._id} value={t._id}>{t.name}</option>
                                ))}
                            </CustomSelect>

                            <CustomSelect
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                aria-label="Filter by Status"
                                className="bg-theme-bg-secondary border border-theme-border-primary/10 text-xs font-medium text-theme-text-secondary rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer min-w-[130px]"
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
                                aria-label="Filter by Priority"
                                className="bg-theme-bg-secondary border border-theme-border-primary/10 text-xs font-medium text-theme-text-secondary rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer min-w-[130px]"
                            >
                                <option value="">All Priorities</option>
                                <option value="urgent">Urgent</option>
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </CustomSelect>

                            {isFiltered && (
                                <button
                                    onClick={resetFilters}
                                    className="text-xs text-theme-text-secondary hover:text-theme-text-primary px-3.5 py-2.5 rounded-xl border border-theme-border-primary/10 bg-theme-bg-secondary hover:bg-theme-bg-tertiary font-semibold transition-all shrink-0 flex items-center gap-1.5"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Projects Grid Display */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="bg-theme-bg-primary border border-theme-border-primary/10 h-64 rounded-2xl animate-pulse p-4 md:p-6 flex flex-col justify-between">
                                <div className="space-y-3">
                                    <div className="w-1/3 h-4 bg-theme-border-primary/5 rounded"></div>
                                    <div className="w-3/4 h-6 bg-theme-text-primary/10 rounded"></div>
                                    <div className="w-full h-12 bg-theme-border-primary/5 rounded"></div>
                                </div>
                                <div className="w-full h-8 bg-theme-border-primary/5 rounded-lg"></div>
                            </div>
                        ))}
                    </div>
                ) : filteredProjects.length === 0 ? (
                    <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl p-6 md:p-12 text-center flex flex-col items-center justify-center min-h-[350px]">
                        <div className="w-16 h-16 bg-theme-bg-secondary border border-white/[0.08] rounded-2xl flex items-center justify-center mb-6 shadow-xl text-theme-text-primary">
                            <svg className="w-8 h-8 text-theme-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                        </div>
                        <h3 className="text-xl font-bold text-theme-text-primary mb-2">
                            {isFiltered ? "No projects found matching filters" : "No projects across your teams"}
                        </h3>
                        <p className="text-sm text-theme-text-muted max-w-md mb-8">
                            {isFiltered
                                ? "try adjusting or clearing your search queries and dropdown filters above."
                                : "Get started by launching your team's first project initiative to structure issues, links, and milestones."}
                        </p>
                        {isFiltered ? (
                            <button
                                onClick={resetFilters}
                                className="bg-theme-text-primary/[0.08] hover:bg-theme-text-primary/[0.15] text-theme-text-primary text-xs font-bold px-5 py-2.5 rounded-xl transition-all"
                            >
                                Clear All Filters
                            </button>
                        ) : (
                            <button
                                onClick={() => setCreateModalOpen(true)}
                                className="bg-theme-text-primary hover:opacity-90 text-theme-bg-primary text-xs font-bold px-4 md:px-6 py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)] active:scale-95 disabled:opacity-50"
                            >
                                + Create Your First Project
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProjects.map((project) => {
                            const creatorPhoto = project.createdBy?.photoUrl?.url;
                            const hasPhoto = creatorPhoto && creatorPhoto !== "https://geographyandyou.com/images/user-profile.png";
                            const creatorInitials = `${project.createdBy?.firstName ? project.createdBy.firstName[0].toUpperCase() : 'U'}${project.createdBy?.lastName ? project.createdBy.lastName[0].toUpperCase() : ''}`;
                            const creatorName = `${project.createdBy?.firstName || 'Unknown'} ${project.createdBy?.lastName || ''}`.trim();

                                const theme = getColorTheme(project._id);

                                return (
                                    <div
                                        key={project._id}
                                        onClick={() => {
                                            navigate(getVanityProjectUrl(project));
                                        }}
                                        className="flex flex-col bg-theme-text-primary rounded-[32px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border border-gray-200 p-2 group"
                                    >
                                        {/* Inner Colored Top Section */}
                                        <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                                            {/* Team Name & Github */}
                                            <div className="flex justify-between items-start mb-8">
                                                <div className="bg-theme-text-primary text-theme-bg-primary text-[14px] font-bold px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-theme-bg-primary/80" />
                                                    {project.teamName}
                                                </div>
                                                {project.githubRepo ? (
                                                    <a 
                                                        href={project.githubRepo.startsWith('http') ? project.githubRepo : `https://github.com/${project.githubRepo}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="w-10 h-10 rounded-full bg-theme-text-primary flex items-center justify-center text-theme-bg-primary hover:bg-gray-50 transition-colors shadow-sm shrink-0"
                                                        title="View on GitHub"
                                                    >
                                                        <Github size={18} />
                                                    </a>
                                                ) : (
                                                    <button className="w-10 h-10 rounded-full bg-theme-text-primary flex items-center justify-center text-theme-bg-primary hover:bg-gray-50 transition-colors shadow-sm shrink-0">
                                                        <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                                                    </button>
                                                )}
                                            </div>

                                            {/* Role, Title & Logo */}
                                            <div className="flex justify-between items-start gap-4 mb-8">
                                                <div className="flex-1 min-w-0 pt-1">
                                                    <p className={`${theme.text} text-[15px] font-semibold mb-2 uppercase tracking-wide`}>{project.myRole}</p>
                                                    <h3 className={`${theme.text} text-[26px] font-bold leading-[1.2] line-clamp-3 pr-2`}>{project.title}</h3>
                                                </div>
                                                <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-theme-text-primary shadow-sm border border-black/5 mt-1 relative">
                                                    {hasPhoto ? (
                                                        <img src={creatorPhoto} alt={creatorName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-lg font-bold text-theme-bg-primary">{creatorInitials}</span>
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
                                        <div className="bg-theme-text-primary px-5 py-4 pt-5 pb-5 flex justify-between items-center rounded-b-[24px]">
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
            </div>

            {/* Create Project Modal */}
            <CreateProjectModal
                isOpen={createModalOpen}
                initialName={initialProjectName}
                onClose={() => {
                    setCreateModalOpen(false);
                    setInitialProjectName("");
                }}
                availableTeams={teams}
                onSuccess={handleCreateSuccess}
            />
        </div>
    );
};

export default Projects;