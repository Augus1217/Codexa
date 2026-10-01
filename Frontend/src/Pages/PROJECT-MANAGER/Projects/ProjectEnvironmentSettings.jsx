import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import AccessManagement from './Environments/AccessManagement';
import { Settings } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';


const ProjectEnvironmentSettings = ({ teamId, projectId, myRole }) => {
    const [environments, setEnvironments] = useState([]);
    const [selectedEnvId, setSelectedEnvId] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Only leader and admin should see this entire section according to requirements
    if (myRole !== 'leader' && myRole !== 'admin') {
        return null;
    }

    useEffect(() => {
        const fetchEnvironments = async () => {
            try {
                setLoading(true);
                const endpoint = teamId && teamId !== 'null'
                    ? `${BASE_URL}/api/projects/${projectId}/environments`
                    : `${BASE_URL}/api/personal-projects/${projectId}/environments`;
                
                const response = await axios.get(endpoint, {
                    withCredentials: true
                });
                if (response.data.success) {
                    setEnvironments(response.data.environments);
                    if (response.data.environments.length > 0) {
                        setSelectedEnvId(response.data.environments[0]._id);
                    }
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to fetch environments');
            } finally {
                setLoading(false);
            }
        };

        if (projectId) {
            fetchEnvironments();
        }
    }, [projectId, teamId]);

    if (loading) {
        return <div className="text-theme-text-disabled text-sm p-4">Loading environment settings...</div>;
    }

    if (error) {
        return <div className="text-red-400 text-sm p-4">{error}</div>;
    }

    if (environments.length === 0) {
        return null;
    }

    const selectedEnv = environments.find(e => e._id === selectedEnvId);
    
    // Leader and Admin always have manage access inherently
    const hasManageAccess = myRole === 'leader' || myRole === 'admin' || selectedEnv?.userPermissions?.includes('ENV_MANAGE_ACCESS');

    return (
        <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl p-4 md:p-6 space-y-6 shadow-lg relative mt-6">
            <div className="absolute top-0 left-0 right-0 h-px bg-white/10" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h4 className="text-lg font-bold text-theme-text-primary mb-1 tracking-tight flex items-center gap-2">
                        <Settings className="w-5 h-5 text-theme-text-muted" />
                        Environment Settings
                    </h4>
                    <p className="text-xs text-theme-text-muted">Manage access controls for project environments.</p>
                </div>
                
                <CustomSelect
                    value={selectedEnvId}
                    onChange={(e) => setSelectedEnvId(e.target.value)}
                    className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-2 text-theme-text-primary text-sm focus:outline-none focus:border-white/[0.2] appearance-none"
                >
                    {environments.map(env => (
                        <option key={env._id} value={env._id}>{env.name}</option>
                    ))}
                </CustomSelect>
            </div>

            {selectedEnv && (
                hasManageAccess ? (
                    <AccessManagement 
                        environment={selectedEnv}
                        teamId={teamId}
                        projectId={projectId}
                    />
                ) : (
                    <div className="text-theme-text-disabled text-sm italic">You do not have permission to manage access for this environment.</div>
                )
            )}
        </div>
    );
};

export default ProjectEnvironmentSettings;
