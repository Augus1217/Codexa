import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    CheckCircle2, AlertTriangle, FileCode2, GitCommit, Target, Bug, 
    BookOpen, Gauge, ShieldBan, Crosshair, Wrench, Repeat, Lightbulb,
    Info, ChevronRight, ChevronDown, Check, Circle, Activity, ChevronUp, FileCode
} from 'lucide-react';

const formatTextWithHighlights = (text) => {
    if (!text || typeof text !== 'string') return text;
    const highlightRegex = /\b([0-9a-f]{7,40})\b|\b([a-zA-Z0-9_-]+\.(?:md|js|jsx|ts|tsx|json|yml|yaml|css|html|sol|go|py|rs|c|cpp|h|java))\b/gi;
    const parts = text.split(highlightRegex);
    
    return parts.map((part, i) => {
        if (i % 3 !== 0 && part) {
            return (
                <span key={i} className="inline-block bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 mx-0.5 font-mono text-[13px] text-gray-800 shadow-sm align-baseline tracking-tight">
                    {part}
                </span>
            );
        }
        return <span key={i}>{part}</span>;
    });
};

const SectionHeader = ({ title, description }) => (
    <div className="mb-6">
        <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-widest mb-1.5">{title}</h3>
        {description && <p className="text-[15px] text-gray-500 font-medium leading-relaxed max-w-3xl">{description}</p>}
    </div>
);

const TimelineStep = ({ label, state, isLast }) => {
    // state: 'completed' | 'active' | 'pending'
    return (
        <div className="flex items-center">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] font-bold transition-all
                ${state === 'completed' ? 'text-gray-900 bg-gray-100' : 
                  state === 'active' ? 'text-purple-700 bg-purple-50 ring-1 ring-purple-200' : 
                  'text-gray-400'}`}>
                {state === 'completed' ? <Check className="w-3.5 h-3.5" /> : 
                 state === 'active' ? <Activity className="w-3.5 h-3.5 animate-pulse" /> : 
                 <Circle className="w-3 h-3 border-2 border-gray-300 rounded-full bg-transparent" />}
                {label}
            </div>
            {!isLast && <div className={`w-8 h-[2px] mx-1 ${state === 'completed' ? 'bg-gray-200' : 'bg-gray-100'}`} />}
        </div>
    );
};

const FactorItem = ({ index, title, description }) => {
    const [open, setOpen] = useState(false);
    return (
        <div className="group border-l-2 border-gray-100 hover:border-gray-300 pl-5 py-2 transition-colors cursor-pointer" onClick={() => setOpen(!open)}>
            <div className="flex items-start gap-4">
                <span className="text-xs font-mono font-bold text-gray-400 mt-1">0{index}</span>
                <div className="flex-1">
                    <p className="text-[15px] text-gray-800 font-medium">{title}</p>
                    <AnimatePresence>
                        {open && description && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                <p className="mt-2 text-sm text-gray-500 leading-relaxed">{description}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default function DiagnosticianView({ diag, result }) {
    const [confidenceOpen, setConfidenceOpen] = useState(false);
    const [implTab, setImplTab] = useState('summary'); // summary, files, validation
    const [isStickyContextVisible, setIsStickyContextVisible] = useState(false);
    
    // Fallbacks
    if (!diag) return null;
    
    const { issueClassification, rootCauseAnalysis, impactAssessment, problemScope, recommendation, prevention, confidence, implementation, validation } = diag;

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 400) {
                setIsStickyContextVisible(true);
            } else {
                setIsStickyContextVisible(false);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const timelineState = (step) => {
        // Simple heuristic for timeline progress
        if (step === 'Analysis') return 'completed';
        if (step === 'Root Cause') return 'completed';
        if (step === 'Fix Plan') return 'completed';
        if (step === 'Implementation') {
            if (implementation?.status === 'IMPLEMENTED' || implementation?.status === 'PARTIALLY_IMPLEMENTED') return 'completed';
            if (implementation?.status === 'RECOMMENDATION_ONLY') return 'pending';
            return 'active';
        }
        if (step === 'Validation') {
            if (validation?.result === 'PASSED' || validation?.result === 'FAILED') return 'completed';
            if (implementation?.status === 'IMPLEMENTED') return 'active';
            return 'pending';
        }
        if (step === 'Complete') {
            return validation?.result === 'PASSED' ? 'completed' : 'pending';
        }
        return 'pending';
    };

    return (
        <div className="w-full mx-auto pb-32 px-6 sm:px-10 pt-4">
            
            {/* Sticky Context Bar */}
            <AnimatePresence>
                {isStickyContextVisible && (
                    <motion.div 
                        initial={{ y: -100, opacity: 0 }} 
                        animate={{ y: 0, opacity: 1 }} 
                        exit={{ y: -100, opacity: 0 }}
                        className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm"
                    >
                        <div className="flex items-center gap-4 text-sm font-medium text-gray-800">
                            <span className="font-extrabold text-gray-900 truncate max-w-md">{issueClassification?.primaryCategory?.replace(/_/g, ' ') || 'Issue'}</span>
                            <span className="text-gray-300">•</span>
                            <span className={implementation?.status === 'IMPLEMENTED' ? 'text-emerald-700' : 'text-gray-500'}>
                                {implementation?.status === 'IMPLEMENTED' ? 'Fix Implemented' : 'Analysis Complete'}
                            </span>
                            <span className="text-gray-300">•</span>
                            <span className={validation?.result === 'PASSED' ? 'text-emerald-700' : 'text-gray-500'}>
                                {validation?.result === 'PASSED' ? 'Validation Passed' : 'Pending Validation'}
                            </span>
                        </div>
                        <button className="px-4 py-1.5 bg-gray-900 hover:bg-gray-800 text-theme-text-primary text-sm font-bold rounded-lg transition-colors" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                            Back to Top
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 1. Page Header */}
            <header className="mb-8 border-b border-gray-100 pb-6 mt-6">
                <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-3">
                            {issueClassification?.primaryCategory?.replace(/_/g, ' ') || 'Engineering Diagnosis'}
                        </h1>
                        <p className="text-xl text-gray-500 font-medium leading-relaxed max-w-2xl">
                            {rootCauseAnalysis?.rootCause || "Investigation complete. Root cause and remediation plan established."}
                        </p>
                    </div>
                    
                    <div className="flex flex-col gap-3 min-w-[200px] shrink-0 bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm">
                        <div className="flex justify-between items-center text-[13px]">
                            <span className="text-gray-500 font-bold uppercase tracking-wider">Severity</span>
                            <span className="font-mono font-bold text-gray-900">{impactAssessment?.severity || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center text-[13px]">
                            <span className="text-gray-500 font-bold uppercase tracking-wider">Complexity</span>
                            <span className="font-mono font-bold text-gray-900">{issueClassification?.issueComplexity || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center text-[13px]">
                            <span className="text-gray-500 font-bold uppercase tracking-wider">Recurrence</span>
                            <span className="font-mono font-bold text-gray-900">{rootCauseAnalysis?.recurrenceRisk || 'LOW'}</span>
                        </div>
                        <div className="flex justify-between items-center text-[13px] pt-3 border-t border-gray-200 mt-1 cursor-pointer hover:opacity-80" onClick={() => setConfidenceOpen(!confidenceOpen)}>
                            <span className="text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1">Confidence <Info className="w-3 h-3"/></span>
                            <span className="font-mono font-bold text-emerald-600">{confidence?.score || 0}%</span>
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {confidenceOpen && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                            <div className="bg-gray-50 rounded-xl p-5 mb-8 border border-gray-200">
                                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">Why this confidence?</h4>
                                <p className="text-sm text-gray-700 leading-relaxed mb-3">{confidence?.confidenceRationale || "Based on automated structural and code-level inspection."}</p>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-[13px] text-gray-600 font-medium">
                                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Repository structure inspected
                                    </div>
                                    <div className="flex items-center gap-2 text-[13px] text-gray-600 font-medium">
                                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Code modifications analyzed
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Investigation Timeline */}
                <div className="flex items-center overflow-x-auto pb-2 scrollbar-hidden">
                    <TimelineStep label="Analysis" state={timelineState('Analysis')} />
                    <TimelineStep label="Root Cause" state={timelineState('Root Cause')} />
                    <TimelineStep label="Fix Plan" state={timelineState('Fix Plan')} />
                    <TimelineStep label="Implementation" state={timelineState('Implementation')} />
                    <TimelineStep label="Validation" state={timelineState('Validation')} />
                    <TimelineStep label="Complete" state={timelineState('Complete')} isLast />
                </div>
            </header>

            <div className="space-y-12">
                {/* 2. Root Cause Section */}
                <section>
                    <SectionHeader title="Root Cause" description="Why did this actually happen?" />
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
                        <div className="md:col-span-3 space-y-6">
                            <p className="text-[17px] text-gray-900 font-medium leading-relaxed border-l-2 border-rose-200 pl-4">
                                {formatTextWithHighlights(rootCauseAnalysis?.technicalExplanation || rootCauseAnalysis?.rootCause)}
                            </p>
                            
                            {/* Problem Scope compact UI */}
                            {problemScope?.scope && (
                                <div className="mt-8">
                                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Scope Context</h4>
                                    <div className="inline-flex flex-wrap items-center gap-1 bg-gray-50 p-1 rounded-lg border border-gray-200">
                                        {['INDIVIDUAL', 'CODEBASE', 'PROCESS', 'TOOLING', 'DOCUMENTATION', 'MIXED'].map(s => (
                                            <span key={s} className={`px-4 py-1.5 rounded-md text-[13px] font-bold transition-colors ${problemScope.scope === s ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200' : 'text-gray-500'}`}>
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                    {problemScope.humanErrorAssessment && (
                                        <p className="text-[14px] text-gray-600 mt-4 leading-relaxed max-w-xl">
                                            {problemScope.humanErrorAssessment}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="md:col-span-2">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Contributing Factors</h4>
                            <div className="space-y-1">
                                {rootCauseAnalysis?.contributingFactors?.length > 0 ? (
                                    rootCauseAnalysis.contributingFactors.map((factor, i) => (
                                        <FactorItem key={i} index={i+1} title={factor} />
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-400 italic">No additional factors identified.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Impact Section */}
                <section>
                    <SectionHeader title="Impact" description="What does this affect?" />
                    <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 flex flex-col md:flex-row items-center gap-12">
                        <div className="flex-1">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Affected Areas</h4>
                            <div className="flex flex-wrap gap-2 mb-6">
                                {impactAssessment?.impactAreas?.length > 0 ? (
                                    impactAssessment.impactAreas.map((area, i) => (
                                        <span key={i} className="px-4 py-2 bg-white border border-gray-200 rounded-full text-[13px] font-bold text-gray-700 shadow-sm">
                                            {area.replace(/_/g, ' ')}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-[13px] text-gray-500 font-bold px-4 py-2 bg-white border border-gray-200 rounded-full shadow-sm">General correctness</span>
                                )}
                            </div>
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Blast Radius</h4>
                            <p className="text-[15px] text-gray-800 font-medium">{impactAssessment?.blastRadius || 'Isolated to the specific implementation.'}</p>
                        </div>
                        
                        {/* Subtle visual map */}
                        <div className="hidden md:flex flex-col items-center justify-center shrink-0 w-64 p-6 bg-white rounded-xl border border-gray-100 shadow-sm text-center">
                            <span className="text-[11px] font-bold uppercase text-gray-400 mb-2">Repository</span>
                            <div className="w-[1px] h-4 bg-gray-200 my-1" />
                            <span className="text-[13px] font-extrabold text-gray-800">{issueClassification?.primaryCategory?.replace(/_/g, ' ') || 'Codebase'}</span>
                            <div className="w-[1px] h-4 bg-gray-200 my-1" />
                            <span className="text-[12px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">{impactAssessment?.severity || 'LOW'} SEVERITY</span>
                        </div>
                    </div>
                </section>

                {/* 4. Fix & Implementation Workspace */}
                <section>
                    <SectionHeader title="Implementation Workspace" description="What actually changed?" />
                    
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                        {/* Workspace Header */}
                        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <GitCommit className="w-5 h-5 text-gray-400" />
                                <span className="font-extrabold text-gray-900 text-[14px]">Engineering Action</span>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border
                                ${implementation?.status === 'IMPLEMENTED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                                  implementation?.status === 'PARTIALLY_IMPLEMENTED' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                                  'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                {implementation?.status?.replace(/_/g, ' ') || 'RECOMMENDATION ONLY'}
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex items-center gap-6 px-6 border-b border-gray-100 bg-white pt-2">
                            {['summary', 'files', 'validation'].map(tab => (
                                <button key={tab} onClick={() => setImplTab(tab)}
                                    className={`pb-3 text-[13px] font-bold capitalize transition-colors border-b-2 relative top-[1px]
                                    ${implTab === tab ? 'text-gray-900 border-gray-900' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Workspace Content */}
                        <div className="p-6 bg-white min-h-[250px]">
                            <AnimatePresence mode="wait">
                                {implTab === 'summary' && (
                                    <motion.div key="summary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6 max-w-3xl">
                                        <div>
                                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Recommended Fix</h4>
                                            <p className="text-[15px] text-gray-800 font-medium leading-relaxed">{recommendation?.recommendedFix || "No specific fix generated."}</p>
                                        </div>
                                        {implementation?.objective && (
                                            <div>
                                                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Applied Strategy</h4>
                                                <p className="text-[15px] text-gray-700 leading-relaxed border-l-2 border-gray-200 pl-4">{implementation.objective}</p>
                                            </div>
                                        )}
                                        {result?.branchName && (
                                            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                                                <div>
                                                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">Branch Pushed</span>
                                                    <span className="font-mono text-[14px] text-gray-900 font-bold">{result.branchName}</span>
                                                </div>
                                                <button className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-[13px] font-bold text-gray-800 rounded-lg shadow-sm transition-colors">
                                                    View Branch
                                                </button>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {implTab === 'files' && (
                                    <motion.div key="files" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Files Modified</h4>
                                        {implementation?.filesChanged?.length > 0 ? (
                                            <div className="border border-gray-200 rounded-xl overflow-hidden">
                                                {implementation.filesChanged.map((file, i) => (
                                                    <div key={i} className={`flex items-center justify-between p-3 px-4 ${i !== 0 ? 'border-t border-gray-100' : ''} hover:bg-gray-50 cursor-pointer group`}>
                                                        <div className="flex items-center gap-3">
                                                            <FileCode className="w-4 h-4 text-gray-400" />
                                                            <span className="font-mono text-[13px] text-gray-800 font-medium">{file}</span>
                                                        </div>
                                                        <span className="text-[12px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">View File</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-100 border-dashed">
                                                <p className="text-sm text-gray-500 font-medium">No files were modified in this run.</p>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {implTab === 'validation' && (
                                    <motion.div key="validation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
                                        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                            <h4 className="text-[15px] font-extrabold text-gray-900">Build & Tests</h4>
                                            <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border
                                                ${validation?.result === 'PASSED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                                                  validation?.result === 'FAILED' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                                                {validation?.result || 'NOT VERIFIED'}
                                            </span>
                                        </div>

                                        {validation?.testsRun?.length > 0 && (
                                            <div>
                                                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Tests Executed</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    {validation.testsRun.map((test, i) => (
                                                        <div key={i} className="flex items-center gap-3 bg-gray-50 border border-gray-200 p-3 rounded-lg shadow-sm">
                                                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                                            <span className="font-mono text-[12px] text-gray-700 truncate font-medium">{test}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {validation?.buildStatus && (
                                            <div>
                                                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Build Output</h4>
                                                <div className="bg-[#0D1117] text-[#C9D1D9] font-mono text-[13px] p-5 rounded-xl max-h-64 overflow-y-auto scrollbar-none whitespace-pre-wrap leading-relaxed shadow-inner border border-gray-800">
                                                    {validation.buildStatus.length > 1200 ? validation.buildStatus.substring(0, 1200) + '...\n\n[Output Truncated]' : validation.buildStatus}
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </section>

                {/* 5. Prevent Recurrence & Team Learning */}
                <section>
                    <SectionHeader title="Prevent Recurrence" description="How do we stop this from happening again?" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-6 flex items-center gap-2">
                                <Lightbulb className="w-4 h-4 text-amber-500" /> Actionable Prevention
                            </h4>
                            <div className="space-y-6">
                                {prevention?.automatedChecks?.length > 0 && (
                                    <div>
                                        <h5 className="text-[13px] font-bold text-gray-900 mb-3 uppercase tracking-wider">Automated Checks (CI/CD)</h5>
                                        <ul className="space-y-3">
                                            {prevention.automatedChecks.map((check, i) => (
                                                <li key={i} className="text-[14px] text-gray-600 flex items-start gap-2.5 leading-relaxed">
                                                    <span className="text-gray-300 mt-1">•</span> {check}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {prevention?.processImprovements?.length > 0 && (
                                    <div>
                                        <h5 className="text-[13px] font-bold text-gray-900 mb-3 uppercase tracking-wider mt-6">Process Improvements</h5>
                                        <ul className="space-y-3">
                                            {prevention.processImprovements.map((imp, i) => (
                                                <li key={i} className="text-[14px] text-gray-600 flex items-start gap-2.5 leading-relaxed">
                                                    <span className="text-gray-300 mt-1">•</span> {imp}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-8 shadow-sm">
                            <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-6 flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-indigo-500" /> Team Learning
                            </h4>
                            <div className="space-y-6">
                                <div>
                                    <h5 className="text-[16px] font-extrabold text-indigo-950 mb-3 leading-snug">
                                        {prevention?.teamLearning || "Treat project context and engineering directives as version-controlled infrastructure."}
                                    </h5>
                                    <p className="text-[15px] text-indigo-800 leading-relaxed opacity-90">
                                        {prevention?.recommendedEngineeringPractice || "The issue exposed a gap in standardization. Going forward, apply systematic guardrails rather than relying entirely on manual review."}
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </section>

                {/* 6. What Changed / Summary */}
                <section className="pb-10 border-t border-gray-100 pt-10">
                    <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-widest mb-6">What Changed Summary</h3>
                    <div className="flex flex-col md:flex-row gap-4 items-stretch">
                        <div className="flex-1 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-3">Before</span>
                            <p className="text-[14px] text-gray-600 font-medium leading-relaxed">Issue present: {rootCauseAnalysis?.rootCause || 'Unidentified defect in implementation.'}</p>
                        </div>
                        <div className="flex items-center justify-center shrink-0">
                            <ChevronRight className="w-6 h-6 text-gray-300" />
                        </div>
                        <div className="flex-1 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-3">After</span>
                            <p className="text-[14px] text-gray-900 font-medium leading-relaxed">{implementation?.objective || 'Analysis complete with remediation plan.'}</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
