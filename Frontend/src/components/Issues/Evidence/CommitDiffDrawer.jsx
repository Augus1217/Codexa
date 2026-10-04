import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import BASE_URL from '../../../Pages/auth/baseURL';
import TechIcon from './TechIcon';
import { 
    GitCommit, 
    GitBranch, 
    FolderGit2, 
    Folder, 
    FolderOpen, 
    Files, 
    FileDiff, 
    Binary, 
    CheckCircle2, 
    ShieldCheck, 
    ShieldAlert, 
    AlertTriangle, 
    Clock, 
    Calendar, 
    User, 
    ExternalLink, 
    Copy, 
    Check, 
    Search, 
    X, 
    ChevronDown, 
    ChevronRight, 
    ChevronLeft, 
    RefreshCw,
    Plus,
    Minus,
    Layers,
    SlidersHorizontal,
    Maximize2,
    Eye
} from 'lucide-react';

// Parse unified diff into structured hunks and lines
function parseUnifiedDiff(patch) {
    if (!patch) return [];
    const rawLines = patch.split('\n');
    const hunks = [];
    let currentHunk = null;
    let oldLine = 0;
    let newLine = 0;

    for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];
        const hunkMatch = line.match(/^@@\s+-(\d+)(?:,(\d+))?\s+\+(\d+)(?:,(\d+))?\s+@@(.*)$/);
        
        if (hunkMatch) {
            oldLine = parseInt(hunkMatch[1], 10);
            newLine = parseInt(hunkMatch[3], 10);
            currentHunk = {
                header: line,
                info: (hunkMatch[5] || '').trim(),
                lines: []
            };
            hunks.push(currentHunk);
            continue;
        }

        if (!currentHunk) {
            currentHunk = { header: '@@ @@', info: '', lines: [] };
            hunks.push(currentHunk);
        }

        if (line.startsWith('+')) {
            currentHunk.lines.push({
                type: 'add',
                oldNum: null,
                newNum: newLine++,
                content: line.substring(1),
                raw: line
            });
        } else if (line.startsWith('-')) {
            currentHunk.lines.push({
                type: 'del',
                oldNum: oldLine++,
                newNum: null,
                content: line.substring(1),
                raw: line
            });
        } else if (line.startsWith('\\')) {
            currentHunk.lines.push({
                type: 'meta',
                oldNum: null,
                newNum: null,
                content: line,
                raw: line
            });
        } else {
            currentHunk.lines.push({
                type: 'context',
                oldNum: oldLine++,
                newNum: newLine++,
                content: line.startsWith(' ') ? line.substring(1) : line,
                raw: line
            });
        }
    }
    return hunks;
}

function formatRelativeTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return 'just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays}d ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    const diffYears = Math.floor(diffDays / 365);
    return `${diffYears}y ago`;
}

function formatExactDate(dateString) {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

const CommitDiffDrawer = ({ sha, projectId, onClose }) => {
    const [commitDetails, setCommitDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [expandedFiles, setExpandedFiles] = useState({});
    const [copiedSha, setCopiedSha] = useState(false);
    const [copiedPath, setCopiedPath] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeFileIndex, setActiveFileIndex] = useState(0);

    const diffContainerRef = useRef(null);

    useEffect(() => {
        if (sha && projectId) {
            fetchDiff();
        }
    }, [sha, projectId]);

    const fetchDiff = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(`${BASE_URL}/projects/${projectId}/github/commits/${sha}`, { withCredentials: true });
            if (res.data?.success && res.data?.data) {
                setCommitDetails(res.data.data);
                // Expand all files by default
                const files = res.data.data.files || [];
                const initialExpanded = {};
                files.forEach((_, idx) => { initialExpanded[idx] = true; });
                setExpandedFiles(initialExpanded);
            } else {
                setError(res.data?.error || "Failed to load commit details");
            }
        } catch (err) {
            console.error("Failed to fetch commit diff:", err);
            setError(err.response?.data?.error || "Failed to connect to Git provider");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text, type = 'sha') => {
        navigator.clipboard.writeText(text);
        if (type === 'sha') {
            setCopiedSha(true);
            setTimeout(() => setCopiedSha(false), 2000);
        } else {
            setCopiedPath(text);
            setTimeout(() => setCopiedPath(null), 2000);
        }
    };

    const isFileExpanded = (filename) => {
        return expandedFiles[filename] !== false;
    };

    const toggleFile = (filename) => {
        setExpandedFiles(prev => ({
            ...prev,
            [filename]: prev[filename] === false ? true : false
        }));
    };

    const expandAll = () => {
        const next = {};
        (commitDetails?.files || []).forEach(f => {
            next[f.filename] = true;
        });
        setExpandedFiles(next);
    };

    const collapseAll = () => {
        const next = {};
        (commitDetails?.files || []).forEach(f => {
            next[f.filename] = false;
        });
        setExpandedFiles(next);
    };

    const scrollToFile = (index) => {
        setActiveFileIndex(index);
        const element = document.getElementById(`diff-file-${index}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    // Derived statistics
    const files = commitDetails?.files || [];
    const totalFiles = files.length || commitDetails?.stats?.filesChanged || 0;
    const totalAdditions = commitDetails?.stats?.additions ?? files.reduce((acc, f) => acc + (f.additions || 0), 0);
    const totalDeletions = commitDetails?.stats?.deletions ?? files.reduce((acc, f) => acc + (f.deletions || 0), 0);
    const totalChanges = commitDetails?.stats?.total ?? (totalAdditions + totalDeletions);

    const addedCount = files.filter(f => f.status === 'added').length;
    const deletedCount = files.filter(f => f.status === 'removed' || f.status === 'deleted').length;
    const modifiedCount = files.filter(f => f.status === 'modified' || f.status === 'changed').length;
    const renamedCount = files.filter(f => f.status === 'renamed' || Boolean(f.previous_filename)).length;

    // Filter files based on search
    const filteredFiles = useMemo(() => {
        if (!search.trim()) return files;
        const q = search.toLowerCase();
        return files.filter(f => {
            const filenameMatch = f.filename.toLowerCase().includes(q) || (f.previous_filename && f.previous_filename.toLowerCase().includes(q));
            const patchMatch = f.patch && f.patch.toLowerCase().includes(q);
            return filenameMatch || patchMatch;
        });
    }, [files, search]);

    const allExpanded = useMemo(() => {
        if (!files.length) return true;
        return files.every(f => expandedFiles[f.filename] !== false);
    }, [files, expandedFiles]);

    const allCollapsed = useMemo(() => {
        if (!files.length) return false;
        return files.every(f => expandedFiles[f.filename] === false);
    }, [files, expandedFiles]);

    const highlightText = (text) => {
        if (!search.trim() || !text) return text;
        const query = search.trim();
        const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
        return parts.map((part, i) =>
            part.toLowerCase() === query.toLowerCase() ? (
                <mark key={i} className="bg-amber-400/30 text-amber-200 font-semibold px-0.5 rounded">
                    {part}
                </mark>
            ) : (
                part
            )
        );
    };

    const commitMessage = commitDetails?.commit?.message || commitDetails?.message || 'No commit message';
    const messageLines = commitMessage.split('\n');
    const commitTitle = messageLines[0];
    const commitBody = messageLines.slice(1).join('\n').trim();

    const authorName = commitDetails?.commit?.author?.name || commitDetails?.author?.login || commitDetails?.author?.name || 'Developer';
    const authorUsername = commitDetails?.author?.login || (commitDetails?.author?.name !== authorName ? commitDetails?.author?.name : null);
    const authorAvatar = commitDetails?.author?.avatar_url;
    const commitDate = commitDetails?.commit?.author?.date || commitDetails?.timestamp;
    const verification = commitDetails?.commit?.verification;
    const isVerified = verification?.verified;
    const repoName = commitDetails?.repository?.name || commitDetails?.repository?.fullName;
    const branchName = commitDetails?.repository?.defaultBranch;
    const parents = commitDetails?.parents || [];
    const externalUrl = commitDetails?.html_url;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-theme-bg-primary/80 backdrop-blur-md p-2 sm:p-4 font-sans animate-fade-in" onClick={onClose}>
            <div 
                className="w-full max-w-[1450px] h-[94vh] bg-[#09090b] border border-white/[0.08] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-zinc-200"
                onClick={e => e.stopPropagation()}
            >
                {/* 1. TOP HEADER BAR */}
                <div className="px-6 py-4 border-b border-white/[0.08] bg-[#0c0c0e] flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-theme-border-primary/5 border border-theme-border-primary/10 flex items-center justify-center text-theme-text-primary shrink-0">
                            <GitCommit className="w-4 h-4 text-zinc-200" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-bold text-theme-text-primary tracking-tight truncate">Commit Details</h2>
                                <span className="text-xs text-theme-text-disabled font-mono hidden sm:inline">({sha.substring(0, 7)})</span>
                            </div>
                            <p className="text-xs text-theme-text-muted truncate">Engineering evidence and unified diff inspection</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        {externalUrl && (
                            <a 
                                href={externalUrl} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-theme-text-secondary hover:text-theme-text-primary bg-theme-border-primary/5 hover:bg-white/10 border border-theme-border-primary/10 transition-colors"
                            >
                                <span>Open on GitHub</span>
                                <ExternalLink className="w-3.5 h-3.5 text-theme-text-muted" />
                            </a>
                        )}
                        <button 
                            onClick={onClose} 
                            className="text-theme-text-muted hover:text-theme-text-primary p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                            title="Close modal (Esc)"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* 2. BODY CONTENT */}
                {loading ? (
                    <div className="flex-1 p-8 overflow-y-auto scrollbar-none space-y-6 animate-pulse">
                        <div className="bg-theme-border-primary/5 border border-theme-border-primary/10 rounded-2xl p-6 h-36"></div>
                        <div className="bg-theme-border-primary/5 border border-theme-border-primary/10 rounded-xl p-4 h-16"></div>
                        <div className="space-y-4">
                            <div className="h-64 bg-theme-border-primary/5 rounded-2xl border border-theme-border-primary/10"></div>
                            <div className="h-64 bg-theme-border-primary/5 rounded-2xl border border-theme-border-primary/10"></div>
                        </div>
                    </div>
                ) : error ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-lg mx-auto">
                        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mb-4">
                            <AlertTriangle className="w-7 h-7" />
                        </div>
                        <h3 className="text-lg font-bold text-theme-text-primary mb-2">Unable to load commit diff</h3>
                        <p className="text-xs text-theme-text-muted mb-6 leading-relaxed">
                            {error}
                        </p>
                        <button 
                            onClick={fetchDiff}
                            className="bg-white hover:bg-zinc-200 text-black font-bold px-5 py-2 rounded-xl text-xs transition-transform active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.15)] inline-flex items-center gap-1.5"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Retry Loading Diff</span>
                        </button>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                        
                        {/* 2.1 COMMIT DETAILS & METADATA SECTION */}
                        <div className="p-6 border-b border-white/[0.06] bg-[#09090b] shrink-0 overflow-y-auto scrollbar-none max-h-[35vh] custom-scrollbar">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                                <div className="space-y-3 flex-1 min-w-0">
                                    <h1 className="text-xl sm:text-2xl font-bold text-theme-text-primary leading-snug tracking-tight">
                                        {commitTitle}
                                    </h1>
                                    {commitBody && (
                                        <pre className="text-xs text-theme-text-muted font-mono whitespace-pre-wrap bg-white/[0.02] p-3 rounded-xl border border-white/[0.04] leading-relaxed max-h-24 overflow-y-auto scrollbar-none custom-scrollbar">
                                            {commitBody}
                                        </pre>
                                    )}
                                    
                                    {/* Author and Date Meta */}
                                    <div className="flex flex-wrap items-center gap-3 text-xs text-theme-text-muted pt-1">
                                        <div className="flex items-center gap-2">
                                            {authorAvatar ? (
                                                <img src={authorAvatar} alt={authorName} className="w-5 h-5 rounded-full ring-1 ring-white/10" />
                                            ) : (
                                                <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold flex items-center justify-center text-[10px]">
                                                    <User className="w-3 h-3" />
                                                </div>
                                            )}
                                            <span className="font-semibold text-zinc-200">{authorName}</span>
                                            {authorUsername && <span className="text-theme-text-disabled">@{authorUsername}</span>}
                                        </div>

                                        <span>•</span>

                                        <div className="flex items-center gap-1.5" title={commitDate ? formatExactDate(commitDate) : ''}>
                                            <Clock className="w-3.5 h-3.5 text-theme-text-disabled" />
                                            <span className="text-theme-text-secondary">{formatExactDate(commitDate)}</span>
                                            <span className="text-theme-text-disabled">({formatRelativeTime(commitDate)})</span>
                                        </div>

                                        {isVerified !== undefined && (
                                            <>
                                                <span>•</span>
                                                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                    isVerified 
                                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                                        : 'bg-theme-bg-overlay text-theme-text-muted border-white/5'
                                                }`}>
                                                    {isVerified ? (
                                                        <>
                                                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                                                            <span>Verified commit</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ShieldAlert className="w-3.5 h-3.5 text-theme-text-muted" />
                                                            <span>Unverified ({verification?.reason || 'unsigned'})</span>
                                                        </>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* SHA & Repository Box */}
                                <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 bg-[#000000] border border-white/[0.06] p-3.5 rounded-xl min-w-[280px]">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-semibold text-theme-text-disabled uppercase tracking-wider">Commit SHA</span>
                                        <button 
                                            onClick={() => copyToClipboard(sha, 'sha')}
                                            className="text-[11px] font-mono text-theme-text-secondary hover:text-theme-text-primary flex items-center gap-1.5 bg-theme-border-primary/5 hover:bg-white/10 px-2 py-1 rounded transition-colors"
                                            title="Copy full SHA"
                                        >
                                            <span>{sha.substring(0, 7)}</span>
                                            {copiedSha ? (
                                                <span className="text-emerald-400 font-sans font-bold text-[10px] flex items-center gap-1">
                                                    <Check className="w-3 h-3" /> Copied
                                                </span>
                                            ) : (
                                                <Copy className="w-3 h-3 text-theme-text-disabled" />
                                            )}
                                        </button>
                                    </div>
                                    <div className="text-[10px] font-mono text-theme-text-disabled break-all select-all pt-0.5">
                                        {sha}
                                    </div>

                                    {(repoName || branchName) && (
                                        <div className="border-t border-white/[0.04] pt-2 mt-1 flex items-center gap-2 text-xs">
                                            {repoName && (
                                                <span className="text-theme-text-muted font-medium truncate flex items-center gap-1">
                                                    <FolderGit2 className="w-3.5 h-3.5 text-theme-text-disabled" />
                                                    {repoName}
                                                </span>
                                            )}
                                            {branchName && (
                                                <span className="text-theme-text-disabled font-mono text-[10px] bg-theme-border-primary/5 px-1.5 py-0.5 rounded flex items-center gap-1">
                                                    <GitBranch className="w-3 h-3 text-theme-text-disabled" />
                                                    {branchName}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {parents.length > 0 && (
                                        <div className="text-[10px] text-theme-text-disabled font-mono flex items-center gap-1 pt-1">
                                            <span>Parent:</span>
                                            {parents.map(p => (
                                                <span key={p.sha} className="text-theme-text-muted bg-theme-border-primary/5 px-1 py-0.5 rounded truncate max-w-[120px]" title={p.sha}>
                                                    {p.sha.substring(0, 7)}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* 2.2 SUMMARY STATISTICS BAR */}
                            <div className="mt-5 pt-4 border-t border-white/[0.04] flex flex-wrap items-center justify-between gap-4">
                                <div className="flex flex-wrap items-center gap-4 text-xs">
                                    <div className="font-bold text-theme-text-primary flex items-center gap-1.5">
                                        <span className="bg-white/10 px-2 py-0.5 rounded-md font-mono">{totalFiles}</span>
                                        <span>{totalFiles === 1 ? 'file' : 'files'} changed</span>
                                    </div>
                                    <div className="flex items-center gap-2 font-mono font-bold">
                                        <span className="text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-md border border-emerald-400/20">
                                            +{totalAdditions}
                                        </span>
                                        <span className="text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-md border border-rose-400/20">
                                            -{totalDeletions}
                                        </span>
                                        <span className="text-theme-text-disabled font-normal">
                                            ({totalChanges} lines changed)
                                        </span>
                                    </div>
                                </div>

                                {/* File change breakdown tags */}
                                <div className="flex items-center gap-2 text-[11px] font-semibold">
                                    {modifiedCount > 0 && (
                                        <span className="text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-md border border-blue-400/20">
                                            {modifiedCount} modified
                                        </span>
                                    )}
                                    {addedCount > 0 && (
                                        <span className="text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-md border border-emerald-400/20">
                                            {addedCount} added
                                        </span>
                                    )}
                                    {deletedCount > 0 && (
                                        <span className="text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-md border border-rose-400/20">
                                            {deletedCount} deleted
                                        </span>
                                    )}
                                    {renamedCount > 0 && (
                                        <span className="text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md border border-amber-400/20">
                                            {renamedCount} renamed
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* 2.3 MAIN DIFF VIEWER WORKSPACE (SIDEBAR + CODE PANELS) */}
                        <div className="flex-1 flex min-h-0 bg-[#000000]">
                            
                            {/* SIDEBAR: CHANGED FILES NAVIGATION */}
                            <div className={`${sidebarOpen ? 'w-72 sm:w-80' : 'w-0'} transition-all duration-200 border-r border-white/[0.06] bg-[#09090b] flex flex-col shrink-0 overflow-hidden`}>
                                <div className="p-3.5 border-b border-white/[0.06] flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-wider text-theme-text-muted flex items-center gap-2">
                                        <Files className="w-3.5 h-3.5 text-theme-text-muted" />
                                        Files Changed ({filteredFiles.length})
                                    </span>
                                    <button 
                                        onClick={() => setSidebarOpen(false)}
                                        className="text-theme-text-disabled hover:text-theme-text-primary p-1 rounded hover:bg-theme-border-primary/5 text-xs"
                                        title="Hide sidebar"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto scrollbar-none p-2 space-y-1 custom-scrollbar">
                                    {filteredFiles.map((file, idx) => {
                                        const isSelected = activeFileIndex === idx;
                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => scrollToFile(idx)}
                                                className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start gap-2.5 border ${
                                                    isSelected 
                                                        ? 'bg-white/10 border-white/20 text-theme-text-primary' 
                                                        : 'hover:bg-white/[0.03] border-transparent text-theme-text-muted hover:text-zinc-200'
                                                }`}
                                            >
                                                <div className="mt-0.5 shrink-0">
                                                    <TechIcon filename={file.filename} className="w-4 h-4" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-mono font-medium truncate" title={file.filename}>
                                                        {file.filename}
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1 font-mono text-[10px]">
                                                        {file.status && (
                                                            <span className={`uppercase font-bold text-[9px] ${
                                                                file.status === 'added' ? 'text-emerald-400' :
                                                                file.status === 'removed' ? 'text-rose-400' :
                                                                file.status === 'renamed' ? 'text-amber-400' : 'text-blue-400'
                                                            }`}>
                                                                {file.status}
                                                            </span>
                                                        )}
                                                        <span className="text-emerald-400 font-bold">+{file.additions || 0}</span>
                                                        <span className="text-rose-400 font-bold">-{file.deletions || 0}</span>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* MAIN DIFF SCROLL AREA */}
                            <div className="flex-1 flex flex-col min-w-0 bg-[#000000] overflow-hidden">
                                
                                {/* TOOLBAR */}
                                <div className="p-3 border-b border-white/[0.06] bg-[#0c0c0e] flex flex-wrap items-center justify-between gap-3 shrink-0">
                                    <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-md">
                                        {!sidebarOpen && (
                                            <button 
                                                onClick={() => setSidebarOpen(true)}
                                                className="px-2.5 py-1.5 rounded-lg bg-theme-border-primary/5 hover:bg-white/10 text-theme-text-secondary text-xs font-semibold flex items-center gap-1.5 border border-theme-border-primary/10 transition-colors shrink-0"
                                            >
                                                <ChevronRight className="w-3.5 h-3.5" />
                                                <span>Files ({filteredFiles.length})</span>
                                            </button>
                                        )}
                                        <div className="relative w-full">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-theme-text-disabled" />
                                            <input 
                                                type="text"
                                                placeholder="Search changes or files..."
                                                value={search}
                                                onChange={e => setSearch(e.target.value)}
                                                className="w-full bg-[#000000] border border-white/[0.08] rounded-xl pl-8 pr-4 py-1.5 text-xs text-theme-text-primary placeholder-zinc-500 focus:outline-none focus:border-white/[0.2] transition-colors"
                                            />
                                            {search && (
                                                <button 
                                                    onClick={() => setSearch('')}
                                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-text-disabled hover:text-theme-text-primary text-xs"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] p-1 rounded-xl">
                                        <button 
                                            onClick={expandAll}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                                                allExpanded 
                                                    ? 'bg-white text-black font-bold shadow-sm' 
                                                    : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5'
                                            }`}
                                            title="Expand all file diffs"
                                        >
                                            <ChevronDown className={`w-3.5 h-3.5 ${allExpanded ? 'text-black' : 'text-theme-text-muted'}`} />
                                            <span>Expand all</span>
                                        </button>
                                        <button 
                                            onClick={collapseAll}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                                                allCollapsed 
                                                    ? 'bg-white text-black font-bold shadow-sm' 
                                                    : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5'
                                            }`}
                                            title="Collapse all file diffs"
                                        >
                                            <ChevronRight className={`w-3.5 h-3.5 ${allCollapsed ? 'text-black' : 'text-theme-text-muted'}`} />
                                            <span>Collapse all</span>
                                        </button>
                                    </div>
                                </div>

                                {/* FILE-BY-FILE DIFF CARDS */}
                                <div ref={diffContainerRef} className="flex-1 overflow-y-auto scrollbar-none p-4 sm:p-6 space-y-6 custom-scrollbar">
                                    
                                    {commitDetails?.diffError && (
                                        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-3">
                                            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
                                            <div>
                                                <span className="font-bold block mb-1">Git Provider Notice</span>
                                                <span>{commitDetails.diffError}</span>
                                            </div>
                                        </div>
                                    )}

                                    {filteredFiles.length === 0 ? (
                                        <div className="text-center py-16 text-theme-text-disabled">
                                            {search ? (
                                                <p className="text-sm">No changes match "{search}"</p>
                                            ) : (
                                                <div className="space-y-2">
                                                    <div className="w-12 h-12 rounded-2xl bg-theme-border-primary/5 border border-theme-border-primary/10 flex items-center justify-center mx-auto text-theme-text-muted">
                                                        <FileDiff className="w-6 h-6" />
                                                    </div>
                                                    <p className="text-sm font-bold text-theme-text-muted">No files changed</p>
                                                    <p className="text-xs text-zinc-600">This commit does not contain textual file changes.</p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        filteredFiles.map((file, fileIdx) => {
                                            const isExpanded = isFileExpanded(file.filename);
                                            const hunks = parseUnifiedDiff(file.patch);
                                            const isBinary = !file.patch && (file.additions > 0 || file.deletions > 0 || file.status === 'added' || file.status === 'modified');
                                            const isRenamed = file.status === 'renamed' || Boolean(file.previous_filename);

                                            return (
                                                <div 
                                                    key={file.filename || fileIdx} 
                                                    id={`diff-file-${fileIdx}`}
                                                    className="bg-[#09090b] border border-white/[0.08] rounded-2xl overflow-hidden shadow-lg transition-all"
                                                >
                                                    {/* FILE HEADER */}
                                                    <div 
                                                        onClick={() => toggleFile(file.filename)}
                                                        className="px-4 py-3 bg-[#0d0d10] border-b border-white/[0.06] flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-white/[0.02] transition-colors"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <span className="text-theme-text-disabled font-mono text-xs">
                                                                {isExpanded ? <ChevronDown className="w-4 h-4 text-theme-text-muted" /> : <ChevronRight className="w-4 h-4 text-theme-text-muted" />}
                                                            </span>
                                                            <div className="shrink-0">
                                                                <TechIcon filename={file.filename} className="w-4 h-4" />
                                                            </div>
                                                            <div className="min-w-0 font-mono text-xs text-zinc-200">
                                                                {isRenamed ? (
                                                                    <div className="flex items-center gap-2 flex-wrap">
                                                                        <span className="text-theme-text-disabled line-through">{file.previous_filename}</span>
                                                                        <span className="text-theme-text-muted">→</span>
                                                                        <span className="font-bold text-theme-text-primary">{highlightText(file.filename)}</span>
                                                                    </div>
                                                                ) : (
                                                                    <span className="font-bold text-theme-text-primary">{highlightText(file.filename)}</span>
                                                                )}
                                                            </div>

                                                            {/* Status Badge */}
                                                            {file.status && (
                                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                                                                    file.status === 'added' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                                    file.status === 'removed' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                                                    file.status === 'renamed' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                                    'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                                                }`}>
                                                                    {file.status === 'removed' ? 'DELETED' : file.status === 'added' ? 'NEW FILE' : file.status}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* File Stats & Quick Actions */}
                                                        <div className="flex items-center gap-3 shrink-0" onClick={e => e.stopPropagation()}>
                                                            <div className="flex items-center gap-2 font-mono text-xs font-bold">
                                                                <span className="text-emerald-400">+{file.additions || 0}</span>
                                                                <span className="text-rose-400">-{file.deletions || 0}</span>
                                                            </div>
                                                            
                                                            <button 
                                                                onClick={() => copyToClipboard(file.filename, 'path')}
                                                                className="text-theme-text-disabled hover:text-theme-text-primary p-1 rounded hover:bg-theme-border-primary/5 transition-colors"
                                                                title="Copy file path"
                                                            >
                                                                {copiedPath === file.filename ? (
                                                                    <span className="text-emerald-400 text-[10px] font-sans font-bold flex items-center gap-1">
                                                                        <Check className="w-3 h-3" /> Copied
                                                                    </span>
                                                                ) : (
                                                                    <Copy className="w-3.5 h-3.5" />
                                                                )}
                                                            </button>

                                                            {file.blob_url && (
                                                                <a 
                                                                    href={file.blob_url}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="text-theme-text-disabled hover:text-theme-text-primary p-1 rounded hover:bg-theme-border-primary/5 transition-colors"
                                                                    title="View file at this commit on GitHub"
                                                                >
                                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* FILE DIFF BODY */}
                                                    {isExpanded && (
                                                        <div className="overflow-x-auto custom-scrollbar font-mono text-[12px] leading-relaxed">
                                                            {isBinary ? (
                                                                <div className="p-8 text-center bg-white/[0.01]">
                                                                    <Binary className="w-8 h-8 text-theme-text-disabled mx-auto mb-2" />
                                                                    <p className="text-sm font-semibold text-theme-text-secondary">Binary file changed</p>
                                                                    <p className="text-xs text-theme-text-disabled mt-1">No textual diff is available for this file.</p>
                                                                </div>
                                                            ) : hunks.length === 0 ? (
                                                                <div className="p-8 text-center bg-white/[0.01]">
                                                                    <p className="text-xs text-theme-text-disabled italic">No textual diff is available for this file.</p>
                                                                </div>
                                                            ) : (
                                                                <div className="divide-y divide-white/[0.03]">
                                                                    {hunks.map((hunk, hIdx) => (
                                                                        <div key={hIdx}>
                                                                            {/* HUNK HEADER */}
                                                                            <div className="bg-blue-950/20 text-blue-400/80 px-4 py-1.5 text-[11px] font-mono select-none flex items-center gap-2 border-y border-blue-500/10">
                                                                                <span className="font-bold">{hunk.header}</span>
                                                                                {hunk.info && <span className="text-theme-text-disabled font-sans italic">{hunk.info}</span>}
                                                                            </div>

                                                                            {/* HUNK LINES */}
                                                                            <div className="divide-y divide-white/[0.02]">
                                                                                {hunk.lines.map((line, lIdx) => {
                                                                                    const isAdd = line.type === 'add';
                                                                                    const isDel = line.type === 'del';
                                                                                    const isContext = line.type === 'context';
                                                                                    const isMeta = line.type === 'meta';

                                                                                    let rowBg = 'bg-transparent hover:bg-white/[0.02]';
                                                                                    let textCol = 'text-theme-text-secondary';
                                                                                    let marker = ' ';

                                                                                    if (isAdd) {
                                                                                        rowBg = 'bg-emerald-500/10 hover:bg-emerald-500/15';
                                                                                        textCol = 'text-emerald-300';
                                                                                        marker = '+';
                                                                                    } else if (isDel) {
                                                                                        rowBg = 'bg-rose-500/10 hover:bg-rose-500/15';
                                                                                        textCol = 'text-rose-300';
                                                                                        marker = '-';
                                                                                    } else if (isMeta) {
                                                                                        rowBg = 'bg-white/[0.02] text-theme-text-disabled italic';
                                                                                        textCol = 'text-theme-text-disabled';
                                                                                    }

                                                                                    return (
                                                                                        <div 
                                                                                            key={lIdx}
                                                                                            className={`flex items-start transition-colors ${rowBg}`}
                                                                                        >
                                                                                            {/* Line Numbers: Old and New */}
                                                                                            <div className="flex shrink-0 select-none text-[11px] text-zinc-600 bg-[#000000]/40 border-r border-white/[0.06] font-mono">
                                                                                                <span className="w-12 text-right pr-2 py-0.5">
                                                                                                    {line.oldNum ?? ''}
                                                                                                </span>
                                                                                                <span className="w-12 text-right pr-2 py-0.5 border-r border-white/[0.04]">
                                                                                                    {line.newNum ?? ''}
                                                                                                </span>
                                                                                            </div>

                                                                                            {/* Marker: + / - */}
                                                                                            <span className={`w-6 text-center select-none font-bold shrink-0 py-0.5 ${
                                                                                                isAdd ? 'text-emerald-400 font-bold' : isDel ? 'text-rose-400 font-bold' : 'text-zinc-600'
                                                                                            }`}>
                                                                                                {marker}
                                                                                            </span>

                                                                                            {/* Code Text Content */}
                                                                                            <div className={`flex-1 min-w-0 pr-4 py-0.5 whitespace-pre-wrap break-all ${textCol}`}>
                                                                                                {highlightText(line.content)}
                                                                                            </div>
                                                                                        </div>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CommitDiffDrawer;
