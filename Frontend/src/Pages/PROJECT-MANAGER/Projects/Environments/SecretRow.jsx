import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { Eye, EyeOff, Copy, Check, Trash2, Edit2, AlertCircle } from 'lucide-react';

const SecretRow = ({ secret, environmentId, teamId, projectId, hasRevealAccess, hasWriteAccess, hasDeleteAccess, onSecretDeleted }) => {
    const [revealedValue, setRevealedValue] = useState(null);
    const [isRevealing, setIsRevealing] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState(null);
    
    // Auto-hide timeout
    useEffect(() => {
        let timeout;
        if (revealedValue) {
            timeout = setTimeout(() => {
                setRevealedValue(null);
            }, 30000); // Hide after 30 seconds
        }
        return () => clearTimeout(timeout);
    }, [revealedValue]);

    const handleReveal = async () => {
        if (revealedValue) {
            setRevealedValue(null);
            return;
        }

        try {
            setIsRevealing(true);
            setError(null);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environmentId}/secrets/${secret._id}/reveal`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environmentId}/secrets/${secret._id}/reveal`;
                
            const response = await axios.post(endpoint, {}, { withCredentials: true });
            
            if (response.data.success) {
                setRevealedValue(response.data.value);
            }
        } catch (err) {
            setError('Failed to reveal');
        } finally {
            setIsRevealing(false);
        }
    };

    const handleCopy = async () => {
        if (!revealedValue) {
            // If not revealed, reveal first then copy
            try {
                setIsRevealing(true);
                const endpoint = teamId
                    ? `${BASE_URL}/api/projects/${projectId}/environments/${environmentId}/secrets/${secret._id}/reveal`
                    : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environmentId}/secrets/${secret._id}/reveal`;
                    
                const response = await axios.post(endpoint, {}, { withCredentials: true });
                
                if (response.data.success) {
                    await navigator.clipboard.writeText(response.data.value);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                }
            } catch (err) {
                setError('Failed to copy');
            } finally {
                setIsRevealing(false);
            }
        } else {
            // Already revealed
            await navigator.clipboard.writeText(revealedValue);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete ${secret.key}? This will revoke the current version.`)) return;
        
        try {
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environmentId}/secrets/${secret._id}`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environmentId}/secrets/${secret._id}`;
                
            const response = await axios.delete(endpoint, { withCredentials: true });
            if (response.data.success) {
                onSecretDeleted();
            }
        } catch (err) {
            alert('Failed to delete secret');
        }
    };

    return (
        <tr className="hover:bg-theme-bg-tertiary transition-colors group">
            <td className="px-6 py-5">
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm font-bold text-emerald-400">{secret.key}</span>
                    {secret.description && (
                        <span className="text-xs text-theme-text-disabled truncate max-w-xs">{secret.description}</span>
                    )}
                </div>
            </td>
            <td className="px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="font-mono text-sm text-theme-text-secondary bg-theme-bg-primary/40 border border-theme-border-primary/10 px-3 py-1.5 rounded-lg flex-1 truncate">
                        {isRevealing ? (
                            <span className="animate-pulse text-theme-text-disabled">Decrypting...</span>
                        ) : revealedValue ? (
                            revealedValue
                        ) : (
                            <span className="text-zinc-600 tracking-[0.2em] font-black">••••••••••••••••</span>
                        )}
                    </div>
                    
                    {error && (
                        <div className="text-rose-500 flex items-center gap-1" title={error}>
                            <AlertCircle className="w-4 h-4" />
                        </div>
                    )}
                </div>
            </td>
            <td className="px-6 py-5">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {hasRevealAccess && (
                        <>
                            <button 
                                onClick={handleReveal}
                                disabled={isRevealing}
                                className="w-9 h-9 rounded-lg bg-theme-border-primary/5 hover:bg-white/10 flex items-center justify-center text-theme-text-muted hover:text-theme-text-primary transition-all disabled:opacity-50"
                                title={revealedValue ? "Hide" : "Reveal"}
                            >
                                {revealedValue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            <button 
                                onClick={handleCopy}
                                disabled={isRevealing}
                                className="w-9 h-9 rounded-lg bg-theme-border-primary/5 hover:bg-white/10 flex items-center justify-center text-theme-text-muted hover:text-theme-text-primary transition-all disabled:opacity-50"
                                title="Copy to clipboard"
                            >
                                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </>
                    )}
                    
                    {hasDeleteAccess && (
                        <button 
                            onClick={handleDelete}
                            className="w-9 h-9 rounded-lg bg-theme-border-primary/5 hover:bg-rose-500/20 hover:text-rose-400 flex items-center justify-center text-theme-text-disabled transition-all ml-2"
                            title="Delete secret"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </td>
        </tr>
    );
};

export default SecretRow;
