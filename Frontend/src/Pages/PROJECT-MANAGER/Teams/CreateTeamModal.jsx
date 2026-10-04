import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';

const CreateTeamModal = ({ isOpen, onClose, onSuccess, initialName = '' }) => {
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
                        className="relative w-full max-w-md bg-theme-bg-primary rounded-2xl p-7 shadow-2xl overflow-hidden"
                    >
                        <h2 className="text-2xl font-bold text-theme-text-primary mb-2 font-sans tracking-tight">Create a Team</h2>
                        <p className="text-sm text-theme-text-muted mb-6">Set up a new space to collaborate with your peers.</p>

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
                                    className="w-full bg-theme-bg-primary rounded-xl px-4 py-3 text-theme-text-primary placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-white transition-all shadow-inner"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    maxLength={500}
                                    placeholder="What is this team working on?"
                                    rows={3}
                                    className="w-full bg-theme-bg-primary rounded-xl px-4 py-3 text-theme-text-primary placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-white transition-all resize-none shadow-inner"
                                />
                            </div>

                            {error && (
                                <div className="text-red-400 text-sm bg-red-400/10 rounded-lg p-3">
                                    {error}
                                </div>
                            )}

                            {fetchingProjects ? (
                                <div className="text-xs text-theme-text-disabled animate-pulse">Loading personal projects...</div>
                            ) : personalProjects.length > 0 ? (
                                <div className="pt-2">
                                    <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-2">Import Personal Projects</label>
                                    <div className="max-h-32 overflow-y-auto scrollbar-none space-y-2 pr-2 custom-scrollbar">
                                        {personalProjects.map(project => (
                                            <label key={project._id} className="flex items-center gap-3 p-2 rounded-xl bg-theme-bg-tertiary border border-theme-border-primary/10 hover:bg-theme-bg-tertiary cursor-pointer transition-colors">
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

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 bg-theme-bg-primary hover:bg-theme-bg-secondary text-theme-text-muted hover:text-theme-text-primary font-bold py-3 px-4 rounded-xl transition-colors shadow-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !name.trim()}
                                    className="flex-1 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-extrabold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                                >
                                    {loading ? 'Creating...' : 'Create Team'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CreateTeamModal;
