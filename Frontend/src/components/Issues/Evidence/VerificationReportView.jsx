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
    Flame
} from 'lucide-react';

const VerificationReportView = ({ submissionId, issueId, projectId, onClose, onResubmit }) => {
    const [submissionData, setSubmissionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCommitSha, setSelectedCommitSha] = useState(null);
    const [activeTab, setActiveTab] = useState('checkpoints'); // 'checkpoints' | 'audit_passes' | 'raw'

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
            const res = await axios.post(
                `${BASE_URL}/issues/${issueId}/evidence/${submissionId}/resolve`,
                { status, note: `Manually marked as ${status} by human reviewer.` },
                { withCredentials: true }
            );
            if (res.data?.success) {
                fetchSubmissionDetails();
                if (onResubmit) { // Optionally trigger refresh on parent
                    onResubmit(); // This just triggers a refresh in EvidenceSubmissionSection depending on how it's used
                }
            }
        } catch (err) {
            console.error("Failed to manually resolve:", err);
            setError(err.response?.data?.error || "Failed to resolve submission manually");
        }
    };

    const getVerdictBadge = (status) => {
        switch (status) {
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
            case 'NEEDS_HUMAN_REVIEW':
            case 'NEEDS_REVIEW':
                return (
                    <span className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(168,85,247,0.15)]">
                        <HelpCircle className="w-4 h-4" />
                        <span>Needs Human Review</span>
                    </span>
                );
            case 'NOT_VERIFIED':
            case 'FAILED':
                return (
                    <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(244,63,94,0.15)]">
                        <AlertCircle className="w-4 h-4" />
                        <span>Not Verified</span>
                    </span>
                );
            case 'ANALYZING':
            case 'COLLECTING_EVIDENCE':
            case 'QUEUED':
                return (
                    <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{status.replace('_', ' ')}...</span>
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
            case 'CRITICAL':
            case 'Required':
                return <span className="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Critical</span>;
            case 'HIGH':
                return <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase">High</span>;
            case 'Suggested':
            case 'OPTIONAL':
                return <span className="text-zinc-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Optional</span>;
            default:
                return <span className="text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Normal</span>;
        }
    };

    return (
        <div className="fixed inset-0 z-[115] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 font-sans animate-fade-in" onClick={onClose}>
            <div 
                className="w-full max-w-4xl max-h-[92vh] bg-[#09090b] border border-white/[0.08] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-zinc-200"
                onClick={e => e.stopPropagation()}
            >
                {/* 1. TOP HEADER */}
                <div className="px-6 py-4 border-b border-white/[0.08] bg-[#0c0c0e] flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white shrink-0">
                            <ShieldCheck className="w-5 h-5 text-zinc-200" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-bold text-white tracking-tight truncate">Verification Report</h2>
                                {submission?.contractVersion && (
                                    <span className="text-xs font-mono font-bold text-zinc-400 bg-white/5 px-2 py-0.5 rounded">
                                        Contract v{submission.contractVersion}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-zinc-400 truncate">Multi-pass ground truth evaluation against active contract</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button 
                            onClick={fetchSubmissionDetails} 
                            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors text-xs inline-flex items-center gap-1 font-medium"
                            title="Refresh verification status"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={onClose} 
                            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                            title="Close report"
                        >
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
                        <button 
                            onClick={fetchSubmissionDetails}
                            className="bg-white hover:bg-zinc-200 text-black font-bold px-5 py-2 rounded-xl text-xs"
                        >
                            Retry
                        </button>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                        
                        {/* 2.1 VERDICT SUMMARY BANNER */}
                        <div className="p-6 border-b border-white/[0.06] bg-[#000000] shrink-0">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-3">
                                        {getVerdictBadge(result?.status || submission?.status)}
                                        {result?.confidence !== undefined && (
                                            <span className="text-xs font-mono text-zinc-400">
                                                {Math.round(result.confidence * 100)}% Confidence
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-zinc-200 font-medium leading-relaxed max-w-2xl pt-1">
                                        {result?.summary || submission?.verdictSummary?.summary || "Verification is currently processing."}
                                    </p>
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

                            {/* Human Submitter & Commit Badges */}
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
                                </div>

                                {/* Evidence Commit Artifacts */}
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
                        <div className="px-6 border-b border-white/[0.06] bg-[#0c0c0e] flex items-center gap-4 shrink-0">
                            <button
                                onClick={() => setActiveTab('checkpoints')}
                                className={`py-3 text-xs font-bold border-b-2 transition-colors ${
                                    activeTab === 'checkpoints' 
                                        ? 'border-white text-white' 
                                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                Checkpoint Verdicts ({result?.checkpointVerdicts?.length || 0})
                            </button>
                            <button
                                onClick={() => setActiveTab('audit_passes')}
                                className={`py-3 text-xs font-bold border-b-2 transition-colors ${
                                    activeTab === 'audit_passes' 
                                        ? 'border-white text-white' 
                                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                Multi-Pass Verification Signals
                            </button>
                        </div>

                        {/* 2.3 MAIN TAB PANELS */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-[#000000]">
                            
                            {/* TAB 1: CHECKPOINT VERDICTS */}
                            {activeTab === 'checkpoints' && (
                                <div className="space-y-4">
                                    {(!result?.checkpointVerdicts || result.checkpointVerdicts.length === 0) ? (
                                        <div className="text-center py-12 text-zinc-500 text-xs">
                                            No checkpoint results available yet. Verification is processing in background.
                                        </div>
                                    ) : (
                                        result.checkpointVerdicts.map((cv, idx) => (
                                            <div 
                                                key={idx}
                                                className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4.5 space-y-3 shadow-md transition-all hover:border-white/[0.15]"
                                            >
                                                {/* Header */}
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="space-y-1 flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            {getPriorityBadge(cv.priority)}
                                                            <h4 className="text-sm font-bold text-white tracking-tight">
                                                                {cv.description}
                                                            </h4>
                                                        </div>
                                                    </div>
                                                    <div className="shrink-0">
                                                        {getCheckpointStatusBadge(cv.status)}
                                                    </div>
                                                </div>

                                                {/* Reason statement */}
                                                <p className="text-xs text-zinc-300 leading-relaxed bg-white/[0.02] p-3 rounded-lg border border-white/[0.04]">
                                                    {cv.reason}
                                                </p>

                                                {/* Concrete Evidence Citations */}
                                                {cv.supportingEvidence && cv.supportingEvidence.length > 0 && (
                                                    <div className="space-y-1.5 pt-1">
                                                        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                                                            Supporting Evidence Citations:
                                                        </span>
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            {cv.supportingEvidence.map((citation, cIdx) => (
                                                                <span 
                                                                    key={cIdx} 
                                                                    className="px-2 py-0.5 rounded font-mono text-[11px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 inline-flex items-center gap-1"
                                                                >
                                                                    <FileCode2 className="w-3 h-3 text-emerald-400" />
                                                                    <span>{citation}</span>
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {cv.contradictingEvidence && cv.contradictingEvidence.length > 0 && (
                                                    <div className="space-y-1.5 pt-1">
                                                        <span className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider block">
                                                            Contradicting / Missing Evidence:
                                                        </span>
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            {cv.contradictingEvidence.map((citation, cIdx) => (
                                                                <span 
                                                                    key={cIdx} 
                                                                    className="px-2 py-0.5 rounded font-mono text-[11px] bg-rose-500/10 text-rose-300 border border-rose-500/20 inline-flex items-center gap-1"
                                                                >
                                                                    <AlertTriangle className="w-3 h-3 text-rose-400" />
                                                                    <span>{citation}</span>
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* TAB 2: MULTI-PASS AUDIT SIGNALS */}
                            {activeTab === 'audit_passes' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    
                                    {/* Pass 1: Intent Match */}
                                    <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white uppercase tracking-wider">Pass 1: Intent Match</span>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                result?.pass1_intent?.status === 'PASSED' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                                            }`}>
                                                {result?.pass1_intent?.status || 'EVALUATED'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            {result?.pass1_intent?.reason || 'Verified plausibility against issue specification.'}
                                        </p>
                                    </div>

                                    {/* Pass 3: Adversarial Challenge */}
                                    <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white uppercase tracking-wider">Pass 3: Adversarial Review</span>
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold text-purple-300 bg-purple-500/10">
                                                {result?.pass3_adversarial?.skepticAgrees ? 'Skeptic Concurred' : 'Challenges Raised'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            {result?.pass3_adversarial?.skepticReasoning || 'Checked for unhandled edge-cases, mock returns, and bypass conditions.'}
                                        </p>
                                    </div>

                                    {/* Pass 4: Test Reality */}
                                    <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white uppercase tracking-wider">Pass 4: Test Reality</span>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                result?.pass4_testReality?.meaningfulTestFound ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-400 bg-white/5'
                                            }`}>
                                                {result?.pass4_testReality?.meaningfulTestFound ? 'Meaningful Tests Found' : 'No Test Proof'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            {result?.pass4_testReality?.details || 'Analyzed test assertions and execution validity.'}
                                        </p>
                                    </div>

                                    {/* Pass 5: Evidence Consistency */}
                                    <div className="bg-[#09090b] border border-white/[0.08] rounded-xl p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white uppercase tracking-wider">Pass 5: Claim Consistency</span>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                result?.pass5_consistency?.claimMatchesDiff ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                                            }`}>
                                                {result?.pass5_consistency?.claimMatchesDiff ? 'Consistent' : 'Inconsistencies'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            {result?.pass5_consistency?.notes || 'Compared developer note against observed code changes.'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 2.4 FOOTER ACTIONS */}
                        <div className="p-4 border-t border-white/[0.06] bg-[#0c0c0e] flex items-center justify-between gap-3 shrink-0">
                            <div className="text-xs text-zinc-500 font-mono">
                                Evaluated on immutable code version
                            </div>
                            
                            <div className="flex items-center gap-2">
                                {(submission?.status === 'NEEDS_HUMAN_REVIEW' || submission?.status === 'NEEDS_REVIEW' || submission?.status === 'FAILED' || submission?.status === 'QUEUED' || submission?.status === 'ANALYZING') && (
                                    <>
                                        <button
                                            onClick={() => handleManualResolve('FAILED')}
                                            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-rose-500/20"
                                            title="Manually override and reject this submission"
                                        >
                                            Force Reject
                                        </button>
                                        <button
                                            onClick={() => handleManualResolve('VERIFIED')}
                                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold px-4 py-2 rounded-xl text-xs transition-colors border border-emerald-500/20"
                                            title="Manually override and approve this submission"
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

            {/* Commit Diff Modal when inspecting a specific commit */}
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
