import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ArrowLeft, MapPin, Building2, Clock, Briefcase, 
    ChevronDown, CheckCircle2, AlertTriangle, Info,
    Target, BookOpen, Layers, ShieldCheck, Zap, ArrowRight,
    Bookmark, Send, Calendar, Check
} from 'lucide-react';
import { mockJobs } from './jobMatchMockData';

// Shared ScoreRing component
const ScoreRing = ({ score, size = 60, strokeWidth = 5 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (score / 100) * circumference;
    
    const getColor = (s) => {
        if (s >= 80) return 'text-green-500';
        if (s >= 60) return 'text-orange-500';
        return 'text-red-500';
    };

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90 w-full h-full">
                <circle
                    className="text-[#2a2a2a] stroke-current"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                <circle
                    className={`${getColor(score)} stroke-current transition-all duration-1000 ease-in-out`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
                />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-theme-text-primary">{score}</span>
            </div>
        </div>
    );
};

const CollapsibleSection = ({ title, icon: Icon, children, defaultOpen = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl overflow-hidden">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-6 flex items-center justify-between bg-[#121212] hover:bg-[#1a1a1a] transition-colors"
            >
                <div className="flex items-center gap-3">
                    {Icon && (
                        <div className="p-2 bg-[#1a1a1a] rounded-xl text-theme-text-muted">
                            <Icon size={18} />
                        </div>
                    )}
                    <h2 className="text-xl font-bold text-theme-text-primary">{title}</h2>
                </div>
                <ChevronDown className={`w-5 h-5 text-theme-text-disabled transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="p-6 border-t border-[#1a1a1a]">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const JobMatchDetail = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        // Fetch job from mock data
        const foundJob = mockJobs.find(j => j.id === jobId);
        if (foundJob) {
            setJob(foundJob);
        } else {
            // Default to first job if not found (for demo purposes)
            setJob(mockJobs[0]);
        }
    }, [jobId]);

    if (!job) {
        return <div className="min-h-screen bg-[#0a0a0a] flex justify-center items-center"><div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    const getDecisionColor = (category) => {
        switch(category) {
            case 'APPLY NOW': return 'text-green-500 bg-green-500/10 border-green-500/30';
            case 'PREPARE THEN APPLY': return 'text-orange-500 bg-orange-500/10 border-orange-500/30';
            case 'STRETCH': return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
            default: return 'text-theme-text-muted bg-theme-bg-overlay/50 border-theme-border-subtle/50';
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans pb-24 lg:pb-12">
            {/* Top Navigation */}
            <div className="sticky top-0 z-40 bg-[#050505]/80 backdrop-blur-md border-b border-[#1a1a1a] px-6 py-4 flex items-center justify-between">
                <button 
                    onClick={() => navigate('/app/career/job-match')}
                    className="flex items-center gap-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                >
                    <ArrowLeft size={18} />
                    <span className="font-medium">Back to Opportunities</span>
                </button>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsSaved(!isSaved)}
                        className={`p-2 rounded-lg border transition-all ${isSaved ? 'bg-orange-500/10 border-orange-500/30 text-orange-500' : 'bg-[#121212] border-[#2a2a2a] text-theme-text-muted hover:text-theme-text-primary'}`}
                    >
                        <Bookmark size={18} className={isSaved ? "fill-orange-500" : ""} />
                    </button>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6 sm:p-8 space-y-8 mt-4">
                
                {/* 39. JOB HEADER */}
                <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 flex gap-6 opacity-30 pointer-events-none">
                        <Target size={120} className="text-zinc-800 -mt-10 -mr-10" />
                    </div>
                    
                    <div className="relative z-10">
                        <div className="flex flex-wrap items-start justify-between gap-6">
                            <div>
                                <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">{job.title}</h1>
                                <div className="text-lg text-theme-text-muted font-medium flex items-center gap-2 mb-6">
                                    <Building2 size={18} />
                                    <span className="text-theme-text-primary">{job.company}</span>
                                </div>
                                
                                <div className="flex flex-wrap gap-3">
                                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121212] border border-[#2a2a2a] text-sm text-theme-text-secondary">
                                        <MapPin size={14} className="text-theme-text-disabled" /> {job.location}
                                    </span>
                                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121212] border border-[#2a2a2a] text-sm text-theme-text-secondary">
                                        <Briefcase size={14} className="text-theme-text-disabled" /> {job.workMode}
                                    </span>
                                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121212] border border-[#2a2a2a] text-sm text-theme-text-secondary">
                                        <Clock size={14} className="text-theme-text-disabled" /> {job.experienceLevel}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-6 p-4 bg-[#121212] border border-[#2a2a2a] rounded-2xl">
                                <div className="flex flex-col items-center">
                                    <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Job Match</span>
                                    <ScoreRing score={job.match.overall} />
                                </div>
                                <div className="w-px bg-[#2a2a2a]"></div>
                                <div className="flex flex-col items-center">
                                    <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Readiness</span>
                                    <ScoreRing score={job.readiness.overall} />
                                </div>
                            </div>
                        </div>

                        {/* Analysis Metadata */}
                        <div className="mt-8 pt-6 border-t border-[#1a1a1a] flex flex-wrap gap-4 text-xs font-medium text-theme-text-disabled">
                            <span className="flex items-center gap-1"><Clock size={12} /> Posted: {job.postedAt}</span>
                            <span className="flex items-center gap-1"><Target size={12} /> Analyzed: {job.analyzedAt}</span>
                            <span className="flex items-center gap-1"><ShieldCheck size={12} /> Confidence: <span className="text-theme-text-primary">{job.confidence}</span></span>
                        </div>
                    </div>
                </div>

                {/* 9. SHOULD I APPLY? */}
                {job.decision && (
                    <div className={`border-2 rounded-3xl p-8 relative overflow-hidden ${job.decisionCategory === 'APPLY NOW' ? 'bg-green-500/5 border-green-500/20' : job.decisionCategory === 'PREPARE THEN APPLY' ? 'bg-orange-500/5 border-orange-500/20' : 'bg-blue-500/5 border-blue-500/20'}`}>
                        <div className="flex flex-col md:flex-row gap-8">
                            <div className="flex-1 space-y-6">
                                <div>
                                    <span className="text-sm font-bold text-theme-text-muted uppercase tracking-widest mb-2 block">Decision</span>
                                    <h2 className={`text-3xl font-black ${job.decisionCategory === 'APPLY NOW' ? 'text-green-500' : job.decisionCategory === 'PREPARE THEN APPLY' ? 'text-orange-500' : 'text-blue-500'}`}>
                                        {job.decision.text}
                                    </h2>
                                </div>
                                
                                <div>
                                    <span className="text-sm font-bold text-theme-text-primary mb-3 block">Why:</span>
                                    <ul className="space-y-2">
                                        {job.decision.why.map((reason, idx) => (
                                            <li key={idx} className="flex items-start gap-2 text-sm text-theme-text-secondary">
                                                <Check size={16} className="text-green-500 shrink-0 mt-0.5" />
                                                {reason}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {job.decision.gaps && job.decision.gaps.length > 0 && (
                                    <div>
                                        <span className="text-sm font-bold text-theme-text-primary mb-3 block">Potential Gaps:</span>
                                        <ul className="space-y-2">
                                            {job.decision.gaps.map((gap, idx) => (
                                                <li key={idx} className="flex items-start gap-2 text-sm text-theme-text-secondary">
                                                    <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
                                                    {gap}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <div className="md:w-64 flex flex-col justify-end">
                                <div className="p-4 bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl mb-4">
                                    <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider block mb-1">Recommended Action</span>
                                    <p className="text-sm font-medium text-theme-text-primary">{job.decision.action}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="flex-1 bg-white text-black font-bold py-3 px-4 rounded-xl hover:bg-zinc-200 transition-colors">
                                        Apply
                                    </button>
                                    <button className="flex-1 bg-[#121212] text-theme-text-primary border border-[#2a2a2a] font-bold py-3 px-4 rounded-xl hover:bg-[#1a1a1a] transition-colors">
                                        Prepare
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* 8. MATCH BREAKDOWN */}
                <CollapsibleSection title="Match Breakdown" icon={Target}>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                        {[
                            { label: 'Role Alignment', score: job.match.roleAlignment },
                            { label: 'Skill Alignment', score: job.match.skillAlignment },
                            { label: 'Project Alignment', score: job.match.projectAlignment },
                            { label: 'Experience', score: job.match.experienceAlignment },
                            { label: 'Resume', score: job.match.resumeAlignment },
                            { label: 'Interview', score: job.match.interviewAlignment },
                        ].map((dim, idx) => (
                            <div key={idx} className="p-4 bg-[#121212] border border-[#1a1a1a] rounded-2xl flex items-center justify-between">
                                <span className="text-sm font-medium text-theme-text-muted">{dim.label}</span>
                                <span className="font-bold text-theme-text-primary">{dim.score}</span>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                        <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />
                        <p className="text-sm text-blue-200/70">
                            <strong>How this score is calculated:</strong> This score is based on available profile evidence (Career Profile, Skill Arena, Projects) compared against the requirements detected from this job description. It is an alignment indicator, not an objective probability of selection.
                        </p>
                    </div>
                </CollapsibleSection>

                {/* 14. EVIDENCE MAPPING (Signature Feature) */}
                <CollapsibleSection title="Requirement Evidence Mapping" icon={Layers}>
                    <div className="space-y-6">
                        {['Must Have', 'Important', 'Nice to Have'].map(category => {
                            const reqs = job.requirements?.filter(r => r.category === category) || [];
                            if (reqs.length === 0) return null;
                            return (
                                <div key={category} className="space-y-3">
                                    <h3 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest border-b border-[#1a1a1a] pb-2">{category}</h3>
                                    {reqs.map(req => (
                                        <div key={req.id} className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="md:w-1/4">
                                                <div className="font-bold text-theme-text-primary text-lg">{req.title}</div>
                                                <div className={`text-xs font-bold mt-1 ${req.evidenceLevel === 'Strong Evidence' ? 'text-green-500' : req.evidenceLevel === 'Moderate Evidence' ? 'text-orange-500' : 'text-theme-text-disabled'}`}>
                                                    {req.evidenceLevel}
                                                </div>
                                            </div>
                                            
                                            <div className="flex-1 flex flex-wrap gap-2 items-center text-sm">
                                                {req.evidenceSource.map((src, idx) => (
                                                    <React.Fragment key={idx}>
                                                        {idx > 0 && <ArrowRight size={14} className="text-zinc-600" />}
                                                        <span className="px-3 py-1 bg-[#1a1a1a] border border-[#333] rounded-md text-theme-text-secondary">
                                                            {src}
                                                        </span>
                                                    </React.Fragment>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </CollapsibleSection>

                {/* 11. JOB GAP ANALYSIS & ROI */}
                {job.gaps && job.gaps.length > 0 && (
                    <CollapsibleSection title="Gap Analysis & Prep ROI" icon={AlertTriangle}>
                        <div className="space-y-4">
                            {job.gaps.map((gap, idx) => (
                                <div key={idx} className="bg-[#121212] border border-[#2a2a2a] p-6 rounded-2xl">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-theme-text-primary">{gap.skill}</h3>
                                            <span className="text-sm text-theme-text-muted">{gap.importance} Importance • {gap.evidence} Evidence</span>
                                        </div>
                                        <div className="px-3 py-1 bg-orange-500/10 text-orange-500 border border-orange-500/20 rounded-full text-xs font-bold">
                                            {gap.gapLevel} Gap
                                        </div>
                                    </div>
                                    <p className="text-sm text-theme-text-secondary mb-4 bg-[#1a1a1a] p-3 rounded-lg border border-[#222]"><span className="font-bold text-theme-text-disabled">Why it matters:</span> {gap.why}</p>
                                    
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 pt-4 border-t border-[#1a1a1a]">
                                        <div className="flex items-center gap-4 text-xs font-medium">
                                            <span className="text-theme-text-muted">Effort: <span className="text-theme-text-primary">{gap.effort}</span></span>
                                            <span className="text-theme-text-muted">Impact: <span className="text-theme-text-primary">{gap.impact}</span></span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-theme-text-primary">{gap.recommendedAction}</span>
                                            <button className="px-3 py-1.5 bg-white text-black font-bold text-xs rounded-lg hover:bg-zinc-200 transition-colors">
                                                Add to Roadmap
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CollapsibleSection>
                )}

                {/* 22. WHAT CHANGES IF I APPLY (Downstream integration) */}
                <CollapsibleSection title="If You Apply" icon={Zap}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-5 bg-[#121212] border border-[#2a2a2a] rounded-2xl">
                            <h4 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest mb-3 flex items-center gap-2"><FileText size={16} /> Resume Strategy</h4>
                            <ul className="space-y-2 text-sm text-theme-text-secondary mb-4">
                                <li><strong className="text-green-500">Emphasize:</strong> {job.resumeStrategy?.emphasize.join(', ')}</li>
                                <li><strong className="text-orange-500">Reduce:</strong> {job.resumeStrategy?.reduceEmphasis.join(', ')}</li>
                            </ul>
                            <button className="text-sm text-theme-text-primary font-medium border-b border-white hover:text-orange-500 hover:border-orange-500 transition-colors">
                                Optimize Resume for this Job →
                            </button>
                        </div>
                        
                        <div className="p-5 bg-[#121212] border border-[#2a2a2a] rounded-2xl">
                            <h4 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest mb-3 flex items-center gap-2"><MapPin size={16} /> Preparation Plan</h4>
                            <div className="text-sm text-theme-text-secondary mb-4 space-y-1">
                                {job.preparationPlan?.tasks.slice(0,3).map((t,i) => <div key={i}>• {t}</div>)}
                                <div className="text-theme-text-disabled text-xs mt-2">Est. effort: {job.preparationPlan?.estimatedEffort}</div>
                            </div>
                            <button className="text-sm text-theme-text-primary font-medium border-b border-white hover:text-orange-500 hover:border-orange-500 transition-colors">
                                Add to Career Roadmap →
                            </button>
                        </div>

                        <div className="p-5 bg-[#121212] border border-[#2a2a2a] rounded-2xl">
                            <h4 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest mb-3 flex items-center gap-2"><BookOpen size={16} /> Interview Focus</h4>
                            <div className="text-sm text-theme-text-secondary mb-4 space-y-1">
                                {job.interviewPrep?.likelyTopics.slice(0,3).map((t,i) => <div key={i}>• {t.topic}</div>)}
                            </div>
                            <button className="text-sm text-theme-text-primary font-medium border-b border-white hover:text-orange-500 hover:border-orange-500 transition-colors">
                                Start Job-Specific Mock →
                            </button>
                        </div>

                        <div className="p-5 bg-[#121212] border border-[#2a2a2a] rounded-2xl">
                            <h4 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest mb-3 flex items-center gap-2"><Building2 size={16} /> Project Showcase</h4>
                            <div className="text-sm text-theme-text-secondary mb-4 space-y-1">
                                {job.resumeStrategy?.projectsToFeature.map((p,i) => <div key={i}>• {p}</div>)}
                            </div>
                            <button className="text-sm text-theme-text-primary font-medium border-b border-white hover:text-orange-500 hover:border-orange-500 transition-colors">
                                Prepare Project Answers →
                            </button>
                        </div>
                    </div>
                </CollapsibleSection>
                
            </div>

            {/* Mobile Sticky Action Bar */}
            <div className="fixed bottom-0 left-0 w-full p-4 bg-[#050505]/90 backdrop-blur-lg border-t border-[#1a1a1a] z-50 flex gap-3 md:hidden">
                <button className="flex-1 bg-[#121212] text-theme-text-primary border border-[#2a2a2a] font-bold py-3 px-4 rounded-xl flex justify-center items-center gap-2">
                    <Bookmark size={18} /> Save
                </button>
                <button className="flex-[2] bg-white text-black font-bold py-3 px-4 rounded-xl flex justify-center items-center gap-2">
                    <Send size={18} /> Apply
                </button>
            </div>
        </div>
    );
};

export default JobMatchDetail;
