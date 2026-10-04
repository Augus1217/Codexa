import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../../Pages/auth/baseURL';
import CommitDiffDrawer from './CommitDiffDrawer';
import TechIcon from './TechIcon';
import DiagnosticianView from './DiagnosticianView';
import ContractVerdictsView from './ContractVerdictsView';
import AgentVerdictsView from './AgentVerdictsView';
import { 
    ShieldCheck, 
    ShieldAlert, 
    CheckCircle2, 
    AlertTriangle, 
    Clock, 
    User, 
    X, 
    ExternalLink, 
    FileText, 
    GitCommit, 
    RefreshCw, 
    Search, 
    Check, 
    AlertCircle, 
    HelpCircle,
    FileCode2,
    SlidersHorizontal,
    ChevronDown,
    ChevronRight,
    Sparkles,
    Flame,
    Scale,
    Shield,
    Eye,
    Gavel,
    Swords,
    Users,
    Activity,
    BarChart3,
    Info,
    Stethoscope,
    Crosshair,
    Lightbulb,
    ShieldBan,
    Repeat,
    Gauge,
    Wrench,
    Target,
    Bug,
    BookOpen,
    MoreVertical
} from 'lucide-react';

const PROCESSING_MESSAGES = [
    { text: "The Claimant is building the strongest case for your code...", icon: Shield },
    { text: "The Skeptic is putting your code through rigorous adversarial testing...", icon: Swords },
    { text: "The Judge is reviewing the evidence carefully...", icon: Gavel },
    { text: "The Diagnostician is performing root cause analysis...", icon: Stethoscope },
    { text: "Our AI agents are analyzing your commit history...", icon: GitCommit },
    { text: "Cross-referencing checkpoints against reality...", icon: Scale },
    { text: "Uncovering the ground truth of your implementation...", icon: Search },
    { text: "Brewing some coffee for the Judge... ☕", icon: Flame },
    { text: "Patience, your wait will be worth it! 🚀", icon: Sparkles }
];

const ProcessingView = ({ status }) => {
    const [msgIndex, setMsgIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setMsgIndex(prev => (prev + 1) % PROCESSING_MESSAGES.length);
        }, 3500);
        return () => clearInterval(timer);
    }, []);

    const CurrentIcon = PROCESSING_MESSAGES[msgIndex].icon;

    return (
        <div className="flex flex-col items-center justify-center h-full space-y-8 max-w-xl mx-auto text-center px-4">
            <div className="relative w-24 h-24 flex items-center justify-center">
                <div className="absolute inset-0 border-t-2 border-r-2 border-blue-200 rounded-full animate-[spin_3s_linear_infinite]" />
                <div className="absolute inset-2 border-b-2 border-l-2 border-purple-200 rounded-full animate-[spin_2s_linear_infinite_reverse]" />
                <div className="absolute inset-4 border-t-2 border-l-2 border-emerald-200 rounded-full animate-[spin_4s_linear_infinite]" />
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-200 relative z-10">
                    <Activity className="w-5 h-5 text-gray-700 animate-pulse" />
                </div>
            </div>

            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-sm font-bold tracking-widest uppercase">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    {status?.replace('_', ' ') || 'ANALYZING'}
                </div>

                <div className="h-24 w-full flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={msgIndex}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="flex flex-col items-center justify-center gap-3"
                        >
                            <CurrentIcon className="w-6 h-6 text-gray-500" />
                            <p className="text-base font-medium text-gray-700 w-[500px] max-w-full">
                                {PROCESSING_MESSAGES[msgIndex].text}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
            
            <div className="flex gap-1.5">
                {PROCESSING_MESSAGES.map((_, i) => (
                    <div 
                        key={i} 
                        className={`h-1 rounded-full transition-all duration-500 ${
                            i === msgIndex ? 'w-4 bg-blue-500' : 'w-1.5 bg-gray-100'
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};

const VerificationReportView = ({ submissionId, issueId, projectId, onClose, onResubmit }) => {
    const [submissionData, setSubmissionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCommitSha, setSelectedCommitSha] = useState(null);
    const [activeTab, setActiveTab] = useState('checkpoints'); // 'checkpoints' | 'agents' | 'diagnostician' | 'audit_passes' | 'raw_evidence'
    const [expandedCheckpoints, setExpandedCheckpoints] = useState(new Set());
    const [justification, setJustification] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const formatTextWithHighlights = (text) => {
        if (!text || typeof text !== 'string') return text;
        const highlightRegex = /\b([0-9a-f]{7,40})\b|\b([a-zA-Z0-9_-]+\.(?:md|js|jsx|ts|tsx|json|yml|yaml|css|html|sol|go|py|rs|c|cpp|h|java))\b/gi;
        const parts = text.split(highlightRegex);
        
        return parts.map((part, i) => {
            // The split array will contain: [text, match1, match2, text, match1, match2...]
            // Because of the two capture groups, if one matches, the other is undefined.
            // But we just want to highlight any truthy matched part that isn't the raw text chunk.
            if (i % 3 !== 0 && part) {
                return (
                    <span key={i} className="inline-block bg-white border border-gray-200 rounded-[6px] px-2 py-0.5 mx-1 font-mono text-[0.9em] text-gray-900 font-bold shadow-sm align-baseline tracking-tight">
                        {part}
                    </span>
                );
            }
            if (i % 3 === 0) {
                return part;
            }
            return null;
        });
    };

    useEffect(() => {
        if (submissionId && issueId) {
            fetchSubmissionDetails();
        }
    }, [submissionId, issueId]);

    // Polling for real-time updates while in-progress
    useEffect(() => {
        let intervalId;
        const status = submissionData?.submission?.status;
        if (status === 'QUEUED' || status === 'COLLECTING_EVIDENCE' || status === 'ANALYZING') {
            intervalId = setInterval(() => {
                fetchSubmissionDetails(true);
            }, 3000);
        }
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [submissionData?.submission?.status, submissionId, issueId]);

    const fetchSubmissionDetails = async (silent = false) => {
        if (!silent) {
            setLoading(true);
            setError(null);
        }
        try {
            const res = await axios.get(`${BASE_URL}/issues/${issueId}/evidence/${submissionId}`, { withCredentials: true });
            if (res.data?.success) {
                setSubmissionData(res.data);
            } else if (!silent) {
                setError(res.data?.error || "Failed to load verification report");
            }
        } catch (err) {
            if (!silent) {
                console.error("Failed to load verification report:", err);
                setError(err.response?.data?.error || "Failed to fetch verification report");
            }
        } finally {
            if (!silent) setLoading(false);
        }
    };

    const submission = submissionData?.submission;
    const result = submissionData?.verificationResult;

    const handleManualResolve = async (status) => {
        try {
            const noteText = justification.trim() || `Manually marked as ${status} by human reviewer.`;
            const res = await axios.post(
                `${BASE_URL}/issues/${issueId}/evidence/${submissionId}/resolve`,
                { status, note: noteText },
                { withCredentials: true }
            );
            if (res.data?.success) {
                setJustification('');
                fetchSubmissionDetails();
                if (onResubmit) onResubmit();
            }
        } catch (err) {
            console.error("Failed to manually resolve:", err);
            setError(err.response?.data?.error || "Failed to resolve submission manually");
        }
    };

    const toggleCheckpoint = (idx) => {
        setExpandedCheckpoints(prev => {
            const next = new Set(prev);
            
            // Determine grid columns based on current window width (matches Tailwind breakpoints)
            let cols = 1;
            if (window.innerWidth >= 1280) cols = 3; // xl:grid-cols-3
            else if (window.innerWidth >= 768) cols = 2; // md:grid-cols-2
            
            const rowIndex = Math.floor(idx / cols);
            const rowStartIndex = rowIndex * cols;
            const maxLen = result?.checkpointVerdicts?.length || 0;
            const rowEndIndex = Math.min(rowStartIndex + cols, maxLen);
            
            const isCurrentlyExpanded = next.has(idx);
            
            // Toggle the entire row together so they align vertically
            for (let i = rowStartIndex; i < rowEndIndex; i++) {
                if (isCurrentlyExpanded) {
                    next.delete(i);
                } else {
                    next.add(i);
                }
            }
            return next;
        });
    };

    // ─── Badge Renderers ─────────────────────────────────────────────

    const getVerdictBadge = (status, verdict) => {
        const effectiveStatus = verdict || status;
        switch (effectiveStatus) {
            case 'Verified':
            case 'VERIFIED':
                return (
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verified</span>
                    </span>
                );
            case 'PARTIALLY_VERIFIED':
                return (
                    <span className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Partially Verified</span>
                    </span>
                );
            case 'Needs Human Review':
            case 'NEEDS_HUMAN_REVIEW':
            case 'NEEDS_REVIEW':
                return (
                    <span className="bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <HelpCircle className="w-4 h-4" />
                        <span>Needs Human Review</span>
                    </span>
                );
            case 'Rejected':
            case 'NOT_VERIFIED':
            case 'FAILED':
                return (
                    <span className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <AlertCircle className="w-4 h-4" />
                        <span>{effectiveStatus === 'Rejected' ? 'Rejected' : 'Not Verified'}</span>
                    </span>
                );
            case 'ANALYZING':
            case 'COLLECTING_EVIDENCE':
            case 'QUEUED':
                return (
                    <span className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{status?.replace('_', ' ')}...</span>
                    </span>
                );
            default:
                return (
                    <span className="bg-gray-100 text-gray-600 border border-gray-200 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider">
                        {status || 'Unknown'}
                    </span>
                );
        }
    };

    const getCheckpointStatusBadge = (status) => {
        switch (status) {
            case 'VERIFIED':
                return <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[12px] font-bold">VERIFIED</span>;
            case 'PARTIALLY_VERIFIED':
                return <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[12px] font-bold">PARTIAL</span>;
            case 'NOT_ADDRESSED':
                return <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-[12px] font-bold">NOT ADDRESSED</span>;
            case 'NEEDS_HUMAN_REVIEW':
                return <span className="text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded text-[12px] font-bold">NEEDS REVIEW</span>;
            default:
                return <span className="text-gray-600 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded text-[12px] font-bold">{status || 'UNVERIFIABLE'}</span>;
        }
    };

    const getAgentStatusBadge = (status, agentType) => {
        if (!status) return null;
        
        const formattedStatus = status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
        
        if (agentType === 'claimant') {
            if (status === 'all_satisfied') {
                return <span className="px-3 py-1 rounded-full text-[12px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-300 shadow-sm flex items-center gap-1.5 shrink-0"><CheckCircle2 className="w-3.5 h-3.5" /> {formattedStatus}</span>;
            }
            return <span className="px-3 py-1 rounded-full text-[12px] font-extrabold text-amber-800 bg-amber-100 border border-amber-300 shadow-sm flex items-center gap-1.5 shrink-0"><AlertCircle className="w-3.5 h-3.5" /> {formattedStatus}</span>;
        } else {
            if (status === 'no_disputes') {
                return <span className="px-3 py-1 rounded-full text-[12px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-300 shadow-sm flex items-center gap-1.5 shrink-0"><CheckCircle2 className="w-3.5 h-3.5" /> {formattedStatus}</span>;
            }
            return <span className="px-3 py-1 rounded-full text-[12px] font-extrabold text-rose-800 bg-rose-100 border border-rose-300 shadow-sm flex items-center gap-1.5 shrink-0"><AlertCircle className="w-3.5 h-3.5" /> {formattedStatus}</span>;
        }
    };

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case 'CRITICAL': case 'Required':
                return <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-[11px] font-bold uppercase">Critical</span>;
            case 'HIGH':
                return <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-bold uppercase">High</span>;
            case 'Suggested': case 'OPTIONAL':
                return <span className="text-gray-600 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded text-[11px] font-bold uppercase">Optional</span>;
            default:
                return <span className="text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-[11px] font-bold uppercase">Normal</span>;
        }
    };

    const getJudgeDecisionBadge = (decision) => {
        switch (decision) {
            case 'Satisfied':
                return <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-bold">✓ Satisfied</span>;
            case 'Not Satisfied':
                return <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-[11px] font-bold">✗ Not Satisfied</span>;
            case 'Uncertain':
                return <span className="text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded text-[11px] font-bold">? Uncertain</span>;
            default:
                return <span className="text-gray-600 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded text-[11px] font-bold">—</span>;
        }
    };

    // ─── Evidence References Renderer ────────────────────────────────

    const renderEvidenceRefs = (refs, color = 'zinc') => {
        if (!refs || refs.length === 0) return null;
        const colorClasses = {
            emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            rose: 'bg-rose-50 text-rose-700 border-rose-200',
            blue: 'bg-blue-50 text-blue-700 border-blue-200',
            zinc: 'bg-gray-50 text-gray-700 border-gray-200'
        };
        return (
            <div className="flex flex-wrap items-center gap-1.5">
                {refs.map((ref, idx) => {
                    const label = typeof ref === 'string' ? ref : `${ref.reference}${ref.location ? ':' + ref.location : ''}`;
                    return (
                        <span key={idx} className={`px-2 py-0.5 rounded font-mono text-[12px] border inline-flex items-center gap-1 ${colorClasses[color]}`}>
                            <FileCode2 className="w-3 h-3" />
                            <span className="truncate max-w-[200px]">{label}</span>
                        </span>
                    );
                })}
            </div>
        );
    };

    // Check if this is a three-agent result
    const isThreeAgent = !!(result?.claimantAnalysis || result?.skepticAnalysis || result?.judgeVerdict);

    // ─── Agent Status Indicators ────────────────────────────────────

    const renderAgentStatusPipeline = () => {
        if (!result?.agentObservability || result.agentObservability.length === 0) return null;
        const agents = result.agentObservability;
        const getAgentStatus = (name) => agents.find(a => a.agent === name);
        const claimant = getAgentStatus('claimant');
        const skeptic = getAgentStatus('skeptic');
        const judge = getAgentStatus('judge');
        const diagnostician = getAgentStatus('diagnostician');

        const AgentPill = ({ label, icon: Icon, data, color }) => {
            if (!data) return (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-500 text-[12px] font-medium">
                    <Icon className="w-3.5 h-3.5" /> {label} <span className="text-gray-400">—</span>
                </div>
            );
            const borderColor = data.success ? (color === 'emerald' ? 'border-emerald-200' : color === 'rose' ? 'border-rose-200' : color === 'purple' ? 'border-purple-200' : 'border-blue-200') : 'border-red-500/30';
            const textColor = data.success ? (color === 'emerald' ? 'text-emerald-700' : color === 'rose' ? 'text-rose-700' : color === 'purple' ? 'text-purple-700' : 'text-blue-700') : 'text-red-400';
            return (
                <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-50 border ${borderColor} text-[12px] font-medium`}>
                    <Icon className={`w-3.5 h-3.5 ${textColor}`} />
                    <span className={textColor}>{label}</span>
                    {data.success ? (
                        <Check className="w-3 h-3 text-emerald-700" />
                    ) : (
                        <AlertCircle className="w-3 h-3 text-red-400" />
                    )}
                    {data.durationMs > 0 && <span className="text-gray-500 font-mono">{(data.durationMs / 1000).toFixed(1)}s</span>}
                </div>
            );
        };

        return (
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
                <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mr-1">Agent Pipeline:</span>
                <AgentPill label="Claimant" icon={Shield} data={claimant} color="emerald" />
                <span className="text-gray-400">+</span>
                <AgentPill label="Skeptic" icon={Swords} data={skeptic} color="rose" />
                <span className="text-gray-400">→</span>
                <AgentPill label="Judge" icon={Gavel} data={judge} color="blue" />
                <span className="text-gray-400">→</span>
                <AgentPill label="Diagnostician" icon={Stethoscope} data={diagnostician} color="purple" />
            </div>
        );
    };

    const isProcessing = submission?.status === 'QUEUED' || submission?.status === 'COLLECTING_EVIDENCE' || submission?.status === 'ANALYZING';

    return (
        <div className="fixed inset-0 z-[115] flex items-center justify-center bg-gray-900/40 backdrop-blur-none p-3 sm:p-6 font-sans animate-fade-in" onClick={onClose}>
            <div 
                className="w-[90vw] h-[90vh] bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-gray-800"
                onClick={e => e.stopPropagation()}
            >
                {/* 1. TOP HEADER */}
                <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-900 shrink-0">
                            <Scale className="w-5 h-5 text-gray-800" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-bold text-gray-900 tracking-tight truncate">Adversarial Verification Report</h2>
                                {submission?.contractVersion && (
                                    <span className="text-sm font-mono font-bold text-gray-600 bg-gray-50 px-2 py-0.5 rounded">
                                        Contract v{submission.contractVersion}
                                    </span>
                                )}
                            </div>

                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button onClick={fetchSubmissionDetails} className="text-gray-600 hover:text-gray-900 p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-sm inline-flex items-center gap-1 font-medium" title="Refresh verification status">
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <button onClick={onClose} className="text-gray-600 hover:text-gray-900 p-1.5 rounded-lg hover:bg-gray-100 transition-colors" title="Close report">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* 2. BODY CONTENT */}
                {loading ? (
                    <div className="flex-1 p-8 space-y-6 animate-pulse overflow-y-auto scrollbar-none">
                        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 h-36"></div>
                        <div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} as={motion.div} className="space-y-4">
                            <div className="h-28 bg-gray-50 rounded-2xl border border-gray-200"></div>
                            <div className="h-28 bg-gray-50 rounded-2xl border border-gray-200"></div>
                        </div>
                    </div>
                ) : error ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
                        <AlertTriangle className="w-12 h-12 text-red-400 mb-3" />
                        <h3 className="text-base font-bold text-gray-900 mb-1">Failed to load report</h3>
                        <p className="text-sm text-gray-600 mb-6">{error}</p>
                        <button onClick={fetchSubmissionDetails} className="bg-gray-900 hover:bg-gray-800 text-theme-text-primary font-bold px-5 py-2 rounded-xl text-sm">Retry</button>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto scrollbar-none scrollbar-hidden">
                        
                        {/* 2.1 VERDICT SUMMARY BANNER */}
                        <div className="p-6 border-b border-gray-200 bg-white shrink-0">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-8">
                                
                                {/* Left Side: Verdict, Summary, Agent Pipeline */}
                                <div className="space-y-6 flex-1 min-w-0">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            {getVerdictBadge(result?.status || submission?.status, result?.verdict)}
                                            {result?.confidence !== undefined && (
                                                <span className="text-sm font-mono text-gray-600">
                                                    {Math.round(result.confidence * 100)}% Confidence
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[15px] text-gray-800 font-medium leading-relaxed max-w-2xl pt-1">
                                            {result?.summary || submission?.verdictSummary?.summary || "Verification is currently processing."}
                                        </p>
                                    </div>
                                    
                                    {/* Agent Pipeline Status */}
                                    {isThreeAgent && renderAgentStatusPipeline()}
                                </div>

                                {/* Right Side: Stats Pill, Submitter, Commits */}
                                <div className="flex flex-col items-end gap-5 shrink-0">
                                    
                                    {/* Stats Pill */}
                                    {result?.stats && (
                                        <div className="flex flex-col items-end font-mono text-sm text-gray-600">
                                            {result?.confidenceReason && (
                                                <div className="relative group/info flex justify-end w-full mb-1">
                                                    <Info className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help transition-colors" />
                                                    <div className="absolute right-0 top-full mt-2 w-72 p-3 bg-white border border-gray-200 rounded-lg shadow-xl opacity-0 invisible group-hover/info:opacity-100 group-hover/info:visible transition-all z-50 text-sm text-gray-700 italic font-sans normal-case text-left">
                                                        {result.confidenceReason}
                                                    </div>
                                                </div>
                                            )}
                                            <div className="text-[15px] font-bold text-gray-900 tracking-wide mb-1">
                                                {result.stats.verifiedCount} / {result.stats.totalCheckpoints} Verified
                                            </div>
                                            <div className="flex items-center justify-end gap-2 text-[12px]">
                                                {result.stats.partialCount > 0 && <span className="text-amber-700">{result.stats.partialCount} partial</span>}
                                                {result.stats.notAddressedCount > 0 && <span className="text-rose-700">{result.stats.notAddressedCount} unaddressed</span>}
                                                {result.stats.needsReviewCount > 0 && <span className="text-purple-700">{result.stats.needsReviewCount} review</span>}
                                            </div>
                                        </div>
                                    )}

                                    {/* Submitter & Commit Badges (Right Aligned) */}
                                    <div className="flex flex-col items-end gap-2 text-sm text-gray-600 border-t border-gray-100 pt-3 min-w-[250px]">
                                        <div className="flex items-center gap-1.5 text-[12px] text-gray-500">
                                            <span>Submitted by</span>
                                            <span className="font-semibold text-gray-800">
                                                {submission?.submittedBy?.firstName} {submission?.submittedBy?.lastName}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[12px] text-gray-400">
                                            <Clock className="w-3 h-3" />
                                            <span>{new Date(submission?.createdAt).toLocaleString()}</span>
                                            {result?.verificationRunId && (
                                                <>
                                                    <span>•</span>
                                                    <span className="font-mono">Run: {result.verificationRunId.substring(0, 8)}</span>
                                                </>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 flex-wrap justify-end mt-2">
                                            <span className="text-[12px] text-gray-500 font-semibold mr-1">Evidence Commits:</span>
                                            {(submission?.artifacts || []).map((art, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => setSelectedCommitSha(art.sha)}
                                                    className="px-2 py-0.5 rounded font-mono text-[11px] bg-gray-50 hover:bg-gray-100 text-gray-700 hover:text-gray-900 border border-gray-200 transition-colors inline-flex items-center gap-1"
                                                    title="Inspect complete commit diff"
                                                >
                                                    <GitCommit className="w-2.5 h-2.5 text-gray-500" />
                                                    <span>{art.sha.substring(0, 7)}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {submission?.notes && (
                                <div className="mt-5 p-3 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-700 italic">
                                    <span className="font-semibold text-gray-600 not-italic block mb-0.5">Developer Submission Claim:</span>
                                    "{submission.notes}"
                                </div>
                            )}
                        </div>

                        {/* 2.2 TAB NAVIGATION */}
                        {!isProcessing && (
                        <div className="px-6 border-b border-gray-200 bg-white flex items-center gap-8 shrink-0 overflow-x-auto relative custom-scrollbar">
                            {[
                                { id: 'checkpoints', label: `Contract Verdicts (${result?.checkpointVerdicts?.length || 0})`, icon: Scale },
                                isThreeAgent && { id: 'agents', label: 'Agent Verdicts', icon: Users },
                                result?.diagnosticianAnalysis && { id: 'diagnostician', label: 'Diagnostician', icon: Stethoscope },
                                { id: 'raw_evidence', label: 'Raw Evidence', icon: FileCode2 },
                                { id: 'audit_passes', label: isThreeAgent ? 'Observability' : 'Multi-Pass Signals' }
                            ].filter(Boolean).map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`relative py-4 text-[13px] font-bold transition-colors whitespace-nowrap outline-none flex items-center gap-1.5 ${
                                        activeTab === tab.id ? 'text-[#0f172a]' : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    {tab.icon && <tab.icon className="w-4 h-4" />}
                                    {tab.label}
                                    
                                    {activeTab === tab.id && (
                                        <motion.div
                                            layoutId="activeTabSlider"
                                            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0f172a]"
                                            initial={false}
                                            transition={{ type: "spring", stiffness: 500, damping: 35 }}
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                        )}

                        {/* 2.3 MAIN TAB PANELS OR LOADING */}
                        <div className={`flex-1 flex flex-col bg-white shrink-0 ${['diagnostician', 'audit_passes', 'checkpoints', 'agents'].includes(activeTab) ? '' : 'p-6'}`}>
                            {isProcessing ? (
                                <ProcessingView status={submission?.status} />
                            ) : (
                            <AnimatePresence mode="wait">
                            
                            {activeTab === 'checkpoints' && (
                                <ContractVerdictsView result={result} setActiveTab={setActiveTab} />
                            )}

                            {/* TAB: CHECKPOINT VERDICTS (legacy-compatible) */}


                            {/* TAB: AGENT VERDICTS */}
                            {activeTab === 'agents' && (
                                <AgentVerdictsView result={result} setActiveTab={setActiveTab} />
                            )}
                            {/* TAB: DIAGNOSTICIAN ANALYSIS */}
                            {activeTab === 'diagnostician' && result?.diagnosticianAnalysis && (
                                <DiagnosticianView diag={result.diagnosticianAnalysis} result={result} />
                            )}

                            {/* TAB: RAW EVIDENCE INSPECTOR */}
                            {activeTab === 'raw_evidence' && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
                                    className="flex flex-col md:flex-row gap-4 h-full"
                                >
                                    {/* Pane A: Submitted Evidence */}
                                    <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col h-[500px]">
                                        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 shrink-0">
                                            <h3 className="text-[15px] font-bold text-gray-900 flex items-center gap-2">
                                                <GitCommit className="w-4 h-4 text-gray-600" />
                                                Pane A: Submitted Evidence
                                            </h3>
                                            <p className="text-[11px] text-gray-500 mt-0.5">Ground truth from what the user actually submitted</p>
                                        </div>
                                        <div className="flex-1 overflow-y-auto scrollbar-none p-4 space-y-3 custom-scrollbar">
                                            {(!submission?.evidencePackage?.commits || submission.evidencePackage.commits.length === 0) ? (
                                                <div className="text-center py-8 text-gray-500 text-sm border border-dashed border-gray-200 rounded-lg">
                                                    No commits found in the submission package.
                                                </div>
                                            ) : (
                                                submission.evidencePackage.commits.map((commit, idx) => (
                                                    <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                                                        <div className="px-3 py-2.5 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                                                            <div className="flex items-center gap-2 min-w-0">
                                                                <span className="font-mono text-sm text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">{commit.sha.substring(0, 7)}</span>
                                                                <span className="text-sm text-gray-900 truncate font-medium">{commit.message?.split('\n')[0]}</span>
                                                            </div>
                                                            <div className="text-[11px] text-gray-500 shrink-0 ml-2">
                                                                {commit.author?.name} • {new Date(commit.date).toLocaleDateString()}
                                                            </div>
                                                        </div>
                                                        <div className="p-3 space-y-2">
                                                            {(!commit.files || commit.files.length === 0) ? (
                                                                <div className="text-[12px] text-gray-500 italic">No file changes detected in this commit.</div>
                                                            ) : (
                                                                commit.files.map((file, fIdx) => (
                                                                    <div key={fIdx} className="border border-gray-200 rounded bg-gray-50 overflow-hidden">
                                                                        <div className="flex items-center justify-between px-3 py-1.5 bg-gray-50 border-b border-gray-200">
                                                                            <span className="font-mono text-[11px] text-gray-700 truncate">{file.filename}</span>
                                                                            <div className="flex items-center gap-2 text-[11px] font-mono shrink-0">
                                                                                <span className="text-emerald-700">+{file.additions}</span>
                                                                                <span className="text-rose-700">-{file.deletions}</span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="p-2 overflow-x-auto custom-scrollbar">
                                                                            <pre className="text-[11px] font-mono leading-relaxed">
                                                                                {file.patch ? file.patch.split('\n').map((line, lIdx) => (
                                                                                    <div key={lIdx} className={`${line.startsWith('+') ? 'text-emerald-700 bg-emerald-50' : line.startsWith('-') ? 'text-rose-700 bg-rose-50' : 'text-gray-500'}`}>
                                                                                        {line}
                                                                                    </div>
                                                                                )) : <span className="text-gray-400 italic">Diff not available</span>}
                                                                            </pre>
                                                                        </div>
                                                                    </div>
                                                                ))
                                                            )}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>

                                    {/* Pane B: What the Pipeline Received */}
                                    <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col h-[500px]">
                                        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 shrink-0">
                                            <h3 className="text-[15px] font-bold text-gray-900 flex items-center gap-2">
                                                <Activity className="w-4 h-4 text-emerald-700" />
                                                Pane B: What the Pipeline Received
                                            </h3>
                                            <p className="text-[11px] text-gray-500 mt-0.5">The exact context facts passed to the LLM agents</p>
                                        </div>
                                        <div className="flex-1 overflow-y-auto scrollbar-none p-4 custom-scrollbar">
                                            {(!result?.evidenceFacts && !result?.rawAgentPayload) ? (
                                                <div className="text-center py-8 text-gray-500 text-sm border border-dashed border-gray-200 rounded-lg">
                                                    No pipeline context was extracted or recorded.
                                                </div>
                                            ) : (
                                                <div className="space-y-4">
                                                    {result.rawAgentPayload && (
                                                        <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden">
                                                            <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
                                                                <h4 className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Exact LLM Payload (Raw Evidence)</h4>
                                                            </div>
                                                            <div className="p-3">
                                                                <pre className="text-[11px] text-gray-700 font-mono whitespace-pre-wrap break-all custom-scrollbar overflow-x-auto max-h-[300px]">
                                                                    {JSON.stringify(result.rawAgentPayload, null, 2)}
                                                                </pre>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {result.evidenceFacts && Object.keys(result.evidenceFacts).length > 0 && (
                                                        <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden">
                                                            <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
                                                                <h4 className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">Deterministic Facts</h4>
                                                            </div>
                                                            <div className="p-3">
                                                                <pre className="text-[11px] text-gray-700 font-mono whitespace-pre-wrap break-all">
                                                                    {JSON.stringify(result.evidenceFacts, null, 2)}
                                                                </pre>
                                                            </div>
                                                        </div>
                                                    )}
                                                    
                                                    {result.diffHandling && (
                                                        <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden">
                                                            <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
                                                                <h4 className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">Large Diff Handling</h4>
                                                            </div>
                                                            <div className="p-3">
                                                                <pre className="text-[11px] text-gray-700 font-mono whitespace-pre-wrap break-all">
                                                                    {JSON.stringify(result.diffHandling, null, 2)}
                                                                </pre>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                            
                            {/* TAB: OBSERVABILITY / MULTI-PASS AUDIT SIGNALS */}

                            {activeTab === 'audit_passes' && (
                                <div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} as={motion.div} className="w-full mx-auto pb-32 px-6 sm:px-10 pt-4">
                                    
                                    {/* Section 1: Verification Quality Metrics */}
                                    {result?.qualityMetrics && (
                                        <div className="mb-16">
                                            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-200">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                                                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                                                </div>
                                                <h3 className="text-lg font-bold text-gray-900 tracking-tight">System Telemetry & Quality</h3>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10">
                                                {[
                                                    { label: 'Claimant Satisfied', value: result.qualityMetrics.claimant_contract_items_satisfied, color: 'text-emerald-600' },
                                                    { label: 'Skeptic Disputed', value: result.qualityMetrics.skeptic_contract_items_disputed, color: 'text-rose-600' },
                                                    { label: 'Judge Verified', value: result.qualityMetrics.judge_items_verified, color: 'text-blue-600' },
                                                    { label: 'Judge Rejected', value: result.qualityMetrics.judge_items_rejected, color: 'text-rose-600' },
                                                    { label: 'Judge Uncertain', value: result.qualityMetrics.judge_items_uncertain, color: 'text-purple-600' },
                                                    { label: 'Agreement Rate', value: `${Math.round((result.qualityMetrics.claimant_skeptic_agreement_rate || 0) * 100)}%`, color: 'text-gray-900' },
                                                    { label: 'Blocking Issues', value: result.qualityMetrics.number_of_blocking_issues, color: 'text-amber-600' },
                                                    { label: 'Agent Failures', value: result.qualityMetrics.agent_failure_count, color: 'text-gray-400' }
                                                ].map((metric, idx) => (
                                                    <div key={idx} className="flex flex-col">
                                                        <span className="text-[12px] font-semibold text-gray-500 uppercase tracking-wider mb-2">{metric.label}</span>
                                                        <span className={`text-3xl font-light tracking-tight font-mono ${metric.color}`}>
                                                            {metric.value}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Section 2: Agent Diagnostic Passes */}
                                    <div>
                                        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-200">
                                            <div className="w-8 h-8 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                                                <Activity className="w-4 h-4 text-gray-600" />
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 tracking-tight">Signal Analysis</h3>
                                        </div>
                                        
                                        <div className="space-y-6">
                                            {[
                                                { 
                                                    id: 'intent', title: 'Intent Match', 
                                                    status: result?.pass1_intent?.status || 'EVALUATED', 
                                                    desc: result?.pass1_intent?.reason || 'Evaluated.',
                                                    isGood: result?.pass1_intent?.status === 'PASSED'
                                                },
                                                { 
                                                    id: 'adversarial', title: 'Adversarial Review', 
                                                    status: result?.pass3_adversarial?.skepticAgrees ? 'Skeptic Concurred' : 'Challenges Raised', 
                                                    desc: result?.pass3_adversarial?.skepticReasoning || 'Checked.',
                                                    isGood: result?.pass3_adversarial?.skepticAgrees
                                                },
                                                { 
                                                    id: 'test', title: 'Test Reality', 
                                                    status: result?.pass4_testReality?.meaningfulTestFound ? 'Tests Found' : 'No Test Proof', 
                                                    desc: result?.pass4_testReality?.details || 'Analyzed.',
                                                    isGood: result?.pass4_testReality?.meaningfulTestFound
                                                },
                                                { 
                                                    id: 'consistency', title: 'Claim Consistency', 
                                                    status: result?.pass5_consistency?.claimMatchesDiff ? 'Consistent' : 'Inconsistencies', 
                                                    desc: result?.pass5_consistency?.notes || 'Compared.',
                                                    isGood: result?.pass5_consistency?.claimMatchesDiff
                                                }
                                            ].map((pass, idx) => (
                                                <div key={idx} className="flex flex-col sm:flex-row gap-2 sm:gap-6 group">
                                                    <div className="sm:w-48 shrink-0 py-1 flex items-center sm:items-start sm:flex-col justify-between sm:justify-start">
                                                        <span className="text-[13px] font-bold text-gray-900 block sm:mb-1.5">{pass.title}</span>
                                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                                                            pass.isGood ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-600 border-gray-200'
                                                        }`}>
                                                            {pass.status}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1 py-1">
                                                        <p className="text-[14px] text-gray-600 leading-relaxed">
                                                            {pass.desc}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Pipeline info */}
                                    {result?.pipelineDurationMs && (
                                        <div className="mt-16 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-gray-400 font-mono">
                                            <span>Pipeline execution: {(result.pipelineDurationMs / 1000).toFixed(2)}s</span>
                                            {result.modelVersions && <span className="truncate">Models: {Object.values(result.modelVersions).join(', ')}</span>}
                                        </div>
                                    )}
                                </div>
                            )}
                            </AnimatePresence>
                            )}
                        </div>

                        {/* 2.4 FOOTER ACTIONS */}
                        <div className="flex flex-col border-t border-gray-200 bg-white shrink-0">
                            {(submission?.status === 'NEEDS_HUMAN_REVIEW' || submission?.status === 'NEEDS_REVIEW') && (
                                <div className="p-4 border-b border-gray-200 bg-purple-50">
                                    <label className="block text-sm font-bold text-purple-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                        <HelpCircle className="w-4 h-4" /> Human Review Required
                                    </label>
                                    <textarea
                                        value={justification}
                                        onChange={(e) => setJustification(e.target.value)}
                                        placeholder="Provide justification for approval or rejection..."
                                        className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 text-[15px] focus:outline-none focus:border-purple-500/50 transition-colors min-h-[60px] resize-y mb-3"
                                    />
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleManualResolve('FAILED')}
                                            disabled={!justification.trim()}
                                            className="bg-rose-50 hover:bg-rose-500/20 text-rose-700 font-bold px-4 py-2 rounded-xl text-sm transition-colors border border-rose-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Reject Submission
                                        </button>
                                        <button
                                            onClick={() => handleManualResolve('VERIFIED')}
                                            disabled={!justification.trim()}
                                            className="bg-emerald-50 hover:bg-emerald-500/20 text-emerald-700 font-bold px-4 py-2 rounded-xl text-sm transition-colors border border-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Approve Submission
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="p-4 flex items-center justify-between gap-3">
                                <div className="text-sm text-gray-500 font-mono">
                                    {isThreeAgent ? (result?.diagnosticianAnalysis ? 'Four-agent adversarial verification with engineering diagnosis' : 'Three-agent adversarial verification') : 'Evaluated on immutable code version'}
                                    {result?.verificationRunId && ` • ${result.verificationRunId.substring(0, 8)}`}
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    {(submission?.status === 'FAILED' || submission?.status === 'QUEUED' || submission?.status === 'ANALYZING' || onResubmit) && (
                                        <div className="relative">
                                            <button
                                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                                className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors border border-transparent hover:border-gray-200 focus:outline-none flex items-center justify-center"
                                                title="More actions"
                                            >
                                                <MoreVertical className="w-5 h-5" />
                                            </button>
                                            
                                            <AnimatePresence>
                                                {isMenuOpen && (
                                                    <>
                                                        <div 
                                                            className="fixed inset-0 z-[110]" 
                                                            onClick={() => setIsMenuOpen(false)}
                                                        />
                                                        <motion.div
                                                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                            transition={{ duration: 0.15 }}
                                                            className="absolute bottom-full right-0 mb-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-[120]"
                                                        >
                                                            <div className="py-1">
                                                                {(submission?.status === 'FAILED' || submission?.status === 'QUEUED' || submission?.status === 'ANALYZING') && (
                                                                    <>
                                                                        <button
                                                                            onClick={() => { handleManualResolve('VERIFIED'); setIsMenuOpen(false); }}
                                                                            className="w-full text-left px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition-colors flex items-center gap-2"
                                                                        >
                                                                            <CheckCircle2 className="w-4 h-4" /> Force Verify
                                                                        </button>
                                                                        <button
                                                                            onClick={() => { handleManualResolve('FAILED'); setIsMenuOpen(false); }}
                                                                            className="w-full text-left px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors flex items-center gap-2"
                                                                        >
                                                                            <X className="w-4 h-4" /> Force Reject
                                                                        </button>
                                                                    </>
                                                                )}
                                                                {onResubmit && (
                                                                    <button
                                                                        onClick={() => { onResubmit(); setIsMenuOpen(false); }}
                                                                        className="w-full text-left px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2 border-t border-gray-100"
                                                                    >
                                                                        <RefreshCw className="w-4 h-4" /> Submit Additional Evidence
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    </>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                <button
                                    onClick={onClose}
                                    className="bg-gray-900 hover:bg-gray-800 text-theme-text-primary font-bold px-5 py-2 rounded-xl text-sm transition-colors"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    </div>
                    </div>
                )}
            </div>

            {/* Commit Diff Modal */}
            {selectedCommitSha && projectId && (
                <CommitDiffDrawer
                    sha={selectedCommitSha}
                    projectId={projectId}
                    onClose={() => setSelectedCommitSha(null)}
                />
            )}
        </div>
    );
};

export default VerificationReportView;
