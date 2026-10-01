import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { Plus, Trash2, ChevronDown, Wand2, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VariablesSection = ({ environment, teamId, projectId, hasWriteAccess, hasRevealAccess, hasDeleteAccess }) => {
    const [secrets, setSecrets] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newRows, setNewRows] = useState([]); // Support adding multiple rows
    const [editingRows, setEditingRows] = useState({}); // { [id]: { key, value } }
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    // For revealing existing secrets
    const [revealedValues, setRevealedValues] = useState({});
    const [revealingIds, setRevealingIds] = useState(new Set());

    const fetchSecrets = async () => {
        try {
            setLoading(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets`;
                
            const response = await axios.get(endpoint, { withCredentials: true });
            if (response.data.success) {
                // Filter to only show variables (not files)
                setSecrets(response.data.secrets.filter(s => s.type !== 'file'));
            }
        } catch (err) {
            console.error('Failed to load variables', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSecrets();
    }, [environment._id]);

    const handleAddRow = () => {
        setIsAdding(true);
        setNewRows([...newRows, { id: Date.now(), key: '', value: '' }]);
    };

    const handleRemoveNewRow = (id) => {
        const updated = newRows.filter(r => r.id !== id);
        setNewRows(updated);
        if (updated.length === 0) setIsAdding(false);
    };

    const updateNewRow = (id, field, val) => {
        setNewRows(newRows.map(r => r.id === id ? { ...r, [field]: val } : r));
    };

    const generateRandomSecret = (id) => {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        const randomString = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
        updateNewRow(id, 'value', randomString);
    };

    const handleSave = async () => {
        if (!hasWriteAccess) return;
        
        const validRows = newRows.filter(r => r.key.trim() && r.value.trim());
        if (validRows.length === 0) {
            setIsAdding(false);
            return;
        }

        try {
            setSaving(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets`;
            
            // Note: If backend doesn't support bulk insert, we loop.
            // Let's assume standard creation endpoint (looping for simplicity).
            for (const row of validRows) {
                await axios.post(endpoint, {
                    key: row.key.trim(),
                    value: row.value,
                    type: 'variable'
                }, { withCredentials: true });
            }
            
            setNewRows([]);
            setIsAdding(false);
            fetchSecrets();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to save variables');
        } finally {
            setSaving(false);
        }
    };

    const handleReveal = async (secret) => {
        if (revealedValues[secret._id]) {
            const newRevealed = { ...revealedValues };
            delete newRevealed[secret._id];
            setRevealedValues(newRevealed);
            return;
        }

        try {
            setRevealingIds(new Set([...revealingIds, secret._id]));
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets/${secret._id}/reveal`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets/${secret._id}/reveal`;
                
            const response = await axios.post(endpoint, {}, { withCredentials: true });
            
            if (response.data.success) {
                setRevealedValues({ ...revealedValues, [secret._id]: response.data.value });
                
                // Auto-hide after 30s
                setTimeout(() => {
                    setRevealedValues(prev => {
                        const updated = { ...prev };
                        delete updated[secret._id];
                        return updated;
                    });
                }, 30000);
            }
        } catch (err) {
            alert('Failed to reveal');
        } finally {
            const newRevealing = new Set(revealingIds);
            newRevealing.delete(secret._id);
            setRevealingIds(newRevealing);
        }
    };

    const handleDelete = async (secretId) => {
        if (!window.confirm('Delete this variable?')) return;
        try {
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets/${secretId}`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets/${secretId}`;
                
            await axios.delete(endpoint, { withCredentials: true });
            fetchSecrets();
        } catch (err) {
            alert('Failed to delete');
        }
    };

    return (
        <div className="border border-theme-border-primary/10 rounded-lg overflow-hidden bg-theme-bg-primary">
            <div className="p-6 border-b border-theme-border-primary/10">
                <h2 className="text-lg font-semibold text-theme-text-primary mb-1">Environment Variables</h2>
                <p className="text-sm text-theme-text-muted">
                    Set environment-specific config and secrets (such as API keys), then read those values from your code. <a href="#" className="text-[#a78bfa] hover:underline">Learn more.</a>
                </p>
                
                {!isAdding && hasWriteAccess && (
                    <div className="mt-6 flex">
                        <div className="flex border border-theme-border-primary/10 rounded overflow-hidden">
                            <button 
                                onClick={handleAddRow}
                                className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium hover:bg-theme-border-primary/5 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add variable
                            </button>
                            <div className="w-[1px] bg-white/10" />
                            <button className="px-2 py-1.5 hover:bg-theme-border-primary/5 transition-colors">
                                <ChevronDown className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Variable Table */}
            {(secrets.length > 0 || isAdding) && (
                <div className="w-full">
                    <div className="grid grid-cols-[1fr_2fr_auto] gap-4 px-6 py-3 border-b border-theme-border-primary/10 text-xs font-semibold text-theme-text-disabled tracking-wider">
                        <div>KEY</div>
                        <div>VALUE</div>
                        <div className="w-24"></div>
                    </div>

                    <div className="divide-y divide-white/5">
                        {/* Existing Secrets */}
                        {secrets.map(secret => (
                            <div key={secret._id} className="grid grid-cols-[1fr_2fr_auto] gap-4 px-6 py-3 items-start hover:bg-theme-bg-tertiary transition-colors group">
                                <div>
                                    <input 
                                        type="text" 
                                        value={secret.key}
                                        readOnly
                                        className="w-full bg-transparent border border-transparent px-3 py-1.5 text-sm font-mono text-theme-text-secondary focus:outline-none"
                                    />
                                </div>
                                <div className="relative flex">
                                    <textarea 
                                        value={revealingIds.has(secret._id) ? 'Decrypting...' : revealedValues[secret._id] || '••••••••••••••••'}
                                        readOnly
                                        rows={1}
                                        className="w-full bg-transparent border border-transparent px-3 py-1.5 text-sm font-mono text-theme-text-muted focus:outline-none resize-none overflow-hidden"
                                    />
                                </div>
                                <div className="flex items-center justify-end gap-2 w-24 pt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {hasRevealAccess && (
                                        <button 
                                            onClick={() => handleReveal(secret)}
                                            className="text-theme-text-disabled hover:text-theme-text-primary"
                                            title="Reveal Value"
                                        >
                                            {revealedValues[secret._id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    )}
                                    {hasDeleteAccess && (
                                        <button 
                                            onClick={() => handleDelete(secret._id)}
                                            className="text-theme-text-disabled hover:text-rose-400"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* New Rows being added */}
                        <AnimatePresence>
                            {isAdding && newRows.map(row => (
                                <motion.div 
                                    key={row.id}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="grid grid-cols-[1fr_2fr_auto] gap-4 px-6 py-3 items-start bg-[#161616]"
                                >
                                    <div>
                                        <input 
                                            type="text" 
                                            placeholder="NAME_OF_VARIABLE"
                                            value={row.key}
                                            onChange={(e) => updateNewRow(row.id, 'key', e.target.value.toUpperCase())}
                                            className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded px-3 py-1.5 text-sm font-mono text-theme-text-primary placeholder:text-zinc-600 focus:outline-none focus:border-[#a78bfa]"
                                        />
                                    </div>
                                    <div className="relative">
                                        <textarea 
                                            placeholder="value"
                                            value={row.value}
                                            onChange={(e) => updateNewRow(row.id, 'value', e.target.value)}
                                            rows={1}
                                            className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded px-3 py-1.5 text-sm font-mono text-theme-text-primary placeholder:text-zinc-600 focus:outline-none focus:border-[#a78bfa] resize-none"
                                        />
                                    </div>
                                    <div className="flex items-center justify-end gap-3 w-24 pt-1.5">
                                        <button 
                                            onClick={() => generateRandomSecret(row.id)}
                                            className="flex items-center gap-1.5 text-xs text-[#a78bfa] hover:text-[#c4b5fd] font-medium"
                                        >
                                            <Wand2 className="w-3.5 h-3.5" /> Generate
                                        </button>
                                        <button 
                                            onClick={() => handleRemoveNewRow(row.id)}
                                            className="text-theme-text-disabled hover:text-rose-400"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* Action Bar when adding */}
            <AnimatePresence>
                {isAdding && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="p-6 border-t border-theme-border-primary/10 flex justify-between items-center bg-theme-bg-primary"
                    >
                        <div className="flex border border-theme-border-primary/10 rounded overflow-hidden bg-theme-border-primary/5">
                            <button 
                                onClick={handleAddRow}
                                className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium hover:bg-white/10 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add variable
                            </button>
                            <div className="w-[1px] bg-white/10" />
                            <button className="px-2 py-1.5 hover:bg-white/10 transition-colors">
                                <ChevronDown className="w-4 h-4" />
                            </button>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="flex rounded overflow-hidden">
                                <button 
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-4 py-1.5 text-sm font-medium text-black bg-white hover:opacity-90 transition-colors disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : 'Save variables'}
                                </button>
                                <div className="w-[1px] bg-theme-bg-primary/20" />
                                <button className="px-2 py-1.5 text-black bg-white hover:opacity-90 transition-colors">
                                    <ChevronDown className="w-4 h-4" />
                                </button>
                            </div>
                            <button 
                                onClick={() => { setIsAdding(false); setNewRows([]); }}
                                className="px-4 py-1.5 text-sm font-medium border border-theme-border-primary/10 rounded hover:bg-theme-border-primary/5 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VariablesSection;
