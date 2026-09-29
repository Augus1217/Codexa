import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronDown } from 'lucide-react';
import VariablesSection from './VariablesSection';
import FilesSection from './FilesSection';
import GroupsSection from './GroupsSection';
import AccessManagement from './AccessManagement';

const EnvironmentDetails = ({ environment, environments = [], setSelectedEnvironment, teamId, projectId, myRole }) => {
    const hasWriteAccess = environment.userPermissions?.includes('ENV_WRITE');
    const hasManageAccess = environment.userPermissions?.includes('ENV_MANAGE_ACCESS');
    const hasRevealAccess = environment.userPermissions?.includes('ENV_REVEAL');
    const hasDeleteAccess = environment.userPermissions?.includes('ENV_DELETE');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        <div className="p-6 md:p-10 space-y-8 max-w-5xl mx-auto min-h-screen font-sans text-white bg-[#0e0e0e]">
            {/* Header with Switcher */}
            <div className="flex items-center gap-4 border-b border-white/[0.05] pb-6 relative">
                <h1 className="text-2xl font-semibold tracking-tight text-[#f1f1f1]">Environment</h1>
                
                {environments.length > 0 && (
                    <div className="relative">
                        <button 
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-white/5 border border-white/10 rounded hover:bg-white/10 transition-colors"
                        >
                            {environment.name}
                            <ChevronDown className="w-4 h-4 text-zinc-400" />
                        </button>

                        <AnimatePresence>
                            {isDropdownOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="absolute top-full left-0 mt-2 w-48 bg-[#111111] border border-white/10 rounded-lg shadow-xl overflow-hidden z-50"
                                >
                                    {environments.map(env => (
                                        <button
                                            key={env._id}
                                            onClick={() => {
                                                setSelectedEnvironment(env);
                                                setIsDropdownOpen(false);
                                            }}
                                            className={`w-full text-left px-4 py-2 text-sm hover:bg-white/5 transition-colors ${env._id === environment._id ? 'text-white font-semibold bg-white/5' : 'text-zinc-400'}`}
                                        >
                                            {env.name}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}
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
                
                <FilesSection 
                    environment={environment}
                    teamId={teamId}
                    projectId={projectId}
                    hasWriteAccess={hasWriteAccess}
                    hasRevealAccess={hasRevealAccess}
                    hasDeleteAccess={hasDeleteAccess}
                />
                
                <GroupsSection 
                    environment={environment}
                    teamId={teamId}
                    projectId={projectId}
                    hasWriteAccess={hasWriteAccess}
                />
            </div>
            
            {hasManageAccess && (
                <div className="border-t border-white/[0.05] pt-10">
                    <h2 className="text-xl font-semibold mb-6 text-[#f1f1f1]">Access Management</h2>
                    <AccessManagement 
                        environment={environment}
                        teamId={teamId}
                        projectId={projectId}
                    />
                </div>
            )}
        </div>
    );
};

export default EnvironmentDetails;
