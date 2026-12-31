import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import CustomSelect from '@/components/ui/CustomSelect';
import { Github, Eye, X } from 'lucide-react';
import { WritingBenchField, WritingBenchContent } from '../../../components/WritingBench';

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

const CreateProjectModal = ({ isOpen, onClose, teamId, availableTeams = [], onSuccess, initialName = '' }) => {
    const currentUser = useSelector(store => store.user?.user?.DATA || store.user?.user || store.user);
    const [title, setTitle] = useState(initialName);
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('planning');
    const [priority, setPriority] = useState('medium');
    const [selectedTeamId, setSelectedTeamId] = useState(teamId || (availableTeams.length > 0 ? availableTeams[0]._id : 'personal'));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // GitHub connection step states
    const [createdProject, setCreatedProject] = useState(null);
    const [githubUrl, setGithubUrl] = useState('');
    const [githubLoading, setGithubLoading] = useState(false);
    const [githubError, setGithubError] = useState(null);
    const [githubSuccess, setGithubSuccess] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setTitle(initialName);
        }
    }, [isOpen, initialName]);

    useEffect(() => {
        if (teamId) {
            setSelectedTeamId(teamId);
        } else if (!selectedTeamId) {
            setSelectedTeamId(availableTeams.length > 0 ? availableTeams[0]._id : 'personal');
        }
    }, [teamId, availableTeams]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const targetTeamId = teamId || selectedTeamId;
        if (!targetTeamId) {
            setError('Please select a team for this project.');
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const isPersonal = targetTeamId === 'personal';
            const endpoint = isPersonal ? `${BASE_URL}/personal-projects` : `${BASE_URL}/teams/${targetTeamId}/projects`;
            const res = await axios.post(endpoint, {
                title, description, status, priority
            }, { withCredentials: true });
            
            // Notify parent list of the newly created project
            onSuccess(res.data.project, isPersonal ? null : targetTeamId);
            
            // Clear normal project input state
            setTitle('');
            setDescription('');
            setStatus('planning');
            setPriority('medium');
            
            // Save project to createdProject to trigger step transition
            setCreatedProject(res.data.project);
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'Failed to create project');
        } finally {
            setLoading(false);
        }
    };

    const handleGitHubConnect = async (e) => {
        if (e) e.preventDefault();
        setGithubLoading(true);
        setGithubError(null);
        setGithubSuccess(false);

        try {
            const targetTeamId = teamId || selectedTeamId;
            const isPersonal = targetTeamId === 'personal';
            const endpoint = isPersonal 
                ? `${BASE_URL}/github/install?projectId=${createdProject._id}` 
                : `${BASE_URL}/teams/${targetTeamId}/projects/github/install?projectId=${createdProject._id}`;
            const res = await axios.get(endpoint, { withCredentials: true });

            if (res.data.url) {
                setGithubSuccess(true);
                window.location.href = res.data.url;
            } else {
                setGithubError('Failed to retrieve GitHub installation link');
            }
        } catch (err) {
            setGithubError(err.response?.data?.message || err.response?.data?.error || 'Failed to connect to GitHub');
        } finally {
            setGithubLoading(false);
        }
    };

    const handleClose = () => {
        setCreatedProject(null);
        setGithubUrl('');
        setGithubError(null);
        setGithubSuccess(false);
        setError(null);
        onClose();
    };

    const currentTeamId = teamId || selectedTeamId;
    const targetTeamObj = availableTeams.find(t => t._id === currentTeamId);
    const targetTeamName = targetTeamObj 
        ? targetTeamObj.name 
        : (currentTeamId === 'personal' ? 'Personal Project' : (teamId ? 'Team Workspace' : 'Workspace'));

    const creatorPhoto = currentUser?.photoUrl?.url;
    const hasPhoto = creatorPhoto && creatorPhoto !== "https://geographyandyou.com/images/user-profile.png";
    const creatorInitials = `${currentUser?.firstName ? currentUser.firstName[0].toUpperCase() : 'U'}${currentUser?.lastName ? currentUser.lastName[0].toUpperCase() : ''}`;
    const creatorName = `${currentUser?.firstName || 'You'} ${currentUser?.lastName || ''}`.trim();
    const theme = getColorTheme(title.trim() || 'default');

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-theme-bg-primary/70 backdrop-blur-sm"
                        onClick={handleClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className={`relative w-full ${createdProject ? 'max-w-md p-6' : 'max-w-5xl max-h-[92vh] overflow-y-auto p-5 sm:p-7 md:p-8 custom-scrollbar'} bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl shadow-2xl`}
                    >
                        <button
                            type="button"
                            onClick={handleClose}
                            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors z-20"
                        >
                            <X size={18} />
                        </button>

                        <div className="absolute top-0 left-0 right-0 h-px bg-white/20" />

                        {createdProject ? (
                            <div className="space-y-4">
                                <div className="flex flex-col items-center justify-center text-center space-y-3 py-2">
                                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-2xl font-bold">
                                        ✓
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-theme-text-primary tracking-tight">Project Created</h2>
                                        <p className="text-xs text-theme-text-muted mt-1">Connect your project with GitHub to enable tracking.</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl p-4 space-y-1.5">
                                        <span className="text-[10px] font-bold text-theme-text-muted uppercase tracking-wider block">Project ID (Temporary)</span>
                                        <div className="flex items-center justify-between gap-2">
                                            <code className="text-sm font-mono text-theme-text-secondary select-all break-all">{createdProject._id}</code>
                                            <button 
                                                onClick={() => navigator.clipboard.writeText(createdProject._id)}
                                                className="text-xs text-theme-text-disabled hover:text-theme-text-primary transition-colors flex-shrink-0"
                                                type="button"
                                            >
                                                Copy
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-2">
                                        <div className="bg-theme-bg-secondary/60 border border-theme-border-primary/10 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-3">
                                            <svg className="w-9 h-9 text-amber-400 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                                            </svg>
                                            <div>
                                                <h5 className="text-sm font-bold text-theme-text-primary">One-click GitHub Connection</h5>
                                                <p className="text-[11px] text-theme-text-muted max-w-xs mt-1 leading-normal">Instantly connect this project to GitHub to unlock issue creation and synchronization.</p>
                                            </div>
                                        </div>

                                        {githubError && (
                                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold px-4 py-2.5 rounded-xl">
                                                {githubError}
                                            </div>
                                        )}

                                        {githubSuccess && (
                                            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold px-4 py-2.5 rounded-xl">
                                                GitHub repository linked successfully!
                                            </div>
                                        )}

                                        <div className="flex gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={handleClose}
                                                disabled={githubLoading}
                                                className="flex-1 bg-theme-bg-secondary hover:bg-theme-bg-tertiary text-theme-text-secondary font-semibold py-3 px-4 rounded-xl transition-colors border border-theme-border-primary/10 text-sm"
                                            >
                                                Skip / Close
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleGitHubConnect}
                                                disabled={githubLoading}
                                                className="flex-1 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-extrabold py-3 px-4 rounded-xl transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)] active:scale-95 flex items-center justify-center gap-2 text-sm"
                                            >
                                                {githubLoading ? 'Connecting...' : 'Connect GitHub'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 items-start">
                                {/* Left Column: Form */}
                                <div className="md:col-span-7 flex flex-col justify-between">
                                    <div className="mb-5">
                                        <h2 className="text-2xl font-bold text-theme-text-primary font-sans tracking-tight">Create a Project</h2>
                                        <p className="text-sm text-theme-text-muted mt-1">Define a new initiative for your team.</p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        {!teamId && (
                                            <div>
                                                <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Target Team *</label>
                                                <CustomSelect
                                                    value={selectedTeamId}
                                                    onChange={(e) => setSelectedTeamId(e.target.value)}
                                                    className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary focus:outline-none focus:border-white/[0.2] transition-all"
                                                    required
                                                >
                                                    <option value="personal">Personal Project (No Team)</option>
                                                    {availableTeams.map((t) => (
                                                        <option key={t._id} value={t._id}>
                                                            {t.name} ({t.myRole ? t.myRole.toUpperCase() : 'MEMBER'})
                                                        </option>
                                                    ))}
                                                </CustomSelect>
                                            </div>
                                        )}

                                        <div>
                                            <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Project Title *</label>
                                            <input
                                                type="text"
                                                required
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                maxLength={100}
                                                placeholder="e.g. Website Redesign"
                                                className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary placeholder-zinc-600 focus:outline-none focus:border-white/[0.2] transition-all"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Description</label>
                                            <WritingBenchField
                                                label="Project Description"
                                                value={description}
                                                onChange={(text) => setDescription(text)}
                                                maxLength={1000}
                                                size="xs"
                                                placeholder="What are the goals of this project?"
                                            />
                                        </div>

                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Status</label>
                                                <CustomSelect
                                                    value={status}
                                                    onChange={(e) => setStatus(e.target.value)}
                                                    className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary focus:outline-none focus:border-white/[0.2] transition-all"
                                                >
                                                    <option value="planning">Planning</option>
                                                    <option value="active">Active</option>
                                                    <option value="on_hold">On Hold</option>
                                                    <option value="completed">Completed</option>
                                                </CustomSelect>
                                            </div>
                                            <div className="flex-1">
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
                                        </div>

                                        {error && (
                                            <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-xl p-3">
                                                {error}
                                            </div>
                                        )}

                                        <div className="flex gap-3 pt-3">
                                            <button
                                                type="button"
                                                onClick={handleClose}
                                                className="flex-1 bg-theme-bg-secondary hover:bg-theme-bg-tertiary text-theme-text-secondary font-semibold py-3 px-4 rounded-xl transition-colors border border-theme-border-primary/10"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={loading || !title.trim()}
                                                className="flex-1 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.15)] active:scale-95"
                                            >
                                                {loading ? 'Creating...' : 'Create Project'}
                                            </button>
                                        </div>
                                    </form>
                                </div>

                                {/* Right Column: Live Project Card Preview */}
                                <div className="md:col-span-5 flex flex-col">
                                    <div className="flex items-center mb-3 px-1">
                                        <span className="text-xs font-bold text-theme-text-muted uppercase tracking-wider flex items-center gap-1.5">
                                            <Eye size={13} className="text-theme-text-primary" />
                                            Live Card Preview
                                        </span>
                                    </div>

                                    <div className="flex flex-col bg-white rounded-[32px] border border-gray-200 p-2 shadow-xl text-left select-none transition-all">
                                        {/* Inner Colored Top Section */}
                                        <div className={`${theme.topBg} p-5 sm:p-6 flex-1 flex flex-col rounded-[24px]`}>
                                            {/* Team Name / Status & Github */}
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="bg-black text-white text-[13px] font-bold px-3.5 py-1.5 rounded-full shadow-sm flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                                    <span className="truncate max-w-[130px]">{targetTeamName}</span>
                                                </div>
                                                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-black shadow-sm shrink-0">
                                                    <Github size={16} />
                                                </div>
                                            </div>

                                            {/* Priority, Title & Avatar */}
                                            <div className="flex justify-between items-start gap-3 mb-6">
                                                <div className="flex-1 min-w-0 pt-0.5">
                                                    <p className={`${theme.text} text-[13px] font-semibold mb-1 uppercase tracking-wide opacity-80`}>
                                                        {priority}
                                                    </p>
                                                    <h3 className={`${theme.text} text-[22px] font-bold leading-[1.25] line-clamp-2 pr-1`}>
                                                        {title.trim() || 'Untitled Project'}
                                                    </h3>
                                                    {description.trim() && (
                                                        <div className="mt-1.5 max-h-[76px] overflow-hidden">
                                                            <WritingBenchContent
                                                                value={description}
                                                                fallbackMode="markdown"
                                                                className="wb-card-preview wb-card-preview-light"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="w-12 h-12 rounded-full shrink-0 flex items-center justify-center overflow-hidden bg-white shadow-sm border border-black/5 mt-0.5 relative">
                                                    {hasPhoto ? (
                                                        <img src={creatorPhoto} alt={creatorName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-sm font-bold text-black">{creatorInitials}</span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Tags */}
                                            <div className="flex flex-wrap gap-2 mt-auto">
                                                <span className={`border ${theme.tagBorder} ${theme.tagText} px-3 py-1 rounded-full text-[11px] font-medium tracking-wide bg-transparent uppercase`}>
                                                    {status.replace('_', ' ')}
                                                </span>
                                                <span className={`border ${theme.tagBorder} ${theme.tagText} px-3 py-1 rounded-full text-[11px] font-medium tracking-wide bg-transparent uppercase`}>
                                                    {priority}
                                                </span>
                                                <span className={`border ${theme.tagBorder} ${theme.tagText} px-3 py-1 rounded-full text-[11px] font-medium tracking-wide bg-transparent truncate max-w-[140px]`}>
                                                    {targetTeamName}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Bottom Section */}
                                        <div className="bg-white px-5 py-3.5 flex justify-between items-center rounded-b-[24px]">
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-[#1a1a1a] font-bold text-[17px] mb-0.5 truncate max-w-[140px]">
                                                    {creatorName}
                                                </span>
                                                <div className="flex flex-wrap items-center gap-1.5 text-gray-500 text-[12px] font-medium">
                                                    <span>Created</span>
                                                    <span>Today</span>
                                                </div>
                                            </div>
                                            
                                            <button 
                                                type="button" 
                                                tabIndex={-1}
                                                className="bg-black text-white font-bold px-6 py-2.5 rounded-full text-[13px] shadow-sm cursor-default opacity-90"
                                            >
                                                Details
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CreateProjectModal;
