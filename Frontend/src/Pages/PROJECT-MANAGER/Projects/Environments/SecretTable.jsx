import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { Plus, Search, ShieldAlert, KeyRound } from 'lucide-react';
import SecretRow from './SecretRow';
import AddSecretModal from './AddSecretModal';

const SecretTable = ({ environment, teamId, projectId, hasWriteAccess, userPermissions }) => {
    const [secrets, setSecrets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [error, setError] = useState(null);

    const hasRevealAccess = userPermissions.includes('ENV_REVEAL');
    const hasDeleteAccess = userPermissions.includes('ENV_DELETE');

    const fetchSecrets = async () => {
        try {
            setLoading(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets`;
                
            const response = await axios.get(endpoint, { withCredentials: true });
            if (response.data.success) {
                setSecrets(response.data.secrets);
            }
        } catch (err) {
            setError('Failed to load secrets. Ensure you have the required permissions.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSecrets();
    }, [environment._id]);

    const filteredSecrets = secrets.filter(s => 
        s.key.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="relative w-full sm:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-disabled" />
                    <input 
                        type="text" 
                        placeholder="Search variables by name..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-theme-border-primary/5 border border-theme-border-primary/10 rounded-xl pl-11 pr-4 py-3 text-sm text-theme-text-primary placeholder:text-theme-text-disabled focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                    />
                </div>
                
                {hasWriteAccess && (
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-theme-text-primary rounded-xl text-sm font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4" /> Add Variable
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-medium">{error}</p>
                </div>
            )}

            <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-theme-border-primary/10 bg-theme-bg-tertiary">
                            <th className="px-6 py-4 text-xs font-extrabold text-theme-text-muted uppercase tracking-wider w-1/3">Key</th>
                            <th className="px-6 py-4 text-xs font-extrabold text-theme-text-muted uppercase tracking-wider w-1/3">Value</th>
                            <th className="px-6 py-4 text-xs font-extrabold text-theme-text-muted uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                        {loading ? (
                            [1, 2, 3].map(i => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-6 py-6"><div className="h-5 bg-theme-border-primary/5 rounded w-48" /></td>
                                    <td className="px-6 py-6"><div className="h-5 bg-theme-border-primary/5 rounded w-32" /></td>
                                    <td className="px-6 py-6"><div className="h-5 bg-theme-border-primary/5 rounded w-24 ml-auto" /></td>
                                </tr>
                            ))
                        ) : filteredSecrets.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="px-6 py-16 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <KeyRound className="w-12 h-12 text-zinc-700 mb-4" />
                                        <h3 className="text-lg font-bold text-theme-text-primary mb-2">No variables found</h3>
                                        <p className="text-sm text-theme-text-disabled max-w-sm mx-auto">
                                            {searchQuery 
                                                ? `No variables match "${searchQuery}"`
                                                : "This environment has no variables yet. Add one to get started."}
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredSecrets.map(secret => (
                                <SecretRow 
                                    key={secret._id} 
                                    secret={secret}
                                    environmentId={environment._id}
                                    teamId={teamId}
                                    projectId={projectId}
                                    hasRevealAccess={hasRevealAccess}
                                    hasWriteAccess={hasWriteAccess}
                                    hasDeleteAccess={hasDeleteAccess}
                                    onSecretDeleted={fetchSecrets}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {isAddModalOpen && (
                <AddSecretModal 
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    environmentId={environment._id}
                    teamId={teamId}
                    projectId={projectId}
                    onSuccess={() => {
                        setIsAddModalOpen(false);
                        fetchSecrets();
                    }}
                />
            )}
        </div>
    );
};

export default SecretTable;
