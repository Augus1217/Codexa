import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { Shield, Plus, X, User as UserIcon } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';


const AccessManagement = ({ environment, teamId, projectId }) => {
    const [accessList, setAccessList] = useState([]);
    const [availableMembers, setAvailableMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isGranting, setIsGranting] = useState(false);
    
    // Default permissions for new grants
    const [newGrantUserId, setNewGrantUserId] = useState('');
    const [newGrantPermissions, setNewGrantPermissions] = useState(['ENV_READ']);

    const ALL_PERMISSIONS = [
        { id: 'ENV_READ', label: 'Read Metadata' },
        { id: 'ENV_REVEAL', label: 'Reveal Secrets' },
        { id: 'ENV_WRITE', label: 'Write Secrets' },
        { id: 'ENV_DELETE', label: 'Delete Secrets' },
        { id: 'ENV_EXPORT', label: 'Export .env' },
        { id: 'ENV_MANAGE_ACCESS', label: 'Manage Access' },
    ];

    const fetchData = async () => {
        try {
            setLoading(true);
            const endpointBase = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/access`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/access`;

            const [accessRes, membersRes] = await Promise.all([
                axios.get(endpointBase, { withCredentials: true }),
                axios.get(`${endpointBase}/members/available`, { withCredentials: true })
            ]);

            if (accessRes.data.success) setAccessList(accessRes.data.access);
            if (membersRes.data.success) {
                // Filter out the leader from the available members dropdown
                setAvailableMembers(membersRes.data.members.filter(m => m.role !== 'leader'));
            }
        } catch (err) {
            console.error('Failed to load access data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [environment._id]);

    const handleGrantAccess = async (e) => {
        e.preventDefault();
        if (!newGrantUserId) return;

        try {
            setIsGranting(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/access`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/access`;
                
            await axios.post(endpoint, {
                userId: newGrantUserId,
                permissions: newGrantPermissions
            }, { withCredentials: true });
            
            setNewGrantUserId('');
            setNewGrantPermissions(['ENV_READ']);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to grant access');
        } finally {
            setIsGranting(false);
        }
    };

    const handleRevoke = async (accessId) => {
        if (!window.confirm('Are you sure you want to revoke access?')) return;
        
        try {
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/access/${accessId}`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/access/${accessId}`;
                
            await axios.delete(endpoint, { withCredentials: true });
            fetchData();
        } catch (err) {
            alert('Failed to revoke access');
        }
    };

    const togglePermissionForNewGrant = (permId) => {
        setNewGrantPermissions(prev => 
            prev.includes(permId) 
                ? prev.filter(p => p !== permId)
                : [...prev, permId]
        );
    };

    return (
        <div className="space-y-8">
            <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl p-6 shadow-2xl">
                <h3 className="text-lg font-bold text-theme-text-primary mb-6 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-theme-text-secondary" /> Grant New Access
                </h3>
                
                <form onSubmit={handleGrantAccess} className="space-y-6">
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-theme-text-muted uppercase tracking-wider">Select Team Member</label>
                        <CustomSelect
                            value={newGrantUserId}
                            onChange={(e) => setNewGrantUserId(e.target.value)}
                            required
                            className="w-full bg-theme-border-primary/5 border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary focus:outline-none focus:border-theme-border-primary/30 focus:ring-1 focus:ring-white/30 appearance-none"
                        >
                            <option value="" disabled className="bg-theme-bg-primary">-- Select Member --</option>
                            {availableMembers.map(m => (
                                <option key={m._id} value={m._id} className="bg-theme-bg-primary">
                                    {m.firstName} {m.lastName} ({m.gmail}) - {m.role}
                                </option>
                            ))}
                        </CustomSelect>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-bold text-theme-text-muted uppercase tracking-wider">Permissions</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {ALL_PERMISSIONS.map(perm => (
                                <label 
                                    key={perm.id} 
                                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                        newGrantPermissions.includes(perm.id) 
                                            ? 'bg-white/10 border-theme-border-primary/30 text-theme-text-primary' 
                                            : 'bg-theme-border-primary/5 border-theme-border-primary/10 hover:bg-white/10 text-theme-text-muted'
                                    }`}
                                >
                                    <input 
                                        type="checkbox"
                                        className="hidden"
                                        checked={newGrantPermissions.includes(perm.id)}
                                        onChange={() => togglePermissionForNewGrant(perm.id)}
                                    />
                                    <div className={`w-4 h-4 rounded flex items-center justify-center ${
                                        newGrantPermissions.includes(perm.id) ? 'bg-white' : 'bg-white/20'
                                    }`}>
                                        {newGrantPermissions.includes(perm.id) && <X className="w-3 h-3 text-black rotate-45" />}
                                    </div>
                                    <span className="text-sm font-semibold">{perm.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <button 
                        type="submit"
                        disabled={isGranting || !newGrantUserId}
                        className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary rounded-xl font-bold transition-all disabled:opacity-50"
                    >
                        <Plus className="w-4 h-4" /> Grant Access
                    </button>
                </form>
            </div>

            <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-theme-border-primary/10 bg-theme-bg-tertiary">
                            <th className="px-6 py-4 text-xs font-extrabold text-theme-text-muted uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-xs font-extrabold text-theme-text-muted uppercase tracking-wider">Permissions</th>
                            <th className="px-6 py-4 text-xs font-extrabold text-theme-text-muted uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                        {loading ? (
                            <tr><td colSpan="3" className="px-6 py-8 text-center text-theme-text-disabled">Loading...</td></tr>
                        ) : accessList.length === 0 ? (
                            <tr><td colSpan="3" className="px-6 py-8 text-center text-theme-text-disabled">No explicit access grants yet. Team leaders have full access automatically.</td></tr>
                        ) : (
                            accessList.map(grant => (
                                <tr key={grant._id} className="hover:bg-theme-bg-tertiary transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            {grant.userId?.photoUrl?.url ? (
                                                <img src={grant.userId.photoUrl.url} alt="" className="w-10 h-10 rounded-full border border-theme-border-primary/10" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                                                    <UserIcon className="w-5 h-5 text-theme-text-muted" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-bold text-theme-text-primary">{grant.userId?.firstName} {grant.userId?.lastName}</p>
                                                <p className="text-xs text-theme-text-disabled">{grant.userId?.gmail}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-1.5">
                                            {grant.permissions.map(p => (
                                                <span key={p} className="px-2 py-0.5 rounded bg-white/10 text-theme-text-secondary text-[10px] font-mono">
                                                    {p.replace('ENV_', '')}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {grant.userId?.role !== 'leader' ? (
                                            <button 
                                                onClick={() => handleRevoke(grant._id)}
                                                className="text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20"
                                            >
                                                Revoke
                                            </button>
                                        ) : (
                                            <span className="text-xs font-bold text-theme-text-disabled bg-zinc-500/10 px-3 py-1.5 rounded-lg">Implicit Access</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AccessManagement;
