import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { Lock, Plus, Server, CheckCircle2, AlertCircle } from 'lucide-react';
import EnvironmentDetails from './EnvironmentDetails';
import { motion, AnimatePresence } from 'framer-motion';
import CustomSelect from '@/components/ui/CustomSelect';


const ProjectEnvironmentsPage = ({ teamId, projectId, myRole }) => {
    const [environments, setEnvironments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedEnvironment, setSelectedEnvironment] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newEnvData, setNewEnvData] = useState({ name: '', type: 'development', description: '' });

    const fetchEnvironments = async () => {
        try {
            setLoading(true);
            const endpoint = teamId 
                ? `${BASE_URL}/api/projects/${projectId}/environments`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments`;
            
            const response = await axios.get(endpoint, {
                withCredentials: true
            });
            if (response.data.success) {
                setEnvironments(response.data.environments);
                // If there's no selected environment yet, default to the first one
                if (response.data.environments.length > 0 && !selectedEnvironment) {
                    setSelectedEnvironment(response.data.environments[0]);
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch environments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) {
            fetchEnvironments();
        }
    }, [projectId, teamId]);

    const handleCreateEnvironment = async (e) => {
        e.preventDefault();
        try {
            const endpoint = teamId 
                ? `${BASE_URL}/api/projects/${projectId}/environments`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments`;
                
            const response = await axios.post(endpoint, newEnvData, {
                withCredentials: true
            });
            
            if (response.data.success) {
                const updatedEnvs = [...environments, response.data.environment];
                setEnvironments(updatedEnvs);
                setSelectedEnvironment(response.data.environment); // Auto-select the newly created env
                setIsCreateModalOpen(false);
                setNewEnvData({ name: '', type: 'development', description: '' });
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create environment');
        }
    };

    const handleEnvironmentDeleted = (deletedEnvId) => {
        const updatedEnvs = environments.filter(env => env._id !== deletedEnvId);
        setEnvironments(updatedEnvs);
        if (updatedEnvs.length > 0) {
            setSelectedEnvironment(updatedEnvs[0]);
        } else {
            setSelectedEnvironment(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[500px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#a78bfa]" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl flex items-center gap-4 text-red-400 m-8">
                <AlertCircle className="w-6 h-6 flex-shrink-0" />
                <p className="text-sm font-semibold">{error}</p>
            </div>
        );
    }

    // If environments exist, render the Details page directly (passing environments so we can switch between them)
    if (environments.length > 0 && selectedEnvironment) {
        return (
            <>
                <EnvironmentDetails 
                    environment={selectedEnvironment}
                    environments={environments}
                    setSelectedEnvironment={setSelectedEnvironment}
                    teamId={teamId}
                    projectId={projectId}
                    myRole={myRole}
                    onEnvironmentDeleted={handleEnvironmentDeleted}
                    onAddEnvironment={() => setIsCreateModalOpen(true)}
                />
                <AnimatePresence>
                    {isCreateModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-theme-bg-primary/60 backdrop-blur-sm">
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl p-6 w-full max-w-md shadow-2xl relative"
                            >
                                <h2 className="text-xl font-bold text-theme-text-primary mb-6 text-left">New Environment</h2>
                                <form onSubmit={handleCreateEnvironment} className="space-y-4 text-left">
                                    <div>
                                        <label className="block text-sm font-medium text-theme-text-muted mb-1.5">Environment Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={newEnvData.name}
                                            onChange={e => setNewEnvData({ ...newEnvData, name: e.target.value })}
                                            className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg px-4 py-2.5 text-theme-text-primary focus:outline-none focus:border-[#a78bfa] transition-colors"
                                            placeholder="e.g., Production, Staging"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-theme-text-muted mb-1.5">Type</label>
                                        <CustomSelect
                                            value={newEnvData.type}
                                            onChange={e => setNewEnvData({ ...newEnvData, type: e.target.value })}
                                            className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg px-4 py-2.5 text-theme-text-primary focus:outline-none focus:border-[#a78bfa] transition-colors appearance-none"
                                        >
                                            <option value="development">Development</option>
                                            <option value="staging">Staging</option>
                                            <option value="production">Production</option>
                                            <option value="custom">Custom</option>
                                        </CustomSelect>
                                    </div>
                                    <div className="pt-4 flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setIsCreateModalOpen(false)}
                                            className="flex-1 px-4 py-2.5 rounded-lg font-medium border border-theme-border-primary/10 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 px-4 py-2.5 bg-theme-text-primary text-theme-bg-primary hover:opacity-90 rounded-lg font-bold transition-colors"
                                        >
                                            Create
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </>
        );
    }

    // Zero State: No Environments
    return (
        <div className="flex flex-col flex-1 h-full items-center justify-center py-32 px-4 bg-[#0e0e0e] relative overflow-hidden text-center rounded-3xl">
            <Server className="w-20 h-20 text-zinc-700 mb-6 drop-shadow-xl" />
            <h3 className="text-2xl font-bold text-theme-text-primary mb-3">No Environments Yet</h3>
            <p className="text-theme-text-muted max-w-sm mb-8">
                Create your first environment to securely store API keys, database URLs, and other sensitive credentials.
            </p>
            {(myRole === 'leader' || myRole === 'admin') && (
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-theme-text-primary text-theme-bg-primary hover:opacity-90 rounded-xl font-bold transition-all"
                >
                    <Plus className="w-5 h-5" />
                    Create First Environment
                </button>
            )}

            {/* Create Modal */}
            <AnimatePresence>
                {isCreateModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-theme-bg-primary/60 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl p-6 w-full max-w-md shadow-2xl relative"
                        >
                            <h2 className="text-xl font-bold text-theme-text-primary mb-6 text-left">New Environment</h2>
                            <form onSubmit={handleCreateEnvironment} className="space-y-4 text-left">
                                <div>
                                    <label className="block text-sm font-medium text-theme-text-muted mb-1.5">Environment Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={newEnvData.name}
                                        onChange={e => setNewEnvData({ ...newEnvData, name: e.target.value })}
                                        className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg px-4 py-2.5 text-theme-text-primary focus:outline-none focus:border-[#a78bfa] transition-colors"
                                        placeholder="e.g., Production, Staging"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-theme-text-muted mb-1.5">Type</label>
                                    <CustomSelect
                                        value={newEnvData.type}
                                        onChange={e => setNewEnvData({ ...newEnvData, type: e.target.value })}
                                        className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg px-4 py-2.5 text-theme-text-primary focus:outline-none focus:border-[#a78bfa] transition-colors appearance-none"
                                    >
                                        <option value="development">Development</option>
                                        <option value="staging">Staging</option>
                                        <option value="production">Production</option>
                                        <option value="custom">Custom</option>
                                    </CustomSelect>
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsCreateModalOpen(false)}
                                        className="flex-1 px-4 py-2.5 rounded-lg font-medium border border-theme-border-primary/10 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2.5 bg-theme-text-primary text-theme-bg-primary hover:opacity-90 rounded-lg font-bold transition-colors"
                                    >
                                        Create
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProjectEnvironmentsPage;
