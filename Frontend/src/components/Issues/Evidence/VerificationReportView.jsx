import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../Pages/auth/baseURL';
import CommitDiffDrawer from './CommitDiffDrawer';
import TechIcon from './TechIcon';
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
    Info
} from 'lucide-react';

const VerificationReportView = ({ submissionId, issueId, projectId, onClose, onResubmit }) => {
    const [submissionData, setSubmissionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCommitSha, setSelectedCommitSha] = useState(null);
    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'checkpoints' | 'agents' | 'audit_passes'
    const [expandedCheckpoints, setExpandedCheckpoints] = useState(new Set());
    const [justification, setJustification] = useState('');

    useEffect(() => {
        if (submissionId && issueId) {
            fetchSubmissionDetails();
        }
    }, [submissionId, issueId]);

    const fetchSubmissionDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(`${BASE_URL}/issues/${issueId}/evidence/${submissionId}`, { withCredentials: true });
            if (res.data?.success) {
                setSubmissionData(res.data);
            } else {
                setError(res.data?.error || "Failed to load verification report");
            }
        } catch (err) {
            console.error("Failed to load verification report:", err);
            setError(err.response?.data?.error || "Failed to fetch verification report");
        } finally {
            setLoading(false);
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
            if (next.has(idx)) next.delete(idx); else next.add(idx);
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
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(16,185,129,0.15)]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verified</span>
                    </span>
                );
            case 'PARTIALLY_VERIFIED':
                return (
                    <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(245,158,11,0.15)]">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Partially Verified</span>
                    </span>
                );
            case 'Needs Human Review':
            case 'NEEDS_HUMAN_REVIEW':
            case 'NEEDS_REVIEW':
                return (
                    <span className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(168,85,247,0.15)]">
                        <HelpCircle className="w-4 h-4" />
                        <span>Needs Human Review</span>
                    </span>
                );
            case 'Rejected':
            case 'NOT_VERIFIED':
            case 'FAILED':
                return (
                    <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(244,63,94,0.15)]">
                        <AlertCircle className="w-4 h-4" />
                        <span>{effectiveStatus === 'Rejected' ? 'Rejected' : 'Not Verified'}</span>
                    </span>
                );
            case 'ANALYZING':
            case 'COLLECTING_EVIDENCE':
            case 'QUEUED':
                return (
                    <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{status?.replace('_', ' ')}...</span>
                    </span>
                );
            default:
                return (
                    <span className="bg-zinc-800 text-zinc-400 border border-white/5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                        {status || 'Unknown'}
                    </span>
                );
        }
    };

    const getCheckpointStatusBadge = (status) => {
        switch (status) {
            case 'VERIFIED':
                return <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[11px] font-bold">VERIFIED</span>;
            case 'PARTIALLY_VERIFIED':
                return <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-[11px] font-bold">PARTIAL</span>;
            case 'NOT_ADDRESSED':
                return <span className="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded text-[11px] font-bold">NOT ADDRESSED</span>;
            case 'NEEDS_HUMAN_REVIEW':
                return <span className="text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded text-[11px] font-bold">NEEDS REVIEW</span>;
            default:
                return <span className="text-zinc-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[11px] font-bold">{status || 'UNVERIFIABLE'}</span>;
        }
    };

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case 'CRITICAL': case 'Required':
                return <span className="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Critical</span>;
            case 'HIGH':
                return <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase">High</span>;
            case 'Suggested': case 'OPTIONAL':
                return <span className="text-zinc-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Optional</span>;
            default:
                return <span className="text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Normal</span>;
        }
    };

    const getJudgeDecisionBadge = (decision) => {
        switch (decision) {
            case 'Satisfied':
                return <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-bold">✓ Satisfied</span>;
            case 'Not Satisfied':
                return <span className="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded text-[10px] font-bold">✗ Not Satisfied</span>;
            case 'Uncertain':
                return <span className="text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded text-[10px] font-bold">? Uncertain</span>;
            default:
                return <span className="text-zinc-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] font-bold">—</span>;
        }
    };

    // ─── Evidence References Renderer ────────────────────────────────

    const renderEvidenceRefs = (refs, color = 'zinc') => {
        if (!refs || refs.length === 0) return null;
        const colorClasses = {
            emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
            rose: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
            blue: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
            zinc: 'bg-white/5 text-zinc-300 border-white/10'
        };
        return (
            <div className="flex flex-wrap items-center gap-1.5">
                {refs.map((ref, idx) => {
                    const label = typeof ref === 'string' ? ref : `${ref.reference}${ref.location ? ':' + ref.location : ''}`;
                    return (
                        <span key={idx} className={`px-2 py-0.5 rounded font-mono text-[11px] border inline-flex items-center gap-1 ${colorClasses[color]}`}>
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

        const AgentPill = ({ label, icon: Icon, data, color }) => {
            if (!data) return (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800/50 border border-white/5 text-zinc-500 text-[11px] font-medium">
                    <Icon className="w-3.5 h-3.5" /> {label} <span className="text-zinc-600">—</span>
                </div>
            );
            const borderColor = data.success ? (color === 'emerald' ? 'border-emerald-500/30' : color === 'rose' ? 'border-rose-500/30' : 'border-blue-500/30') : 'border-red-500/30';
            const textColor = data.success ? (color === 'emerald' ? 'text-emerald-400' : color === 'rose' ? 'text-rose-400' : 'text-blue-400') : 'text-red-400';
            return (
                <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800/50 border ${borderColor} text-[11px] font-medium`}>
                    <Icon className={`w-3.5 h-3.5 ${textColor}`} />
                    <span className={textColor}>{label}</span>
                    {data.success ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                        <AlertCircle className="w-3 h-3 text-red-400" />
                    )}
                    {data.durationMs > 0 && <span className="text-zinc-500 font-mono">{(data.durationMs / 1000).toFixed(1)}s</span>}
                </div>
            );
        };

        return (
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
                <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mr-1">Agent Pipeline:</span>
                <AgentPill label="Claimant" icon={Shield} data={claimant} color="emerald" />
                <span className="text-zinc-600">+</span>
                <AgentPill label="Skeptic" icon={Swords} data={skeptic} color="rose" />
                <span className="text-zinc-600">→</span>
                <AgentPill label="Judge" icon={Gavel} data={judge} color="blue" />
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[115] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 font-sans animate-fade-in" onClick={onClose}>
            <div 
                className="w-full max-w-5xl max-h-[92vh] bg-[#09090b] border border-white/[0.08] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-zinc-200"
                onClick={e => e.stopPropagation()}
            >
                {/* 1. TOP HEADER */}
                <div className="px-6 py-4 border-b border-white/[0.08] bg-[#0c0c0e] flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white shrink-0">
                            <Scale className="w-5 h-5 text-zinc-200" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-bold text-white tracking-tight truncate">Adversarial Verification Report</h2>
                                {submission?.contractVersion && (
                                    <span className="text-xs font-mono font-bold text-zinc-400 bg-white/5 px-2 py-0.5 rounded">
                                        Contract v{submission.contractVersion}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-zinc-400 truncate">
                                {isThreeAgent ? 'Three-agent adversarial verification: Claimant → Skeptic → Judge' : 'Multi-pass ground truth evaluation against active contract'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button onClick={fetchSubmissionDetails} className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors text-xs inline-flex items-center gap-1 font-medium" title="Refresh verification status">
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <button onClick={onClose} className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors" title="Close report">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* 2. BODY CONTENT */}
                {loading ? (
                    <div className="flex-1 p-8 space-y-6 animate-pulse overflow-y-auto">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-36"></div>
                        <div className="space-y-4">
                            <div className="h-28 bg-white/5 rounded-2xl border border-white/10"></div>
                            <div className="h-28 bg-white/5 rounded-2xl border border-white/10"></div>
                        </div>
                    </div>
                ) : error ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
                        <AlertTriangle className="w-12 h-12 text-red-400 mb-3" />
                        <h3 className="text-base font-bold text-white mb-1">Failed to load report</h3>
                        <p className="text-xs text-zinc-400 mb-6">{error}</p>
                        <button onClick={fetchSubmissionDetails} className="bg-white hover:bg-zinc-200 text-black font-bold px-5 py-2 rounded-xl text-xs">Retry</button>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                        
                        {/* 2.1 VERDICT SUMMARY BANNER */}
                        <div className="p-6 border-b border-white/[0.06] bg-[#000000] shrink-0">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-3">
                                        {getVerdictBadge(result?.status || submission?.status, result?.verdict)}
                                        {result?.confidence !== undefined && (
                                            <span className="text-xs font-mono text-zinc-400">
                                                {Math.round(result.confidence * 100)}% Confidence
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-zinc-200 font-medium leading-relaxed max-w-2xl pt-1">
                                        {result?.summary || submission?.verdictSummary?.summary || "Verification is currently processing."}
                                    </p>
                                    {result?.confidenceReason && (
                                        <p className="text-xs text-zinc-500 italic leading-relaxed max-w-2xl">
                                            <Info className="w-3 h-3 inline mr-1 -mt-0.5" />
                                            {result.confidenceReason}
                                        </p>
                                    )}
                                </div>

                                {/* Stats Pill */}
                                {result?.stats && (
                                    <div className="flex items-center gap-2 sm:flex-col sm:items-end font-mono text-xs text-zinc-400 shrink-0">
                                        <div className="text-sm font-bold text-white">
                                            {result.stats.verifiedCount} / {result.stats.totalCheckpoints} Verified
                                        </div>
                                        <div className="flex items-center gap-2 text-[11px]">
                                            {result.stats.partialCount > 0 && <span className="text-amber-400">{result.stats.partialCount} partial</span>}
                                            {result.stats.notAddressedCount > 0 && <span className="text-rose-400">{result.stats.notAddressedCount} unaddressed</span>}
                                            {result.stats.needsReviewCount > 0 && <span className="text-purple-300">{result.stats.needsReviewCount} review</span>}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Agent Pipeline Status */}
                            {isThreeAgent && renderAgentStatusPipeline()}

                            {/* Submitter & Commit Badges */}
                            <div className="mt-4 pt-3 border-t border-white/[0.04] flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
                                <div className="flex items-center gap-2">
                                    <User className="w-3.5 h-3.5 text-zinc-500" />
                                    <span>Submitted by</span>
                                    <span className="font-semibold text-zinc-200">
                                        {submission?.submittedBy?.firstName} {submission?.submittedBy?.lastName}
                                    </span>
                                    <span>•</span>
                                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                                    <span>{new Date(submission?.createdAt).toLocaleString()}</span>
                                    {result?.verificationRunId && (
                                        <>
                                            <span>•</span>
                                            <span className="font-mono text-[10px] text-zinc-500">Run: {result.verificationRunId.substring(0, 8)}</span>
                                        </>
                                    )}
                                </div>

                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-zinc-500 font-semibold">Evidence Commits:</span>
                                    {(submission?.artifacts || []).map((art, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedCommitSha(art.sha)}
                                            className="px-2 py-0.5 rounded font-mono text-[11px] bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition-colors inline-flex items-center gap-1"
                                            title="Inspect complete commit diff"
                                        >
                                            <GitCommit className="w-3 h-3 text-zinc-400" />
                                            <span>{art.sha.substring(0, 7)}</span>
                                            <ExternalLink className="w-2.5 h-2.5 text-zinc-500" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {submission?.notes && (
                                <div className="mt-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] text-xs text-zinc-300 italic">
                                    <span className="font-semibold text-zinc-400 not-italic block mb-0.5">Developer Submission Claim:</span>
                                    "{submission.notes}"
                                </div>
                            )}
                        </div>

                        {/* 2.2 TAB NAVIGATION */}
                        <div className="px-6 border-b border-white/[0.06] bg-[#0c0c0e] flex items-center gap-4 shrink-0 overflow-x-auto">
                            {isThreeAgent && (
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className={`py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                                        activeTab === 'overview' ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                    }`}
                                >
                                    <Scale className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                                    Contract Breakdown
                                </button>
                            )}
                            <button
                                onClick={() => setActiveTab('checkpoints')}
                                className={`py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                                    activeTab === 'checkpoints' ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                Checkpoint Verdicts ({result?.checkpointVerdicts?.length || 0})
                            </button>
                            {isThreeAgent && (
                                <button
                                    onClick={() => setActiveTab('agents')}
                                    className={`py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                                        activeTab === 'agents' ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                    }`}
                                >
                                    <Users className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                                    Agent Perspectives
                                </button>
                            )}
                            <button
                                onClick={() => setActiveTab('audit_passes')}
                                className={`py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                                    activeTab === 'audit_passes' ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                {isThreeAgent ? 'Observability' : 'Multi-Pass Signals'}
                            </button>
                        </div>

                        {/* 2.3 MAIN TAB PANELS */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-[#000000]">
                            
                            {/* TAB: CONTRACT BREAKDOWN (Three-agent per-requirement view) */}
                            {activeTab === 'overview' && isThreeAgent && (
                                <div className="space-y-3">
                                    <div className="text-xs text-zinc-500 mb-2">
                                        Per-requirement contract breakdown showing Claimant, Skeptic, and Judge positions.
                                    </div>
                                    {(result.checkpointVerdicts || []).map((cv, idx) => {
                                        const isExpanded = expandedCheckpoints.has(idx);
                                        return (
                                            <div key={idx} className="bg-[#09090b] border border-white/[0.08] rounded-xl overflow-hidden shadow-md transition-all hover:border-white/[0.15]">
                                                {/* Collapsed Header */}
                                                <button
                                                    onClick={() => toggleCheckpoint(idx)}
                                                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                                                >
                                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                        {isExpanded ? <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />}
                                                        {getPriorityBadge(cv.priority)}
                                                        <span className="text-sm font-semibold text-white truncate">{cv.description}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        {cv.judgeDecision && getJudgeDecisionBadge(cv.judgeDecision)}
                                                        {getCheckpointStatusBadge(cv.status)}
                                                    </div>
                                                </button>

                                                {/* Expanded Detail */}
                                                {isExpanded && (
                                                    <div className="px-4 pb-4 pt-0 space-y-3 border-t border-white/[0.04]">
                                                        {/* Three-column agent view */}
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                                                            {/* Claimant */}
                                                            <div className="bg-emerald-500/[0.03] border border-emerald-500/10 rounded-lg p-3 space-y-2">
                                                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                                                                    <Shield className="w-3.5 h-3.5" /> Claimant
                                                                    {cv.claimantSatisfied !== null && cv.claimantSatisfied !== undefined && (
                                                                        <span className={`ml-auto ${cv.claimantSatisfied ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                                            {cv.claimantSatisfied ? '✓ Satisfied' : '✗ Not Satisfied'}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs text-zinc-300 leading-relaxed">{cv.claimantSummary || 'No Claimant analysis available'}</p>
                                                            </div>

                                                            {/* Skeptic */}
                                                            <div className="bg-rose-500/[0.03] border border-rose-500/10 rounded-lg p-3 space-y-2">
                                                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                                                                    <Swords className="w-3.5 h-3.5" /> Skeptic
                                                                    {cv.skepticDisputed !== null && cv.skepticDisputed !== undefined && (
                                                                        <span className={`ml-auto ${cv.skepticDisputed ? 'text-rose-400' : 'text-emerald-400'}`}>
                                                                            {cv.skepticDisputed ? '⚠ Disputed' : '✓ No Dispute'}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs text-zinc-300 leading-relaxed">{cv.skepticSummary || 'No Skeptic analysis available'}</p>
                                                            </div>

                                                            {/* Judge */}
                                                            <div className="bg-blue-500/[0.03] border border-blue-500/10 rounded-lg p-3 space-y-2">
                                                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                                                                    <Gavel className="w-3.5 h-3.5" /> Judge
                                                                    {cv.judgeDecision && getJudgeDecisionBadge(cv.judgeDecision)}
                                                                </div>
                                                                <p className="text-xs text-zinc-300 leading-relaxed">{cv.judgeReasoning || cv.reason || 'No Judge reasoning available'}</p>
                                                                {cv.resolvedByEvidence !== null && cv.resolvedByEvidence !== undefined && (
                                                                    <div className={`text-[10px] font-semibold ${cv.resolvedByEvidence ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                                        {cv.resolvedByEvidence ? '✓ Resolved by evidence' : '⚠ Not fully resolved by evidence'}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Evidence */}
                                                        {cv.supportingEvidence && cv.supportingEvidence.length > 0 && (
                                                            <div className="space-y-1">
                                                                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Supporting Evidence:</span>
                                                                {renderEvidenceRefs(cv.supportingEvidence, 'emerald')}
                                                            </div>
                                                        )}
                                                        {cv.contradictingEvidence && cv.contradictingEvidence.length > 0 && (
                                                            <div className="space-y-1">
                                                                <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider">Contradicting Evidence:</span>
                                                                {renderEvidenceRefs(cv.contradictingEvidence, 'rose')}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* TAB: CHECKPOINT VERDICTS (legacy-compatible) */}
                            {activeTab === 'checkpoints' && (
                                <div className="space-y-4">
                                    {(!result?.checkpointVerdicts || result.checkpointVerdicts.length === 0) ? (
                                        <div className="text-center py-12 text-zinc-500 text-xs">
                                            No checkpoint results available yet. Verification is processing in background.
                                        </div>
                                    ) : (
                                        result.checkpointVerdicts.map((cv, idx) => (
                                            <div key={idx} className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4.5 space-y-3 shadow-md transition-all hover:border-white/[0.15]">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="space-y-1 flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            {getPriorityBadge(cv.priority)}
                                                            <h4 className="text-sm font-bold text-white tracking-tight">{cv.description}</h4>
                                                        </div>
                                                    </div>
                                                    <div className="shrink-0 flex items-center gap-2">
                                                        {cv.judgeDecision && getJudgeDecisionBadge(cv.judgeDecision)}
                                                        {getCheckpointStatusBadge(cv.status)}
                                                    </div>
                                                </div>

                                                <p className="text-xs text-zinc-300 leading-relaxed bg-white/[0.02] p-3 rounded-lg border border-white/[0.04]">
                                                    {cv.reason}
                                                </p>

                                                {cv.supportingEvidence && cv.supportingEvidence.length > 0 && (
                                                    <div className="space-y-1.5 pt-1">
                                                        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">Supporting Evidence:</span>
                                                        {renderEvidenceRefs(cv.supportingEvidence, 'emerald')}
                                                    </div>
                                                )}

                                                {cv.contradictingEvidence && cv.contradictingEvidence.length > 0 && (
                                                    <div className="space-y-1.5 pt-1">
                                                        <span className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider block">Contradicting Evidence:</span>
                                                        {renderEvidenceRefs(cv.contradictingEvidence, 'rose')}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* TAB: AGENT PERSPECTIVES */}
                            {activeTab === 'agents' && isThreeAgent && (
                                <div className="space-y-4">
                                    {/* Claimant Summary */}
                                    <div className="bg-[#09090b] border border-emerald-500/10 rounded-xl p-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-5 h-5 text-emerald-400" />
                                                <span className="text-sm font-bold text-white">Claimant Analysis</span>
                                                <span className="text-[10px] text-zinc-500 font-mono">{result?.promptVersions?.claimant || 'v1'}</span>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                result.claimantAnalysis?.overall_assessment?.status === 'all_satisfied' 
                                                    ? 'text-emerald-400 bg-emerald-500/10' 
                                                    : 'text-amber-400 bg-amber-500/10'
                                            }`}>
                                                {result.claimantAnalysis?.overall_assessment?.status || 'Unknown'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-300 leading-relaxed">
                                            {result.claimantAnalysis?.overall_assessment?.summary || 'Claimant analysis not available.'}
                                        </p>
                                        {result.claimantAnalysis?.contract_items && (
                                            <div className="space-y-2 pt-2 border-t border-white/[0.04]">
                                                {result.claimantAnalysis.contract_items.map((item, idx) => (
                                                    <div key={idx} className="flex items-start gap-2 text-xs">
                                                        <span className={`shrink-0 mt-0.5 ${item.satisfied ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                            {item.satisfied ? '✓' : '✗'}
                                                        </span>
                                                        <div>
                                                            <span className="text-zinc-200 font-medium">{item.requirement}</span>
                                                            <p className="text-zinc-400 mt-0.5">{item.explanation}</p>
                                                            {renderEvidenceRefs(item.evidence_refs, 'emerald')}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Skeptic Summary */}
                                    <div className="bg-[#09090b] border border-rose-500/10 rounded-xl p-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Swords className="w-5 h-5 text-rose-400" />
                                                <span className="text-sm font-bold text-white">Skeptic Analysis</span>
                                                <span className="text-[10px] text-zinc-500 font-mono">{result?.promptVersions?.skeptic || 'v1'}</span>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                result.skepticAnalysis?.overall_assessment?.status === 'no_disputes'
                                                    ? 'text-emerald-400 bg-emerald-500/10'
                                                    : 'text-rose-400 bg-rose-500/10'
                                            }`}>
                                                {result.skepticAnalysis?.overall_assessment?.status || 'Unknown'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-300 leading-relaxed">
                                            {result.skepticAnalysis?.overall_assessment?.summary || 'Skeptic analysis not available.'}
                                        </p>
                                        {result.skepticAnalysis?.contract_items && (
                                            <div className="space-y-2 pt-2 border-t border-white/[0.04]">
                                                {result.skepticAnalysis.contract_items.map((item, idx) => (
                                                    <div key={idx} className="flex items-start gap-2 text-xs">
                                                        <span className={`shrink-0 mt-0.5 ${item.disputed ? 'text-rose-400' : 'text-emerald-400'}`}>
                                                            {item.disputed ? '⚠' : '✓'}
                                                        </span>
                                                        <div>
                                                            <span className="text-zinc-200 font-medium">{item.requirement}</span>
                                                            {item.disputed && <span className={`ml-2 text-[10px] font-bold uppercase ${
                                                                item.severity === 'critical' ? 'text-rose-400' : item.severity === 'high' ? 'text-amber-400' : 'text-zinc-400'
                                                            }`}>{item.severity}</span>}
                                                            <p className="text-zinc-400 mt-0.5">{item.explanation}</p>
                                                            {renderEvidenceRefs(item.evidence_refs, 'rose')}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Judge Summary */}
                                    <div className="bg-[#09090b] border border-blue-500/10 rounded-xl p-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Gavel className="w-5 h-5 text-blue-400" />
                                                <span className="text-sm font-bold text-white">Judge Verdict</span>
                                                <span className="text-[10px] text-zinc-500 font-mono">{result?.promptVersions?.judge || 'v1'}</span>
                                            </div>
                                            {getVerdictBadge(null, result.judgeVerdict?.verdict)}
                                        </div>
                                        <p className="text-xs text-zinc-300 leading-relaxed">
                                            {result.judgeVerdict?.summary || 'Judge verdict not available.'}
                                        </p>
                                        {result.judgeVerdict?.blocking_issues?.length > 0 && (
                                            <div className="pt-2 border-t border-white/[0.04]">
                                                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block mb-1.5">Blocking Issues:</span>
                                                {result.judgeVerdict.blocking_issues.map((issue, idx) => (
                                                    <div key={idx} className="text-xs text-rose-300 bg-rose-500/5 border border-rose-500/10 rounded px-2.5 py-1.5 mb-1">
                                                        {issue}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* TAB: OBSERVABILITY / MULTI-PASS AUDIT SIGNALS */}
                            {activeTab === 'audit_passes' && (
                                <div className="space-y-4">
                                    {/* Quality Metrics */}
                                    {result?.qualityMetrics && (
                                        <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-3">
                                            <div className="flex items-center gap-2 mb-2">
                                                <BarChart3 className="w-4 h-4 text-zinc-400" />
                                                <span className="text-xs font-bold text-white uppercase tracking-wider">Verification Quality Metrics</span>
                                            </div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                {[
                                                    { label: 'Claimant Satisfied', value: result.qualityMetrics.claimant_contract_items_satisfied, color: 'text-emerald-400' },
                                                    { label: 'Skeptic Disputed', value: result.qualityMetrics.skeptic_contract_items_disputed, color: 'text-rose-400' },
                                                    { label: 'Judge Verified', value: result.qualityMetrics.judge_items_verified, color: 'text-blue-400' },
                                                    { label: 'Judge Rejected', value: result.qualityMetrics.judge_items_rejected, color: 'text-rose-400' },
                                                    { label: 'Judge Uncertain', value: result.qualityMetrics.judge_items_uncertain, color: 'text-purple-300' },
                                                    { label: 'Agreement Rate', value: `${Math.round((result.qualityMetrics.claimant_skeptic_agreement_rate || 0) * 100)}%`, color: 'text-zinc-200' },
                                                    { label: 'Blocking Issues', value: result.qualityMetrics.number_of_blocking_issues, color: 'text-amber-400' },
                                                    { label: 'Agent Failures', value: result.qualityMetrics.agent_failure_count, color: 'text-zinc-400' }
                                                ].map((metric, idx) => (
                                                    <div key={idx} className="bg-white/[0.02] border border-white/[0.04] rounded-lg p-2.5 text-center">
                                                        <div className={`text-lg font-bold font-mono ${metric.color}`}>{metric.value}</div>
                                                        <div className="text-[10px] text-zinc-500 font-medium mt-0.5">{metric.label}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Multi-pass signals (backward-compatible) */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-white uppercase tracking-wider">Intent Match</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${result?.pass1_intent?.status === 'PASSED' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
                                                    {result?.pass1_intent?.status || 'EVALUATED'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-zinc-400 leading-relaxed">{result?.pass1_intent?.reason || 'Evaluated.'}</p>
                                        </div>

                                        <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-white uppercase tracking-wider">Adversarial Review</span>
                                                <span className="px-2 py-0.5 rounded text-[10px] font-bold text-purple-300 bg-purple-500/10">
                                                    {result?.pass3_adversarial?.skepticAgrees ? 'Skeptic Concurred' : 'Challenges Raised'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-zinc-400 leading-relaxed">{result?.pass3_adversarial?.skepticReasoning || 'Checked.'}</p>
                                        </div>

                                        <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-white uppercase tracking-wider">Test Reality</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${result?.pass4_testReality?.meaningfulTestFound ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-400 bg-white/5'}`}>
                                                    {result?.pass4_testReality?.meaningfulTestFound ? 'Tests Found' : 'No Test Proof'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-zinc-400 leading-relaxed">{result?.pass4_testReality?.details || 'Analyzed.'}</p>
                                        </div>

                                        <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-white uppercase tracking-wider">Claim Consistency</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${result?.pass5_consistency?.claimMatchesDiff ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
                                                    {result?.pass5_consistency?.claimMatchesDiff ? 'Consistent' : 'Inconsistencies'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-zinc-400 leading-relaxed">{result?.pass5_consistency?.notes || 'Compared.'}</p>
                                        </div>
                                    </div>

                                    {/* Pipeline info */}
                                    {result?.pipelineDurationMs && (
                                        <div className="text-[11px] text-zinc-500 font-mono text-center pt-2">
                                            Pipeline: {(result.pipelineDurationMs / 1000).toFixed(1)}s total
                                            {result.modelVersions && ` • Models: ${Object.values(result.modelVersions).join(', ')}`}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* 2.4 FOOTER ACTIONS */}
                        <div className="flex flex-col border-t border-white/[0.06] bg-[#0c0c0e] shrink-0">
                            {(submission?.status === 'NEEDS_HUMAN_REVIEW' || submission?.status === 'NEEDS_REVIEW') && (
                                <div className="p-4 border-b border-white/[0.06] bg-purple-500/[0.03]">
                                    <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                        <HelpCircle className="w-4 h-4" /> Human Review Required
                                    </label>
                                    <textarea
                                        value={justification}
                                        onChange={(e) => setJustification(e.target.value)}
                                        placeholder="Provide justification for approval or rejection..."
                                        className="w-full bg-[#000000] border border-white/[0.1] rounded-xl px-3.5 py-2.5 text-zinc-200 text-sm focus:outline-none focus:border-purple-500/50 transition-colors min-h-[60px] resize-y mb-3"
                                    />
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleManualResolve('FAILED')}
                                            disabled={!justification.trim()}
                                            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Reject Submission
                                        </button>
                                        <button
                                            onClick={() => handleManualResolve('VERIFIED')}
                                            disabled={!justification.trim()}
                                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Approve Submission
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="p-4 flex items-center justify-between gap-3">
                                <div className="text-xs text-zinc-500 font-mono">
                                    {isThreeAgent ? 'Three-agent adversarial verification' : 'Evaluated on immutable code version'}
                                    {result?.verificationRunId && ` • ${result.verificationRunId.substring(0, 8)}`}
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    {(submission?.status === 'FAILED' || submission?.status === 'QUEUED' || submission?.status === 'ANALYZING') && (
                                        <>
                                            <button
                                                onClick={() => handleManualResolve('FAILED')}
                                                className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-rose-500/20"
                                            >
                                                Force Reject
                                            </button>
                                            <button
                                                onClick={() => handleManualResolve('VERIFIED')}
                                                className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-emerald-500/20"
                                            >
                                                Force Verify
                                            </button>
                                        </>
                                    )}
                                {onResubmit && (
                                    <button
                                        onClick={onResubmit}
                                        className="bg-white/10 hover:bg-white text-white hover:text-black font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-white/20"
                                    >
                                        Submit Additional Evidence
                                    </button>
                                )}
                                <button
                                    onClick={onClose}
                                    className="bg-white hover:bg-zinc-200 text-black font-bold px-5 py-2 rounded-xl text-xs transition-colors"
                                >
                                    Done
                                </button>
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
