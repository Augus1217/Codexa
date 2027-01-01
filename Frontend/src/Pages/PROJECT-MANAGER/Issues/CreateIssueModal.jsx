import { useState, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import DescriptionGenerator from './DescriptionGenerator';
import ProjectMarkdownEditor from '../../../components/ProjectMarkdown/ProjectMarkdownEditor';
import CustomSelect from '@/components/ui/CustomSelect';


const CreateIssueModal = ({ isOpen, onClose, teamId, projectId, projects = [], onSuccess }) => {
    const [type, setType] = useState('issue');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [deadline, setDeadline] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [localProjectId, setLocalProjectId] = useState(projectId || '');

    // State for project details and GitHub link verification
    const [project, setProject] = useState(null);
    const [checkingGitHub, setCheckingGitHub] = useState(false);
    const titleInputId = useId();

    const loggedUser = useSelector(store => store.user?.user?.DATA);

    useEffect(() => {
        if (projectId) {
            setLocalProjectId(projectId);
        } else if (projects.length > 0) {
            setLocalProjectId(projects[0]._id);
        }
    }, [projectId, projects, isOpen]);

    const targetProjectId = projectId || localProjectId;

    useEffect(() => {
        if (!isOpen || !targetProjectId) {
            setProject(null);
            return;
        }

        const fetchProjectDetails = async () => {
            setCheckingGitHub(true);
            try {
                const res = await axios.get(`${BASE_URL}/teams/${teamId}/projects/${targetProjectId}`, { withCredentials: true });
                setProject(res.data.project);
            } catch (err) {
                console.error("Failed to fetch project details:", err);
            } finally {
                setCheckingGitHub(false);
            }
        };

        fetchProjectDetails();
    }, [isOpen, targetProjectId, teamId]);

    const hasGitHubLink = project && !!project.githubRepo;
    const isBlocked = project && !hasGitHubLink;
    const isCreator = project && loggedUser && (
        (typeof project.createdBy === 'object' ? project.createdBy?._id : project.createdBy) === loggedUser._id
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isBlocked) {
            setError('Cannot create issue: project is not linked with GitHub.');
            return;
        }
        setLoading(true);
        setError(null);
        
        if (!targetProjectId) {
            setError('Please select a project');
            setLoading(false);
            return;
        }

        try {
            const res = await axios.post(`${BASE_URL}/teams/${teamId}/projects/${targetProjectId}/issues`, {
                type, title, description, priority, deadline: deadline || undefined
            }, { withCredentials: true });
            onSuccess(res.data.issue);
            setTitle('');
            setDescription('');
            setType('issue');
            setPriority('medium');
            setDeadline('');
            setProject(null);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'Failed to create issue');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-5xl bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl p-5 md:p-7 shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-none"
                    >
                        <h2 className="text-2xl font-bold text-theme-text-primary mb-1 font-sans tracking-tight">Create Issue</h2>
                        <p className="text-sm text-theme-text-muted mb-6">Log a bug, propose a feature, or track a task.</p>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                                {/* Left Column — Type, Title, Priority, Deadline */}
                                <div className="lg:col-span-5 flex flex-col gap-4">
                                    {/* Segmented Control for Type */}
                                    <div>
                                        <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Type *</label>
                                        <div className="flex bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl p-1 gap-1">
                                            {['issue', 'feature', 'problem'].map(t => (
                                                <button
                                                    key={t}
                                                    type="button"
                                                    onClick={() => setType(t)}
                                                    className={`flex-1 py-2 text-sm rounded-lg transition-all capitalize font-semibold ${type === t
                                                            ? 'bg-white/[0.12] text-theme-text-primary shadow-sm'
                                                            : 'text-theme-text-disabled hover:text-theme-text-secondary hover:bg-theme-bg-tertiary'
                                                        }`}
                                                >
                                                    {t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {!projectId && projects.length > 0 && (
                                        <div>
                                            <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5 font-semibold">Select Project *</label>
                                            <CustomSelect
                                                value={localProjectId}
                                                onChange={(e) => setLocalProjectId(e.target.value)}
                                                className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary focus:outline-none focus:border-white/[0.2] transition-all font-semibold"
                                            >
                                                {projects.map(p => (
                                                    <option key={p._id} value={p._id}>{p.title}</option>
                                                ))}
                                            </CustomSelect>
                                        </div>
                                    )}

                                    {checkingGitHub && (
                                        <div className="text-xs text-theme-text-disabled animate-pulse flex items-center gap-1.5 py-1">
                                            <svg className="animate-spin h-3.5 w-3.5 text-theme-text-disabled" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Verifying GitHub link...</span>
                                        </div>
                                    )}

                                    {isBlocked && !checkingGitHub && (
                                        <div className="text-[#3291FF] text-xs bg-[#0070F3]/10 border border-[#0070F3]/20 rounded-xl p-3.5 space-y-1">
                                            <div className="font-bold flex items-center gap-1">
                                                <span>⚠️ GitHub Link Required</span>
                                            </div>
                                            <p className="text-theme-text-muted leading-normal font-medium">
                                                {isCreator 
                                                    ? "This project is not linked to GitHub. You must connect the project to a GitHub repository before you can create issues, features, or problems."
                                                    : "This project is not linked to GitHub. Only the project creator has rights to link the project to a GitHub repository."
                                                }
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <label htmlFor={titleInputId} className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Title *</label>
                                        <input
                                            id={titleInputId}
                                            type="text"
                                            required
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            maxLength={200}
                                            placeholder="Brief summary..."
                                            className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary placeholder-zinc-600 focus:outline-none focus:border-white/[0.2] transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Priority</label>
                                        <CustomSelect
                                            value={priority}
                                            onChange={(e) => setPriority(e.target.value)}
                                            className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary focus:outline-none focus:border-white/[0.2] transition-all"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                            <option value="urgent">Urgent</option>
                                        </CustomSelect>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Deadline</label>
                                        <input
                                            type="date"
                                            value={deadline}
                                            onChange={(e) => setDeadline(e.target.value)}
                                            className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary focus:outline-none focus:border-white/[0.2] transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Right Column — Description */}
                                <div className="lg:col-span-7 flex flex-col gap-2 min-h-[280px] lg:min-h-[360px]">
                                    <DescriptionGenerator
                                        headerLeft={
                                            <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider">
                                                Description
                                            </label>
                                        }
                                        title={title}
                                        currentDescription={description}
                                        projectContext={
                                            project
                                                ? {
                                                      name: project.title || '',
                                                      description: project.description || '',
                                                      type,
                                                  }
                                                : { type }
                                        }
                                        onGenerated={(newDesc) => setDescription(newDesc)}
                                    />
                                    <div className="flex-1 flex flex-col">
                                        <ProjectMarkdownEditor
                                            value={description}
                                            onChange={setDescription}
                                            placeholder="Provide more details or generate one automatically..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg p-3">
                                    {error}
                                </div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 bg-theme-bg-secondary hover:bg-theme-bg-tertiary border border-theme-border-primary/10 text-theme-text-secondary font-semibold py-3 px-4 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !title.trim() || isBlocked || checkingGitHub}
                                    className="flex-1 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,255,255,0.15)] active:scale-95"
                                >
                                    {loading ? 'Creating...' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CreateIssueModal;
