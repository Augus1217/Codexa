import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Shield, Swords, Gavel, CheckCircle2, XCircle, AlertTriangle, 
    FileCode2, ChevronRight, ChevronDown, GitCommit, Copy, Check, ArrowRight,
    Search, Filter, BookOpen
} from 'lucide-react';

const AgentVerdictsView = ({ result, setActiveTab }) => {
    const verdicts = result?.checkpointVerdicts || [];
    const isThreeAgent = !!(result?.claimantAnalysis && result?.skepticAnalysis);

    const claimantItems = result?.claimantAnalysis?.contract_items || [];
    const skepticItems = result?.skepticAnalysis?.contract_items || [];

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [expandedReasoning, setExpandedReasoning] = useState(new Set()); // stores `${idx}-claimant` or `${idx}-skeptic`
    const [copiedText, setCopiedText] = useState(null);

    const handleCopy = (text, e) => {
        if (e) e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopiedText(text);
        setTimeout(() => setCopiedText(null), 2000);
    };

    const toggleReasoning = (idx, agent) => {
        setExpandedReasoning(prev => {
            const next = new Set(prev);
            const key = `${idx}-${agent}`;
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    // Calculate perspective summaries
    const stats = useMemo(() => {
        let claimantSupported = 0;
        let claimantChallenged = 0;
        let skepticDisputes = 0;
        let skepticNoDisputes = 0;
        let alignedCount = 0;
        let disputedCount = 0;

        verdicts.forEach(cv => {
            const cSat = cv.claimantSatisfied !== false;
            const sDisp = cv.skepticDisputed === true;

            if (cSat) claimantSupported++; else claimantChallenged++;
            if (sDisp) skepticDisputes++; else skepticNoDisputes++;

            // Alignment: Claimant says satisfied, Skeptic says no dispute. 
            // Or both say not satisfied/disputed.
            if ((cSat && !sDisp) || (!cSat && sDisp)) {
                alignedCount++;
            } else {
                disputedCount++;
            }
        });

        return { claimantSupported, claimantChallenged, skepticDisputes, skepticNoDisputes, alignedCount, disputedCount };
    }, [verdicts]);

    const filteredVerdicts = useMemo(() => {
        return verdicts.filter((cv, idx) => {
            const cSat = cv.claimantSatisfied !== false;
            const sDisp = cv.skepticDisputed === true;
            const isAligned = (cSat && !sDisp) || (!cSat && sDisp);

            if (statusFilter === 'ALIGNED' && !isAligned) return false;
            if (statusFilter === 'DISPUTED' && isAligned) return false;
            
            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                return (cv.description || '').toLowerCase().includes(q) ||
                       (cv.claimantSummary || '').toLowerCase().includes(q) ||
                       (cv.skepticSummary || '').toLowerCase().includes(q);
            }
            return true;
        });
    }, [verdicts, searchQuery, statusFilter]);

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
        if (!refs || refs.length === 0) return <span className="text-[12px] text-gray-400 italic">No specific evidence cited</span>;
        return (
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {refs.map((ref, idx) => {
                    const label = typeof ref === 'string' ? ref : `${ref.reference}${ref.location ? ':' + ref.location : ''}`;
                    return (
                        <span key={idx} className="px-2 py-1 rounded font-mono text-[11px] border border-gray-200 bg-gray-50 text-gray-700 inline-flex items-center gap-1.5 hover:bg-gray-100 transition-colors cursor-pointer group" onClick={(e) => handleCopy(label, e)}>
                            <FileCode2 className="w-3 h-3 text-gray-400" />
                            <span className="truncate max-w-[200px]">{label}</span>
                            {copiedText === label ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100" />}
                        </span>
                    );
                })}
            </div>
        );
    };

    if (!isThreeAgent) {
        return (
            <div className="w-full mx-auto pb-32 pt-4 px-6 sm:px-10 flex flex-col items-center justify-center min-h-[400px]">
                <Shield className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-bold text-gray-900 mb-2">No Adversarial Verification</h3>
                <p className="text-gray-500 text-center max-w-md">This report was not generated using the full Claimant/Skeptic/Judge pipeline. Agent comparison is unavailable.</p>
            </div>
        );
    }

    return (
        <div className="w-full mx-auto pb-32 pt-4 px-6 sm:px-10">
            {/* Header & Subtitle */}
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 tracking-tight mb-1">Agent Verdicts</h2>
                    <p className="text-[14px] text-gray-500">Independent Claimant and Skeptic assessments of the same evidence.</p>
                </div>
                <div className="flex items-center gap-4 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2">
                    <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Consensus</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[14px] font-bold text-gray-900">{stats.alignedCount}/{verdicts.length} aligned</span>
                            {stats.disputedCount > 0 && <span className="text-[12px] font-medium text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">{stats.disputedCount} disputed</span>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Perspective Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 mb-8 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="p-4 md:p-5 border-b md:border-b-0 md:border-r border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                            <Shield className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                            <h3 className="text-[13px] font-bold text-gray-900">Claimant Perspective</h3>
                            <p className="text-[12px] text-gray-500">Builds the strongest case from raw evidence.</p>
                        </div>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[13px] font-bold text-emerald-700">{stats.claimantSupported} supported</span>
                        {stats.claimantChallenged > 0 && <span className="text-[12px] text-gray-500">{stats.claimantChallenged} challenged</span>}
                    </div>
                </div>
                <div className="p-4 md:p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                            <Swords className="w-4 h-4 text-rose-600" />
                        </div>
                        <div>
                            <h3 className="text-[13px] font-bold text-gray-900">Skeptic Perspective</h3>
                            <p className="text-[12px] text-gray-500">Searches for contradictions and bypasses.</p>
                        </div>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[13px] font-bold text-emerald-700">{stats.skepticNoDisputes} no disputes</span>
                        {stats.skepticDisputes > 0 && <span className="text-[13px] font-bold text-rose-600">{stats.skepticDisputes} objections</span>}
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search agent verdicts..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-[13px] text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all shadow-sm"
                    />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                    {['ALL', 'ALIGNED', 'DISPUTED'].map(filter => (
                        <button
                            key={filter}
                            onClick={() => setStatusFilter(filter)}
                            className={`px-3 py-1.5 rounded-md text-[12px] font-bold whitespace-nowrap transition-colors ${
                                statusFilter === filter 
                                    ? 'bg-gray-900 text-theme-text-primary' 
                                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 shadow-sm'
                            }`}
                        >
                            {filter === 'ALL' ? 'All Contracts' : filter === 'ALIGNED' ? 'Aligned' : 'Disputed'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Review Workspace */}
            <div className="space-y-8">
                {filteredVerdicts.length === 0 ? (
                    <div className="text-center py-16 text-gray-500 text-[14px]">
                        No agent verdicts match your filters.
                    </div>
                ) : (
                    filteredVerdicts.map((cv, idx) => {
                        const origIdx = verdicts.indexOf(cv); // to sync with claimantItems/skepticItems if they exist
                        const cSat = cv.claimantSatisfied !== false;
                        const sDisp = cv.skepticDisputed === true;
                        const isAligned = (cSat && !sDisp) || (!cSat && sDisp);

                        const cItem = claimantItems[origIdx];
                        const sItem = skepticItems[origIdx];

                        return (
                            <div key={idx} className="flex flex-col bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                
                                {/* 1. Shared Contract Context (Header) */}
                                <div className={`px-6 py-4 border-b border-gray-200 ${!isAligned ? 'bg-amber-50/30' : 'bg-gray-50'}`}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[11px] font-mono font-bold text-gray-500 border border-gray-200 rounded px-1.5 py-0.5 bg-white">CV-{(origIdx+1).toString().padStart(3, '0')}</span>
                                        {!isAligned && (
                                            <span className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                                <AlertTriangle className="w-3 h-3" /> Disagreement
                                            </span>
                                        )}
                                        {isAligned && (
                                            <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                                                <CheckCircle2 className="w-3 h-3" /> Aligned
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-[15px] font-bold text-gray-900 leading-snug">{cv.description}</h3>
                                </div>

                                {/* 2. Two-Perspective Review Layout */}
                                <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-100">
                                    
                                    {/* Claimant Column */}
                                    <div className="flex-1 p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-4 h-4 text-emerald-600" />
                                                <span className="text-[13px] font-bold text-gray-900 uppercase tracking-wider">Claimant</span>
                                            </div>
                                            {cSat ? (
                                                <span className="flex items-center gap-1 text-[12px] font-bold text-emerald-700"><Check className="w-3.5 h-3.5"/> Supported</span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-[12px] font-bold text-amber-600"><AlertTriangle className="w-3.5 h-3.5"/> Challenged</span>
                                            )}
                                        </div>
                                        
                                        <div className="mb-4">
                                            <p className="text-[13px] text-gray-700 leading-relaxed line-clamp-3">
                                                {formatTextWithHighlights(cv.claimantSummary || "Assessed contract requirement against evidence.")}
                                            </p>
                                        </div>

                                        <button 
                                            onClick={() => toggleReasoning(origIdx, 'claimant')}
                                            className="text-[12px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                                        >
                                            {expandedReasoning.has(`${origIdx}-claimant`) ? 'Hide reasoning' : 'Read reasoning'} 
                                            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedReasoning.has(`${origIdx}-claimant`) ? 'rotate-180' : ''}`} />
                                        </button>

                                        <AnimatePresence>
                                            {expandedReasoning.has(`${origIdx}-claimant`) && (
                                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                                    <div className="pt-4 mt-4 border-t border-gray-100">
                                                        <h5 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Detailed Assessment</h5>
                                                        <p className="text-[13px] text-gray-700 leading-relaxed mb-4">{formatTextWithHighlights(cItem?.explanation || cv.claimantSummary)}</p>
                                                        <h5 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Evidence Used</h5>
                                                        {renderEvidenceRefs(cItem?.evidence_refs || cv.supportingEvidence)}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Skeptic Column */}
                                    <div className="flex-1 p-6 bg-gray-50/30">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <Swords className="w-4 h-4 text-rose-600" />
                                                <span className="text-[13px] font-bold text-gray-900 uppercase tracking-wider">Skeptic</span>
                                            </div>
                                            {!sDisp ? (
                                                <span className="flex items-center gap-1 text-[12px] font-bold text-emerald-700"><Check className="w-3.5 h-3.5"/> No dispute</span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-[12px] font-bold text-rose-600"><AlertTriangle className="w-3.5 h-3.5"/> Objection</span>
                                            )}
                                        </div>

                                        <div className="mb-4">
                                            <p className="text-[13px] text-gray-700 leading-relaxed line-clamp-3">
                                                {formatTextWithHighlights(cv.skepticSummary || "Attempted to falsify claimant assertions.")}
                                            </p>
                                        </div>

                                        <button 
                                            onClick={() => toggleReasoning(origIdx, 'skeptic')}
                                            className="text-[12px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                                        >
                                            {expandedReasoning.has(`${origIdx}-skeptic`) ? 'Hide reasoning' : 'Read reasoning'} 
                                            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedReasoning.has(`${origIdx}-skeptic`) ? 'rotate-180' : ''}`} />
                                        </button>

                                        <AnimatePresence>
                                            {expandedReasoning.has(`${origIdx}-skeptic`) && (
                                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                                    <div className="pt-4 mt-4 border-t border-gray-100">
                                                        <h5 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Detailed Assessment</h5>
                                                        <p className="text-[13px] text-gray-700 leading-relaxed mb-4">{formatTextWithHighlights(sItem?.explanation || cv.skepticSummary)}</p>
                                                        <h5 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Evidence Challenged</h5>
                                                        {renderEvidenceRefs(sItem?.evidence_refs || cv.contradictingEvidence)}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* 3. Judge & Final Verdict */}
                                <div className="bg-blue-50/20 border-t border-gray-200 p-6">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                        <div className="flex items-start gap-3">
                                            <div className="mt-0.5">
                                                <Gavel className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <div>
                                                <h4 className="text-[13px] font-bold text-gray-900 uppercase tracking-wider mb-1">Judge Assessment</h4>
                                                <div className="flex items-center gap-2 text-[12px] mb-2">
                                                    <span className="font-bold text-gray-600">Final Verdict:</span>
                                                    {cv.status === 'VERIFIED' ? (
                                                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">Verified</span>
                                                    ) : cv.status === 'NOT_ADDRESSED' ? (
                                                        <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded">Failed</span>
                                                    ) : (
                                                        <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">Review Needed</span>
                                                    )}
                                                </div>
                                                <p className="text-[13px] text-gray-700 leading-relaxed max-w-4xl">
                                                    {formatTextWithHighlights(cv.judgeReasoning || cv.reason || "Rendered final contract verdict based on agent assessments.")}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action links */}
                                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-blue-100/50 justify-end">
                                        <button 
                                            onClick={() => { if (setActiveTab) setActiveTab('checkpoints'); }}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-bold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 hover:bg-gray-50 rounded-md transition-colors shadow-sm"
                                        >
                                            View Contract Verdict <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                        {(cv.status === 'NOT_ADDRESSED' || cv.status === 'PARTIALLY_VERIFIED') && result?.diagnosticianAnalysis && (
                                            <button 
                                                onClick={() => { if (setActiveTab) setActiveTab('diagnostician'); }}
                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-800 text-[12px] font-bold rounded-md transition-colors shadow-sm"
                                            >
                                                Open Diagnosis <ArrowRight className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default AgentVerdictsView;
