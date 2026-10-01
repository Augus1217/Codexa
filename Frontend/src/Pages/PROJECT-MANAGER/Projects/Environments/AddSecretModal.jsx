import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { Key } from 'lucide-react';

const AddSecretModal = ({ isOpen, onClose, environmentId, teamId, projectId, onSuccess }) => {
    const [formData, setFormData] = useState({ key: '', value: '', description: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Basic validation
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(formData.key)) {
            setError('Invalid key name. Must start with a letter/underscore and contain only letters, numbers, and underscores.');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environmentId}/secrets`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environmentId}/secrets`;
                
            const response = await axios.post(endpoint, formData, { withCredentials: true });
            
            if (response.data.success) {
                onSuccess();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create secret');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
                className="relative w-full max-w-lg bg-theme-bg-primary border border-theme-border-primary/10 rounded-3xl p-8 shadow-2xl"
            >
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                        <Key className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-theme-text-primary">Add Variable</h3>
                </div>
                
                {error && (
                    <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
                        {error}
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-theme-text-muted uppercase tracking-wider">Key</label>
                        <input 
                            type="text" 
                            required
                            placeholder="e.g., DATABASE_URL"
                            value={formData.key}
                            onChange={(e) => setFormData({...formData, key: e.target.value.toUpperCase()})}
                            className="w-full bg-theme-border-primary/5 border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary font-mono placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-theme-text-muted uppercase tracking-wider">Value</label>
                        <textarea 
                            required
                            rows={3}
                            placeholder="Secret value..."
                            value={formData.value}
                            onChange={(e) => setFormData({...formData, value: e.target.value})}
                            className="w-full bg-theme-border-primary/5 border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary font-mono placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all resize-none"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-theme-text-muted uppercase tracking-wider">Description (Optional)</label>
                        <input 
                            type="text" 
                            placeholder="What is this used for?"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            className="w-full bg-theme-border-primary/5 border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                        />
                    </div>
                    
                    <div className="flex gap-3 pt-4 border-t border-theme-border-primary/10">
                        <button 
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 bg-theme-border-primary/5 hover:bg-white/10 text-theme-text-primary rounded-xl font-bold transition-all"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-3 bg-emerald-500 hover:bg-emerald-400 text-theme-text-primary rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] disabled:opacity-50"
                        >
                            {loading ? 'Encrypting...' : 'Save Variable'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default AddSecretModal;
