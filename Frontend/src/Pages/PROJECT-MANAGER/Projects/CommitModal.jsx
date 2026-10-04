import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    X, 
    GitCommit, 
    Github, 
    ExternalLink, 
    File, 
    PlusCircle, 
    MinusCircle, 
    AlertCircle, 
    CheckCircle2
} from 'lucide-react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';

export default function CommitModal({ commit, projectId, repository, onClose }) {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/projects/${projectId}/github/commits/${commit.sha}`, { 
                    withCredentials: true 
                });
                if (res.data.success) {
                    setDetails(res.data.data);
                } else {
                    setError("Could not load commit details.");
                }
            } catch (err) {
                console.error("Failed to load commit details:", err);
                setError(err.response?.data?.error || "We couldn't retrieve the commit details.");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [projectId, commit.sha]);

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center font-sans px-4 sm:px-0">
            {/* Backdrop */}
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-theme-bg-primary/80 backdrop-blur-md"
                onClick={onClose}
            />

            {/* Modal */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative w-full max-w-3xl bg-theme-bg-primary border border-white/[0.08] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 md:px-6 py-5 border-b border-theme-border-primary/10 bg-[#050505]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-theme-bg-tertiary border border-theme-border-primary/10 flex items-center justify-center text-theme-text-muted">
                            <GitCommit className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-theme-text-primary tracking-tight leading-tight flex items-center gap-2">
                                Commit Details
                                {details?.commit?.verification?.verified && (
                                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">
                                        <CheckCircle2 className="w-3 h-3" />
                                        Verified
                                    </span>
                                )}
                            </h2>
                            <p className="text-xs text-theme-text-disabled font-mono mt-0.5">
                                {commit.sha}
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 rounded-xl text-theme-text-disabled hover:text-theme-text-primary hover:bg-theme-bg-tertiary transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto scrollbar-none p-4 md:p-6 md:p-4 md:p-8 space-y-8">
                    {loading ? (
                        <div className="space-y-6 animate-pulse">
                            <div className="space-y-3">
                                <div className="h-6 bg-theme-bg-tertiary rounded-md w-3/4"></div>
                                <div className="h-4 bg-theme-bg-tertiary rounded-md w-1/2"></div>
                            </div>
                            <div className="flex items-center gap-4 pt-4 border-t border-theme-border-primary/10">
                                <div className="w-10 h-10 bg-theme-bg-tertiary rounded-full"></div>
                                <div className="space-y-2 flex-1">
                                    <div className="h-4 bg-theme-bg-tertiary rounded-md w-32"></div>
                                    <div className="h-3 bg-theme-bg-tertiary rounded-md w-24"></div>
                                </div>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <AlertCircle className="w-10 h-10 text-zinc-600 mb-4" />
                            <h4 className="text-base font-semibold text-theme-text-secondary mb-2">Error loading details</h4>
                            <p className="text-sm text-theme-text-disabled max-w-sm">{error}</p>
                        </div>
                    ) : details ? (
                        <>
                            {/* Message */}
                            <div>
                                <h3 className="text-xl md:text-2xl font-bold text-zinc-100 whitespace-pre-wrap leading-snug">
                                    {details.commit.message}
                                </h3>
                            </div>

                            {/* Author & Actions */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-theme-bg-secondary border border-theme-border-primary/10">
                                <div className="flex items-center gap-4">
                                    {details.author?.avatar_url ? (
                                        <img 
                                            src={details.author.avatar_url} 
                                            alt={details.author.login || details.commit.author.name}
                                            className="w-10 h-10 rounded-full border border-white/[0.1]"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-theme-bg-tertiary border border-white/[0.1] flex items-center justify-center">
                                            <span className="text-sm font-bold text-theme-text-muted">
                                                {(details.author?.login || details.commit.author.name || 'D')[0].toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                    <div>
                                        <div className="text-sm font-bold text-theme-text-primary flex items-center gap-2">
                                            {details.commit.author.name}
                                            <span className="text-theme-text-disabled font-normal">@{details.author?.login || 'developer'}</span>
                                        </div>
                                        <div className="text-xs text-theme-text-disabled">
                                            Committed on {formatTime(details.commit.author.date)}
                                        </div>
                                    </div>
                                </div>
                                <a 
                                    href={`https://github.com/${repository.owner}/${repository.name}/commit/${details.sha}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-theme-bg-tertiary hover:bg-white/[0.1] border border-white/[0.08] text-theme-text-secondary hover:text-theme-text-primary font-semibold rounded-xl text-xs transition-colors shrink-0"
                                >
                                    <Github className="w-4 h-4" />
                                    View on GitHub
                                    <ExternalLink className="w-3 h-3 ml-1 text-theme-text-disabled" />
                                </a>
                            </div>

                            {/* Stats */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-sm font-bold text-theme-text-primary tracking-tight flex items-center gap-2">
                                        Changed Files
                                        <span className="text-[10px] font-mono bg-white/[0.08] px-2 py-0.5 rounded-full text-theme-text-secondary">
                                            {details.files?.length || 0}
                                        </span>
                                    </h4>
                                    
                                    {details.stats && (
                                        <div className="flex items-center gap-4 text-xs font-mono">
                                            <span className="text-emerald-400 flex items-center gap-1">
                                                <PlusCircle className="w-3 h-3" />
                                                {details.stats.additions}
                                            </span>
                                            <span className="text-red-400 flex items-center gap-1">
                                                <MinusCircle className="w-3 h-3" />
                                                {details.stats.deletions}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {!details.hasFullDiff && details.diffError && (
                                    <div className="flex gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        <p>{details.diffError}</p>
                                    </div>
                                )}

                                {details.files && details.files.length > 0 ? (
                                    <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl overflow-hidden divide-y divide-white/[0.04]">
                                        {details.files.map((file, idx) => (
                                            <div key={idx} className="flex items-center justify-between gap-4 p-3 hover:bg-theme-bg-tertiary transition-colors">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <File className="w-4 h-4 text-theme-text-disabled shrink-0" />
                                                    <span className="text-sm text-theme-text-secondary truncate font-mono">
                                                        {file.filename}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0">
                                                    <div className="flex items-center text-xs font-mono">
                                                        {file.additions > 0 && <span className="text-emerald-400">+{file.additions}</span>}
                                                        {file.deletions > 0 && <span className="text-red-400 ml-2">-{file.deletions}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : details.hasFullDiff && (
                                    <div className="text-center py-4 md:py-8 text-theme-text-disabled text-sm">
                                        No file change details available.
                                    </div>
                                )}
                            </div>
                        </>
                    ) : null}
                </div>
            </motion.div>
        </div>
    );
}
