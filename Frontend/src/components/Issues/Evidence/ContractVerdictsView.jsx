import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    CheckCircle2, XCircle, AlertCircle, Search, Filter, 
    ArrowRight, Shield, Swords, Gavel, GitCommit, FileCode2, 
    Copy, ExternalLink, ChevronDown, ChevronRight, Check, Stethoscope, FileText
} from 'lucide-react';

const ContractVerdictsView = ({ result, setActiveTab }) => {
    const verdicts = result?.checkpointVerdicts || [];
    const isThreeAgent = !!(result?.claimantAnalysis || result?.skepticAnalysis || result?.judgeVerdict);

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [expandedRows, setExpandedRows] = useState(new Set());
    const [copiedText, setCopiedText] = useState(null);

    const handleCopy = (text, e) => {
        if (e) e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopiedText(text);
        setTimeout(() => setCopiedText(null), 2000);
    };

    const toggleRow = (idx) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            if (next.has(idx)) next.delete(idx);
            else next.add(idx);
            return next;
        });
    };

    // Derived statistics
    const stats = useMemo(() => {
        return verdicts.reduce((acc, cv) => {
            if (cv.status === 'VERIFIED') acc.verified++;
            else if (cv.status === 'NOT_ADDRESSED') acc.failed++;
            else acc.review++;
            
            // Count evidence pieces roughly (supporting + contradicting)
            acc.evidenceCount += (cv.supportingEvidence?.length || 0) + (cv.contradictingEvidence?.length || 0);
            return acc;
        }, { verified: 0, failed: 0, review: 0, evidenceCount: 0 });
    }, [verdicts]);

    // Filtering & Searching
    const filteredVerdicts = useMemo(() => {
        return verdicts.filter(cv => {
            if (statusFilter !== 'ALL' && cv.status !== statusFilter) return false;
            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                return (
                    (cv.description || '').toLowerCase().includes(q) ||
                    (cv.reason || '').toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [verdicts, searchQuery, statusFilter]);

    // Helpers
    const getStatusDetails = (status) => {
        switch (status) {
            case 'VERIFIED': return { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Verified', border: 'border-emerald-200' };
            case 'NOT_ADDRESSED': return { icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50', label: 'Failed', border: 'border-rose-200' };
            default: return { icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Needs Review', border: 'border-amber-200' };
        }
    };

    const getAgentConsensus = (cv) => {
        if (!isThreeAgent) return null;
        const c = cv.claimantSatisfied !== false; // default true if missing but evaluated
        const s = cv.skepticDisputed === false;   // meaning skeptic did not dispute
        const j = cv.judgeDecision === 'Satisfied';
        const agreeCount = [c, s, j].filter(Boolean).length;
        return { c, s, j, agreeCount };
    };

    const formatTextWithHighlights = (text) => {
        if (!text || typeof text !== 'string') return text;
        const highlightRegex = /\b([0-9a-f]{7,40})\b|\b([a-zA-Z0-9_-]+\.(?:md|js|jsx|ts|tsx|json|yml|yaml|css|html|sol|go|py|rs|c|cpp|h|java))\b/gi;
        const parts = text.split(highlightRegex);
        
        return parts.map((part, i) => {
            if (i % 3 !== 0 && part) {
                return (
                    <span key={i} className="inline-block bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 mx-0.5 font-mono text-[0.85em] text-gray-800 tracking-tight">
                        {part}
                    </span>
                );
            }
            if (i % 3 === 0) return part;
            return null;
        });
    };

    const renderEvidenceRefs = (refs) => {
        if (!refs || refs.length === 0) return null;
        return (
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {refs.map((ref, idx) => {
                    const label = typeof ref === 'string' ? ref : `${ref.reference}${ref.location ? ':' + ref.location : ''}`;
                    return (
                        <span key={idx} className="px-2 py-1 rounded font-mono text-[12px] border border-gray-200 bg-gray-50 text-gray-700 inline-flex items-center gap-1.5 hover:bg-gray-100 transition-colors cursor-pointer" onClick={(e) => handleCopy(label, e)}>
                            <FileCode2 className="w-3.5 h-3.5 text-gray-500" />
                            <span className="truncate max-w-[250px]">{label}</span>
                            {copiedText === label ? <Check className="w-3 h-3 text-emerald-600 ml-1" /> : <Copy className="w-3 h-3 text-gray-400 ml-1 opacity-0 group-hover:opacity-100" />}
                        </span>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="w-full mx-auto pb-32 pt-4 px-6 sm:px-10">
            {/* Header & Summary */}
            <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 tracking-tight mb-2">Contract Verdicts</h2>
                <div className="flex flex-wrap items-center gap-2 text-[14px] text-gray-600">
                    <span className="font-semibold text-gray-900">{stats.verified} verified</span>
                    <span className="text-gray-300">•</span>
                    <span className="font-semibold text-gray-900">{stats.failed} failed</span>
                    <span className="text-gray-300">•</span>
                    <span className="font-semibold text-gray-900">{stats.review} review</span>
                    <span className="text-gray-300">•</span>
                    <span>{stats.evidenceCount} evidence references</span>
                    {isThreeAgent && (
                        <>
                            <span className="text-gray-300">•</span>
                            <span>3-agent consensus verified</span>
                        </>
                    )}
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-200">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search contracts, files, or commits..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[13px] text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1 sm:pb-0">
                    {['ALL', 'VERIFIED', 'NOT_ADDRESSED', 'PARTIALLY_VERIFIED'].map(filter => (
                        <button
                            key={filter}
                            onClick={() => setStatusFilter(filter)}
                            className={`px-3 py-1.5 rounded-md text-[12px] font-bold whitespace-nowrap transition-colors ${
                                statusFilter === filter 
                                    ? 'bg-gray-900 text-theme-text-primary' 
                                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            {filter === 'ALL' ? 'All' : filter.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Ledger List */}
            {filteredVerdicts.length === 0 ? (
                <div className="text-center py-16 text-gray-500 text-[14px]">
                    No contract verdicts match your filters.
                </div>
            ) : (
                <div className="flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    {/* Header Row (Desktop) */}
                    <div className="hidden md:flex items-center px-6 py-3 bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                        <div className="w-8 shrink-0"></div>
                        <div className="flex-1">Contract & Evidence</div>
                        <div className="w-32 shrink-0">Consensus</div>
                        <div className="w-32 shrink-0 text-right">Result</div>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-gray-100">
                        {filteredVerdicts.map((cv, idx) => {
                            const isExpanded = expandedRows.has(idx);
                            const status = getStatusDetails(cv.status);
                            const consensus = getAgentConsensus(cv);
                            const evidenceCount = (cv.supportingEvidence?.length || 0) + (cv.contradictingEvidence?.length || 0);

                            return (
                                <div key={idx} className="flex flex-col group">
                                    {/* Main Row */}
                                    <div 
                                        className={`flex flex-col md:flex-row md:items-center px-4 md:px-6 py-4 cursor-pointer hover:bg-gray-50 transition-colors ${isExpanded ? 'bg-gray-50' : 'bg-white'}`}
                                        onClick={() => toggleRow(idx)}
                                    >
                                        <div className="flex items-start md:items-center flex-1 min-w-0 gap-3 md:gap-4">
                                            {/* Status Icon */}
                                            <div className="shrink-0 mt-1 md:mt-0">
                                                <status.icon className={`w-5 h-5 ${status.color}`} />
                                            </div>

                                            {/* Core Info */}
                                            <div className="flex-1 min-w-0 pr-4">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-[11px] font-mono text-gray-400 border border-gray-200 rounded px-1.5 py-0.5 leading-none">CV-{(idx+1).toString().padStart(3, '0')}</span>
                                                    <h4 className="text-[14px] font-bold text-gray-900 truncate">{cv.description}</h4>
                                                </div>
                                                <p className="text-[13px] text-gray-600 line-clamp-1 leading-relaxed max-w-3xl">
                                                    {formatTextWithHighlights(cv.reason || "Verification analysis complete.")}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Metadata (Right side desktop, below on mobile) */}
                                        <div className="flex items-center gap-6 mt-3 md:mt-0 pl-8 md:pl-0 shrink-0">
                                            {/* Evidence / Consensus */}
                                            {isThreeAgent && consensus && (
                                                <div className="w-32 flex flex-col items-start md:items-center">
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="flex -space-x-1">
                                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-theme-text-primary border border-white z-30 ${consensus.c ? 'bg-emerald-500' : 'bg-rose-500'}`} title="Claimant">C</div>
                                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-theme-text-primary border border-white z-20 ${consensus.s ? 'bg-emerald-500' : 'bg-rose-500'}`} title="Skeptic">S</div>
                                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-theme-text-primary border border-white z-10 ${consensus.j ? 'bg-emerald-500' : 'bg-rose-500'}`} title="Judge">J</div>
                                                        </div>
                                                    </div>
                                                    <span className="text-[11px] text-gray-500 mt-1">{consensus.agreeCount}/3 agreed</span>
                                                </div>
                                            )}

                                            {/* Result Label */}
                                            <div className="w-24 md:w-32 flex items-center justify-end gap-3">
                                                <div className="flex flex-col items-end">
                                                    <span className={`text-[12px] font-bold ${status.color}`}>{status.label}</span>
                                                    <span className="text-[11px] text-gray-400 capitalize">{cv.priority || 'Required'}</span>
                                                </div>
                                                <ChevronRight className={`w-4 h-4 text-gray-300 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Detail Surface */}
                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-6 md:px-14 pb-8 pt-2 bg-gray-50 border-t border-gray-100 cursor-default">
                                                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm max-w-4xl">
                                                        
                                                        {/* Why Verified? / Reason */}
                                                        <div className="mb-6">
                                                            <h5 className="text-[12px] font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                                                                <FileText className="w-3.5 h-3.5 text-gray-500" /> Contract Assessment
                                                            </h5>
                                                            <p className="text-[14px] text-gray-700 leading-relaxed bg-gray-50/50 p-4 rounded-lg border border-gray-100">
                                                                {formatTextWithHighlights(cv.reason)}
                                                            </p>
                                                        </div>

                                                        {/* Evidence Sources */}
                                                        <div className="mb-6">
                                                            <h5 className="text-[12px] font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                                                                <GitCommit className="w-3.5 h-3.5 text-gray-500" /> Evaluated Evidence
                                                            </h5>
                                                            {evidenceCount === 0 ? (
                                                                <p className="text-[13px] text-gray-500 italic">No specific evidence references were extracted for this contract.</p>
                                                            ) : (
                                                                <div className="space-y-3">
                                                                    {cv.supportingEvidence?.length > 0 && (
                                                                        <div>
                                                                            <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mb-1 block">Supporting</span>
                                                                            {renderEvidenceRefs(cv.supportingEvidence)}
                                                                        </div>
                                                                    )}
                                                                    {cv.contradictingEvidence?.length > 0 && (
                                                                        <div className="mt-2">
                                                                            <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider mb-1 block">Contradicting</span>
                                                                            {renderEvidenceRefs(cv.contradictingEvidence)}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Agent Analysis Breakdowns (if available and three-agent) */}
                                                        {isThreeAgent && (
                                                            <div>
                                                                <h5 className="text-[12px] font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                                    <Swords className="w-3.5 h-3.5 text-gray-500" /> Pipeline Verification
                                                                </h5>
                                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                                    {/* Claimant */}
                                                                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                                                                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                                                            <Shield className="w-3 h-3 text-emerald-600" /> Claimant
                                                                        </div>
                                                                        <p className="text-[12px] text-gray-600 leading-relaxed line-clamp-4 hover:line-clamp-none transition-all">{formatTextWithHighlights(cv.claimantSummary || 'Assessed contract requirement against evidence.')}</p>
                                                                    </div>
                                                                    {/* Skeptic */}
                                                                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                                                                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                                                            <Swords className="w-3 h-3 text-rose-600" /> Skeptic
                                                                        </div>
                                                                        <p className="text-[12px] text-gray-600 leading-relaxed line-clamp-4 hover:line-clamp-none transition-all">{formatTextWithHighlights(cv.skepticSummary || 'Attempted to falsify claimant assertions.')}</p>
                                                                    </div>
                                                                    {/* Judge */}
                                                                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                                                                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                                                            <Gavel className="w-3 h-3 text-blue-600" /> Judge
                                                                        </div>
                                                                        <p className="text-[12px] text-gray-600 leading-relaxed line-clamp-4 hover:line-clamp-none transition-all">{formatTextWithHighlights(cv.judgeReasoning || 'Rendered final verdict.')}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

                                                    </div>
                                                </div>
                                                
                                                {/* Link to Diagnostician for actionable issues */}
                                                {(cv.status === 'NOT_ADDRESSED' || cv.status === 'PARTIALLY_VERIFIED') && result?.diagnosticianAnalysis && (
                                                    <div className="bg-purple-50 border-t border-purple-100 px-6 md:px-14 py-4 flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <Stethoscope className="w-4 h-4 text-purple-700" />
                                                            <div className="flex flex-col">
                                                                <span className="text-[13px] font-bold text-purple-900">Engineering Diagnosis Available</span>
                                                                <span className="text-[12px] text-purple-700/80">The Diagnostician has analyzed this failure and generated an actionable fix plan.</span>
                                                            </div>
                                                        </div>
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (setActiveTab) setActiveTab('diagnostician');
                                                            }}
                                                            className="flex items-center gap-1.5 px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-800 text-[12px] font-bold rounded-lg transition-colors"
                                                        >
                                                            View Diagnosis <ArrowRight className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContractVerdictsView;
