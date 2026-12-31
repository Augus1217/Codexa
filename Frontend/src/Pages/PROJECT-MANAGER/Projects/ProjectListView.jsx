import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { setTeamProjects, addProjectToTeam, updateProjectInTeam } from '../../../utils/projectSlice';
import CreateProjectModal from './CreateProjectModal';
import { Github, Plus, SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import { WritingBenchContent } from '../../../components/WritingBench';

const STATUS_OPTIONS = [
    { value: '', label: 'All Statuses' },
    { value: 'planning', label: 'Planning' },
    { value: 'active', label: 'Active' },
    { value: 'on_hold', label: 'On Hold' },
    { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS = [
    { value: '', label: 'All Priorities' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
];


const pastelCards = [
    { topBg: 'bg-[#211e1d]', text: 'text-zinc-100', tagBg: 'bg-white/[0.06]', tagText: 'text-zinc-300' }, // Subtle Warm Charcoal
    { topBg: 'bg-[#1a221f]', text: 'text-zinc-100', tagBg: 'bg-emerald-400/10', tagText: 'text-emerald-200/90' }, // Subtle Sage Charcoal
    { topBg: 'bg-[#1c1d22]', text: 'text-zinc-100', tagBg: 'bg-white/[0.08]', tagText: 'text-zinc-200' }, // Subtle Charcoal
    { topBg: 'bg-[#1a2026]', text: 'text-zinc-100', tagBg: 'bg-sky-400/10', tagText: 'text-sky-200/90' }, // Subtle Slate Blue
    { topBg: 'bg-[#231c20]', text: 'text-zinc-100', tagBg: 'bg-rose-400/10', tagText: 'text-rose-200/90' }, // Subtle Rose Charcoal
    { topBg: 'bg-[#1d1f25]', text: 'text-zinc-100', tagBg: 'bg-white/[0.06]', tagText: 'text-zinc-300' }  // Neutral Graphite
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
    const [filterOpen, setFilterOpen] = useState(false);
    const filterRef = useRef(null);
    const createButtonRef = useRef(null);

    const activeFilterCount = (statusFilter ? 1 : 0) + (priorityFilter ? 1 : 0);
    const statusLabel = STATUS_OPTIONS.find(o => o.value === statusFilter)?.label;
    const priorityLabel = PRIORITY_OPTIONS.find(o => o.value === priorityFilter)?.label;
    const filterSummary = statusFilter && priorityFilter
        ? `${statusLabel} · ${priorityLabel}`
        : statusFilter
            ? statusLabel
            : priorityFilter
                ? priorityLabel
                : 'Filters';

    // Close combined filter dropdown on outside click or Escape
    useEffect(() => {
        if (!filterOpen) return;
        const handleOutside = (e) => {
            if (filterRef.current && !filterRef.current.contains(e.target)) {
                setFilterOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                setFilterOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [filterOpen]);

    // Trigger the + Project button on N+P (simultaneous chord or quick N → P sequence)
    useEffect(() => {
        if (createModalOpen) return;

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
            if (key !== 'n' && key !== 'p') return;

            const now = Date.now();
            pressedKeys.add(key);

            if (key === 'n') {
                if (pressedKeys.has('p')) {
                    e.preventDefault();
                    clearKeys();
                    createButtonRef.current?.click();
                } else {
                    nPressedAt = now;
                }
                return;
            }

            if (key === 'p' && (pressedKeys.has('n') || now - nPressedAt <= SEQUENCE_WINDOW_MS)) {
                e.preventDefault();
                clearKeys();
                createButtonRef.current?.click();
            }
        };

        const handleKeyUp = (e) => {
            const key = e.key?.toLowerCase();
            if (key === 'n' || key === 'p') {
                pressedKeys.delete(key);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('blur', clearKeys);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('blur', clearKeys);
        };
    }, [createModalOpen]);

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
            <div className="flex flex-row justify-between items-center gap-3">
                {/* Combined Status & Priority Filter Dropdown */}
                <div className="relative" ref={filterRef}>
                    <button
                        type="button"
                        onClick={() => setFilterOpen(prev => !prev)}
                        aria-haspopup="menu"
                        aria-expanded={filterOpen}
                        className="h-11 px-4 rounded-2xl bg-[#15161a] hover:bg-[#1c1e24] text-sm font-semibold text-zinc-200 hover:text-white inline-flex items-center justify-between gap-2.5 transition-colors cursor-pointer max-w-[240px] sm:max-w-[280px]"
                    >
                        <span className="inline-flex items-center gap-2 min-w-0">
                            <SlidersHorizontal size={15} className="shrink-0 text-zinc-400" />
                            <span className="truncate">{filterSummary}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                            {activeFilterCount > 0 && (
                                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-white text-black text-[10px] font-bold inline-flex items-center justify-center leading-none">
                                    {activeFilterCount}
                                </span>
                            )}
                            <ChevronDown
                                size={15}
                                className={`text-zinc-400 transition-transform duration-200 ${filterOpen ? 'rotate-180' : ''}`}
                            />
                        </span>
                    </button>

                    <AnimatePresence>
                        {filterOpen && (
                            <motion.div
                                role="menu"
                                aria-label="Project filters"
                                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                className="absolute left-0 top-full mt-2 z-50 w-[min(460px,calc(100vw-2rem))] sm:max-w-[calc(100vw-7.5rem)] rounded-2xl bg-[#15161a] shadow-[0_20px_56px_rgba(0,0,0,0.78)] p-2.5 overflow-hidden"
                            >
                                <div className="flex items-center justify-between px-2 py-1.5 mb-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                                        Filter Projects
                                    </span>
                                    {activeFilterCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStatusFilter('');
                                                setPriorityFilter('');
                                            }}
                                            className="text-[11px] font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
                                        >
                                            Clear all
                                        </button>
                                    )}
                                </div>

                                <div className="max-h-[70vh] overflow-y-auto scrollbar-none custom-scrollbar grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {/* Status Section */}
                                    <div className="min-w-0 rounded-xl bg-white/[0.025] p-1.5">
                                        <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                                            Status
                                        </div>
                                        <div className="space-y-0.5 max-h-[260px] overflow-y-auto scrollbar-none custom-scrollbar">
                                            {STATUS_OPTIONS.map((option) => {
                                                const selected = statusFilter === option.value;
                                                return (
                                                    <button
                                                        key={`status-${option.value || 'all'}`}
                                                        type="button"
                                                        role="menuitemradio"
                                                        aria-checked={selected}
                                                        onClick={() => setStatusFilter(option.value)}
                                                        className={`w-full text-left px-3 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                                            selected
                                                                ? 'bg-white/[0.1] text-white font-semibold'
                                                                : 'text-zinc-300 hover:text-white hover:bg-white/[0.05] font-medium'
                                                        }`}
                                                    >
                                                        <span className="truncate">{option.label}</span>
                                                        {selected && <Check size={14} className="shrink-0 text-white" />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Priority Section */}
                                    <div className="min-w-0 rounded-xl bg-white/[0.025] p-1.5">
                                        <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                                            Priority
                                        </div>
                                        <div className="space-y-0.5 max-h-[260px] overflow-y-auto scrollbar-none custom-scrollbar">
                                            {PRIORITY_OPTIONS.map((option) => {
                                                const selected = priorityFilter === option.value;
                                                return (
                                                    <button
                                                        key={`priority-${option.value || 'all'}`}
                                                        type="button"
                                                        role="menuitemradio"
                                                        aria-checked={selected}
                                                        onClick={() => setPriorityFilter(option.value)}
                                                        className={`w-full text-left px-3 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                                            selected
                                                                ? 'bg-white/[0.1] text-white font-semibold'
                                                                : 'text-zinc-300 hover:text-white hover:bg-white/[0.05] font-medium'
                                                        }`}
                                                    >
                                                        <span className="truncate">{option.label}</span>
                                                        {selected && <Check size={14} className="shrink-0 text-white" />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Solid White + Project Action Button with N + P Keycap Hint */}
                <button
                    ref={createButtonRef}
                    type="button"
                    onClick={() => setCreateModalOpen(true)}
                    className="h-11 px-4 shrink-0 rounded-2xl bg-white hover:bg-zinc-200 active:scale-95 text-black inline-flex items-center justify-center gap-2 sm:gap-2.5 transition-all duration-200 cursor-pointer shadow-[0_6px_20px_rgba(255,255,255,0.12)] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                    title="New Project (N + P)"
                    aria-label="New Project (N + P)"
                    aria-keyshortcuts="n p"
                >
                    <Plus size={18} className="text-black shrink-0" strokeWidth={2.5} />
                    <span className="text-[14px] font-bold tracking-tight text-black leading-none">
                        Project
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 select-none pl-0.5" aria-hidden="true">
                        <kbd className="min-w-[20px] h-5 px-1.5 rounded-md bg-black/[0.08] text-black/80 font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none">
                            N
                        </kbd>
                        <span className="text-[10px] font-semibold text-black/45 leading-none">+</span>
                        <kbd className="min-w-[20px] h-5 px-1.5 rounded-md bg-black/[0.08] text-black/80 font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none">
                            P
                        </kbd>
                    </span>
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-40 bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl animate-pulse"></div>)}
                </div>
            ) : projects.length === 0 ? (
                <div className="text-center py-12 bg-[#15161a] rounded-2xl space-y-3">
                    <p className="text-zinc-400 font-medium">
                        {activeFilterCount > 0 ? 'No projects match the selected filters.' : 'No projects found. Create one to get started.'}
                    </p>
                    {activeFilterCount > 0 && (
                        <button
                            type="button"
                            onClick={() => {
                                setStatusFilter('');
                                setPriorityFilter('');
                            }}
                            className="text-sm font-semibold text-white hover:underline cursor-pointer"
                        >
                            Clear filters
                        </button>
                    )}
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
                                className="flex flex-col bg-[#15161a] hover:bg-[#1b1c21] rounded-[32px] cursor-pointer transition-all duration-300 ease-out hover:-translate-y-1 shadow-[0_4px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.65)] p-2 group"
                            >
                                {/* Inner Colored Top Section */}
                                <div className={`${theme.topBg} p-6 flex-1 flex flex-col rounded-[24px]`}>
                                    {/* Status & Github */}
                                    <div className="flex justify-between items-start mb-8">
                                        <div className="bg-[#121317]/80 backdrop-blur-sm text-zinc-100 text-[14px] font-bold px-4 py-2 rounded-full flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-zinc-200" />
                                            {project.status ? project.status.replace('_', ' ') : 'PLANNING'}
                                        </div>
                                        {project.githubRepo ? (
                                            <a 
                                                href={project.githubRepo.startsWith('http') ? project.githubRepo : `https://github.com/${project.githubRepo}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="w-10 h-10 rounded-full bg-[#121317]/80 backdrop-blur-sm flex items-center justify-center text-zinc-200 hover:bg-[#272930] hover:text-white transition-colors shrink-0"
                                                title="View on GitHub"
                                            >
                                                <Github size={18} />
                                            </a>
                                        ) : (
                                            <button className="w-10 h-10 rounded-full bg-[#121317]/80 backdrop-blur-sm flex items-center justify-center text-zinc-200 hover:bg-[#272930] hover:text-white transition-colors shrink-0">
                                                <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                                            </button>
                                        )}
                                    </div>

                                    {/* Role, Title & Logo */}
                                    <div className="flex justify-between items-start gap-4 mb-8">
                                        <div className="flex-1 min-w-0 pt-1">
                                            <p className="text-zinc-400 text-[15px] font-semibold mb-2 uppercase tracking-wide">{project.priority || 'MEDIUM'}</p>
                                            <h3 className={`${theme.text} text-[26px] font-bold leading-[1.2] line-clamp-3 pr-2`}>{project.title}</h3>
                                            {project.description?.trim() && (
                                                <div className="mt-2 max-h-[72px] overflow-hidden">
                                                    <WritingBenchContent
                                                        value={project.description}
                                                        fallbackMode="markdown"
                                                        className="wb-card-preview"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-[#262830] shadow-sm mt-1 relative">
                                            {hasPhoto ? (
                                                <img src={creatorPhoto} alt={creatorName} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-lg font-bold text-zinc-100">{creatorInitials}</span>
                                            )}
                                            <div className="absolute inset-0 bg-black/10"></div>
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2 mt-auto">
                                        <span className={`${theme.tagBg} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium tracking-wide uppercase`}>
                                            {project.status ? project.status.replace('_', ' ') : 'PLANNING'}
                                        </span>
                                        <span className={`${theme.tagBg} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium tracking-wide uppercase`}>
                                            {project.priority || 'MEDIUM'}
                                        </span>
                                        {(project.links && project.links.length > 0) && (
                                            <span className={`${theme.tagBg} ${theme.tagText} px-4 py-1.5 rounded-full text-[13px] font-medium flex items-center gap-1`}>
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                                {project.links.length} Links
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Bottom Section */}
                                <div className="bg-transparent px-5 py-4 pt-5 pb-5 flex justify-between items-center rounded-b-[24px]">
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-zinc-100 font-bold text-[20px] mb-1 truncate max-w-[150px]">
                                            {creatorName}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1.5 text-zinc-400 text-[14px] font-medium">
                                            <span>Created</span>
                                            <span>{project.createdAt ? new Date(project.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently'}</span>
                                        </div>
                                    </div>
                                    
                                    <button className="bg-white hover:bg-zinc-200 text-black font-bold px-7 py-3 rounded-full text-[15px] transition-colors shrink-0">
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
