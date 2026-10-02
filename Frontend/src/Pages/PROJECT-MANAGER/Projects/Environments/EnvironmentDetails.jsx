import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronDown, Trash2, AlertTriangle, Settings, Plus } from 'lucide-react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import VariablesSection from './VariablesSection';
import AccessManagement from './AccessManagement';

const EnvironmentDetails = ({ environment, environments = [], setSelectedEnvironment, teamId, projectId, myRole, onEnvironmentDeleted, onAddEnvironment }) => {
    const hasWriteAccess = environment.userPermissions?.includes('ENV_WRITE');
    const hasManageAccess = environment.userPermissions?.includes('ENV_MANAGE_ACCESS');
    const hasRevealAccess = environment.userPermissions?.includes('ENV_REVEAL');
    const hasDeleteAccess = environment.userPermissions?.includes('ENV_DELETE');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteConfirmation, setDeleteConfirmation] = useState('');

    const handleDeleteEnvironment = async () => {
        try {
            setIsDeleting(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}`;

            const response = await axios.delete(endpoint, {
                withCredentials: true
            });

            if (response.data.success) {
                setIsDeleteModalOpen(false);
                if (onEnvironmentDeleted) {
                    onEnvironmentDeleted(environment._id);
                }
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete environment');
        } finally {
            setIsDeleting(false);
        }
    };

    const scrollToSettings = () => {
        const el = document.getElementById('environment-settings');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="p-6 md:p-10 space-y-8 mx-auto min-h-screen font-sans text-theme-text-primary bg-transparent">
            {/* Header with Switcher */}
            <div className="flex items-center gap-4 border-b border-theme-border-primary/10 pb-6 relative">
                <h1 className="text-2xl font-semibold tracking-tight text-[#f1f1f1]">Environment</h1>

                {environments.length > 0 && (
                    <div className="relative">
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-theme-border-primary/5 border border-theme-border-primary/10 rounded hover:bg-white/10 transition-colors"
                        >
                            {environment.name}
                            <ChevronDown className="w-4 h-4 text-theme-text-muted" />
                        </button>

                        <AnimatePresence>
                            {isDropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="absolute top-full left-0 mt-2 w-48 bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg shadow-xl overflow-hidden z-50"
                                >
                                    {environments.map(env => (
                                        <button
                                            key={env._id}
                                            onClick={() => {
                                                setSelectedEnvironment(env);
                                                setIsDropdownOpen(false);
                                            }}
                                            className={`w-full text-left px-4 py-2 text-sm hover:bg-theme-border-primary/5 transition-colors ${env._id === environment._id ? 'text-theme-text-primary font-semibold bg-theme-border-primary/5' : 'text-theme-text-muted'}`}
                                        >
                                            {env.name}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                <div className="ml-auto flex items-center gap-2">
                    {(myRole === 'leader' || myRole === 'admin') && onAddEnvironment && (
                        <button
                            onClick={onAddEnvironment}
                            title="Add Environment"
                            className="p-2 text-theme-text-primary/70 hover:text-theme-text-primary bg-theme-bg-primary rounded-xl transition-colors flex items-center justify-center  border border-theme-border-primary/10"
                        >
                            <span className="text-sm font-medium px-2 flex gap-2 items-center"><Plus /> New Environment</span>
                        </button>
                    )}
                    {(myRole === 'leader' || myRole === 'admin' || hasDeleteAccess) && (
                        <button
                            onClick={() => {
                                setDeleteConfirmation('');
                                setIsDeleteModalOpen(true);
                            }}
                            title="Delete Environment"
                            className="p-2 text-theme-text-primary/70 hover:text-red-500 bg-theme-bg-primary rounded-xl transition-colors flex items-center justify-center hover:bg-theme-bg-primary"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            <div className="space-y-8 pb-20">
                <VariablesSection
                    environment={environment}
                    teamId={teamId}
                    projectId={projectId}
                    hasWriteAccess={hasWriteAccess}
                    hasRevealAccess={hasRevealAccess}
                    hasDeleteAccess={hasDeleteAccess}
                />




            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {isDeleteModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-theme-bg-primary/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-theme-bg-primary border border-red-500/20 rounded-2xl p-6 w-full max-w-md shadow-2xl relative"
                        >
                            <div className="flex items-center gap-3 text-red-500 mb-4">
                                <AlertTriangle className="w-6 h-6" />
                                <h2 className="text-xl font-bold">Delete Environment</h2>
                            </div>
                            <p className="text-theme-text-secondary mb-4">
                                This action cannot be undone. This will permanently delete the <span className="font-semibold text-theme-text-primary">{environment.name}</span> environment and all associated variables and secrets.
                            </p>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-theme-text-muted mb-2">
                                    Please type <span className="font-bold text-red-400">{environment.name}</span> to confirm.
                                </label>
                                <input
                                    type="text"
                                    value={deleteConfirmation}
                                    onChange={(e) => setDeleteConfirmation(e.target.value)}
                                    className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg px-4 py-2.5 text-theme-text-primary focus:outline-none focus:border-red-500 transition-colors"
                                    placeholder={environment.name}
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsDeleteModalOpen(false)}
                                    className="flex-1 px-4 py-2.5 rounded-lg font-medium border border-theme-border-primary/10 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5 transition-colors"
                                    disabled={isDeleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteEnvironment}
                                    disabled={isDeleting || deleteConfirmation !== environment.name}
                                    className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-theme-text-primary rounded-lg font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isDeleting ? (
                                        <div className="w-5 h-5 border-2 border-theme-border-primary/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Trash2 className="w-4 h-4" />
                                            Delete
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default EnvironmentDetails;
