import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { Users, AlignLeft, MoreHorizontal, FolderGit2, Eye, X } from 'lucide-react';
import { WritingBenchField, WritingBenchContent } from '../../../components/WritingBench';

const CreateTeamModal = ({ isOpen, onClose, onSuccess, initialName = '' }) => {
    const currentUser = useSelector(store => store.user?.user?.DATA || store.user?.user || store.user);
    const [name, setName] = useState(initialName);
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [personalProjects, setPersonalProjects] = useState([]);
    const [selectedProjectIds, setSelectedProjectIds] = useState([]);
    const [fetchingProjects, setFetchingProjects] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setName(initialName);
            fetchPersonalProjects();
        } else {
            setSelectedProjectIds([]);
            setPersonalProjects([]);
        }
    }, [isOpen, initialName]);

    const fetchPersonalProjects = async () => {
        setFetchingProjects(true);
        try {
            const res = await axios.get(`${BASE_URL}/personal-projects`, { withCredentials: true });
            setPersonalProjects(res.data.projects || []);
        } catch (err) {
            console.error("Failed to fetch personal projects", err);
        } finally {
            setFetchingProjects(false);
        }
    };

    const toggleProject = (projectId) => {
        setSelectedProjectIds(prev => 
            prev.includes(projectId) 
                ? prev.filter(id => id !== projectId) 
                : [...prev, projectId]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await axios.post(`${BASE_URL}/teams`, { 
                name, 
                description, 
                projectIds: selectedProjectIds 
            }, { withCredentials: true });
            onSuccess(res.data.team);
            setName('');
            setDescription('');
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'Failed to create team');
        } finally {
            setLoading(false);
        }
    };

    const creatorPhoto = currentUser?.photoUrl?.url;
    const hasPhoto = creatorPhoto && creatorPhoto !== "https://geographyandyou.com/images/user-profile.png";
    const creatorInitial = currentUser?.firstName ? currentUser.firstName.charAt(0).toUpperCase() : 'U';
    const creatorFullName = `${currentUser?.firstName || 'You'} ${currentUser?.lastName || ''}`.trim();

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-theme-bg-primary/70 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-theme-bg-primary rounded-3xl p-5 sm:p-7 md:p-8 shadow-2xl border border-theme-border-primary/10 custom-scrollbar"
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors z-20"
                        >
                            <X size={18} />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 items-start">
                            {/* Left Side: Form */}
                            <div className="md:col-span-7 flex flex-col justify-between">
                                <div className="mb-5">
                                    <h2 className="text-2xl font-bold text-theme-text-primary font-sans tracking-tight">Create a Team</h2>
                                    <p className="text-sm text-theme-text-muted mt-1">Set up a new space to collaborate with your peers.</p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Team Name *</label>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            maxLength={80}
                                            placeholder="e.g. Frontend Guild"
                                            className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-white transition-all shadow-inner"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Description</label>
                                        <WritingBenchField
                                            label="Team Description"
                                            value={description}
                                            onChange={(text) => setDescription(text)}
                                            maxLength={500}
                                            size="xs"
                                            placeholder="What is this team working on?"
                                        />
                                    </div>

                                    {fetchingProjects ? (
                                        <div className="text-xs text-theme-text-disabled animate-pulse">Loading personal projects...</div>
                                    ) : personalProjects.length > 0 ? (
                                        <div className="pt-1">
                                            <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-2">Import Personal Projects</label>
                                            <div className="max-h-36 overflow-y-auto scrollbar-none space-y-2 pr-2 custom-scrollbar">
                                                {personalProjects.map(project => (
                                                    <label key={project._id} className="flex items-center gap-3 p-2.5 rounded-xl bg-theme-bg-secondary border border-theme-border-primary/10 hover:bg-theme-bg-tertiary cursor-pointer transition-colors">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={selectedProjectIds.includes(project._id)}
                                                            onChange={() => toggleProject(project._id)}
                                                            className="w-4 h-4 rounded bg-theme-bg-primary border-theme-border-primary/10 text-theme-text-primary focus:ring-white focus:ring-offset-0 focus:ring-offset-[#0a0a0a]"
                                                        />
                                                        <span className="text-sm font-semibold text-theme-text-primary line-clamp-1">{project.title}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    ) : null}

                                    {error && (
                                        <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-xl p-3">
                                            {error}
                                        </div>
                                    )}

                                    <div className="flex gap-3 pt-3">
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="flex-1 bg-theme-bg-secondary hover:bg-theme-bg-tertiary text-theme-text-muted hover:text-theme-text-primary font-bold py-3 px-4 rounded-xl transition-colors border border-theme-border-primary/10 shadow-sm"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading || !name.trim()}
                                            className="flex-1 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-extrabold py-3 px-4 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
                                        >
                                            {loading ? 'Creating...' : 'Create Team'}
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Right Side: Live Team Card Preview */}
                            <div className="md:col-span-5 flex flex-col">
                                <div className="flex items-center mb-3 px-1">
                                    <span className="text-xs font-bold text-theme-text-muted uppercase tracking-wider flex items-center gap-1.5">
                                        <Eye size={13} className="text-theme-text-primary" />
                                        Live Card Preview
                                    </span>
                                </div>

                                <div className="bg-white rounded-[24px] p-5 shadow-xl border border-gray-100 flex flex-col gap-4 text-left select-none transition-all">
                                    {/* Top Section */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex gap-3 min-w-0 items-center">
                                            <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden border border-gray-100 shrink-0 bg-white shadow-sm">
                                                {name.trim() ? (
                                                    <div className="w-full h-full bg-black flex items-center justify-center text-white font-black text-lg">
                                                        {name.trim()[0].toUpperCase()}
                                                    </div>
                                                ) : (
                                                    <Users className="text-black" size={24} />
                                                )}
                                            </div>
                                            <div className="pt-0.5 min-w-0">
                                                <h3 className="font-bold text-[#1f2937] text-lg leading-tight line-clamp-1">
                                                    {name.trim() || 'Untitled Team'}
                                                </h3>
                                                <p className="text-gray-500 text-[13px] font-medium mt-0.5 truncate">
                                                    Owner: {currentUser?.firstName || 'You'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide shrink-0">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                            <span>LEADER</span>
                                        </div>
                                    </div>

                                    {/* Gray info block */}
                                    <div className="bg-[#f5f6fb] rounded-[20px] p-4 flex flex-col gap-3 mt-1">
                                        <div className="flex items-center gap-2 text-gray-700 text-[13px] font-semibold">
                                            <Users size={15} className="text-gray-500" />
                                            <span>1 Team Member</span>
                                        </div>

                                        <div className="flex items-start gap-2 text-gray-600 text-[13px] font-medium min-h-[38px]">
                                            <AlignLeft size={15} className="shrink-0 mt-0.5 text-gray-500" />
                                            <div className="min-w-0 flex-1 max-h-[96px] overflow-hidden">
                                                <WritingBenchContent
                                                    value={description}
                                                    fallbackMode="markdown"
                                                    emptyText="What is this team working on?"
                                                    className="wb-card-preview wb-card-preview-light"
                                                />
                                            </div>
                                        </div>

                                        {/* Member Avatar */}
                                        <div className="flex items-center gap-2 mt-1">
                                            <div className="flex -space-x-2 overflow-hidden ml-1">
                                                <div 
                                                    className="w-8 h-8 rounded-full border-2 border-[#f5f6fb] flex items-center justify-center overflow-hidden shrink-0 bg-white shadow-sm"
                                                    title={creatorFullName}
                                                >
                                                    {hasPhoto ? (
                                                        <img src={creatorPhoto} alt={creatorFullName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-[10px] font-extrabold tracking-tight text-[#c28e46]">
                                                            {creatorInitial}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <span className="text-[11px] text-gray-500 font-medium">
                                                {creatorFullName} (Leader)
                                            </span>
                                        </div>

                                        {/* Selected Projects */}
                                        {selectedProjectIds.length > 0 && (
                                            <div className="pt-2 border-t border-gray-200/60 mt-1 flex flex-col gap-1.5">
                                                <div className="flex items-center justify-between text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                                                    <span className="flex items-center gap-1.5">
                                                        <FolderGit2 size={13} className="text-gray-500" />
                                                        {selectedProjectIds.length} {selectedProjectIds.length === 1 ? 'Project' : 'Projects'} Attached
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                                                    {personalProjects
                                                        .filter(p => selectedProjectIds.includes(p._id))
                                                        .map(p => (
                                                            <span key={p._id} className="text-[11px] bg-white border border-gray-200 text-gray-700 px-2 py-0.5 rounded-md font-medium truncate max-w-[170px]">
                                                                {p.title}
                                                            </span>
                                                        ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer (Buttons) */}
                                    <div className="flex items-center gap-3 mt-1">
                                        <div className="w-11 h-11 flex items-center justify-center rounded-full border border-gray-200 text-gray-600 shrink-0 shadow-sm">
                                            <MoreHorizontal size={18} />
                                        </div>
                                        <button 
                                            type="button" 
                                            tabIndex={-1}
                                            className="flex-1 bg-black text-white font-semibold py-3 rounded-full shadow-sm text-[14px] cursor-default opacity-90"
                                        >
                                            Open Workspace
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CreateTeamModal;
