import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ArrowLeft, ChevronDown, Briefcase, Clock, 
    AlertTriangle, CheckCircle2, Zap, Target,
    MessageSquare, RefreshCw, Layers, TrendingUp, Search
} from 'lucide-react';
import { mockInterviews } from './interviewBriefMockData';

const CollapsibleSection = ({ title, icon: Icon, children, defaultOpen = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl overflow-hidden mb-6">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-5 sm:p-6 flex items-center justify-between bg-[#121212] hover:bg-[#1a1a1a] transition-colors"
            >
                <div className="flex items-center gap-3">
                    {Icon && (
                        <div className="p-2 bg-[#1a1a1a] rounded-xl text-theme-text-muted border border-[#2a2a2a]">
                            <Icon size={18} />
                        </div>
                    )}
                    <h2 className="text-lg sm:text-xl font-bold text-theme-text-primary">{title}</h2>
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
                        <div className="p-5 sm:p-6 border-t border-[#1a1a1a]">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const QuestionCard = ({ q }) => {
    const [isRetrying, setIsRetrying] = useState(false);
    const [retryText, setRetryText] = useState("");
    const [showEvidence, setShowEvidence] = useState(false);

    return (
        <div className="bg-[#121212] border border-[#2a2a2a] rounded-2xl p-5 mb-4 relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${q.assessment.status === 'Strong' ? 'bg-green-500' : q.assessment.status === 'Weak' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
            
            <div className="flex justify-between items-start mb-3">
                <div className="flex flex-wrap gap-2 mb-2">
                    <span className="text-[10px] font-bold text-theme-text-muted uppercase tracking-wider bg-[#1a1a1a] px-2 py-0.5 rounded border border-[#2a2a2a]">{q.category}</span>
                    <span className="text-[10px] font-bold text-theme-text-muted uppercase tracking-wider bg-[#1a1a1a] px-2 py-0.5 rounded border border-[#2a2a2a]">{q.type}</span>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${q.assessment.status === 'Strong' ? 'text-green-500 border-green-500/20 bg-green-500/10' : q.assessment.status === 'Weak' ? 'text-red-500 border-red-500/20 bg-red-500/10' : 'text-orange-500 border-orange-500/20 bg-orange-500/10'}`}>
                    {q.assessment.status}
                </span>
            </div>

            <h3 className="text-sm font-bold text-theme-text-primary mb-4">{q.question}</h3>
            
            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl p-4 mb-4">
                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-2">Your Answer</span>
                <p className="text-xs text-theme-text-muted italic">"{q.answer}"</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                {q.assessment.strong.length > 0 && (
                    <div>
                        <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest flex items-center gap-1 mb-2">
                            <CheckCircle2 size={12} /> Strong
                        </span>
                        <ul className="space-y-1">
                            {q.assessment.strong.map((s, i) => <li key={i} className="text-xs text-theme-text-secondary">• {s}</li>)}
                        </ul>
                    </div>
                )}
                {q.assessment.missing.length > 0 && (
                    <div>
                        <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest flex items-center gap-1 mb-2">
                            <AlertTriangle size={12} /> Missing
                        </span>
                        <ul className="space-y-1">
                            {q.assessment.missing.map((m, i) => <li key={i} className="text-xs text-theme-text-secondary">• {m}</li>)}
                        </ul>
                    </div>
                )}
            </div>

            {q.structureAnalysis && (
                <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4 mb-4">
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-1">Structure Analysis</span>
                    <div className="text-xs text-theme-text-muted mb-2">Pattern detected: <strong className="text-blue-300">{q.structureAnalysis.pattern}</strong></div>
                    <div className="text-xs text-blue-200">{q.structureAnalysis.recommendation}</div>
                </div>
            )}

            {q.followUp && (
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 mb-4">
                    <span className="text-[10px] font-bold text-theme-text-muted uppercase tracking-widest block mb-2">Follow-up Intelligence</span>
                    <p className="text-xs text-theme-text-primary font-medium mb-1">"{q.followUp.question}"</p>
                    <p className="text-xs text-theme-text-muted">Observation: {q.followUp.observation}</p>
                </div>
            )}

            {q.retry && (
                <div className="pt-4 border-t border-[#1a1a1a]">
                    {!isRetrying ? (
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-orange-400 font-medium">Why improve? {q.retry.whyImprove}</span>
                            <button 
                                onClick={() => setIsRetrying(true)}
                                className="bg-[#1a1a1a] hover:bg-[#212121] text-theme-text-primary border border-[#2a2a2a] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                            >
                                <RefreshCw size={12} /> Retry Answer
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block">Retry Mode</span>
                            <textarea 
                                value={retryText}
                                onChange={(e) => setRetryText(e.target.value)}
                                className="w-full bg-[#0a0a0a] border border-blue-500/30 rounded-xl p-3 text-sm text-theme-text-primary focus:outline-none focus:border-blue-500 resize-none h-24"
                                placeholder="Type your improved answer here..."
                            ></textarea>
                            <div className="flex gap-2">
                                <button className="bg-blue-600 hover:bg-blue-700 text-theme-text-primary px-4 py-2 rounded-lg text-xs font-bold transition-colors">
                                    Evaluate New Answer
                                </button>
                                <button 
                                    onClick={() => setIsRetrying(false)}
                                    className="bg-transparent text-theme-text-muted hover:text-theme-text-primary px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const InterviewBriefDetail = () => {
    const { appId } = useParams();
    const navigate = useNavigate();
    const [brief, setBrief] = useState(null);

    useEffect(() => {
        // Find the matching mock interview. Defaulting to the first one for demonstration if not found.
        setBrief(mockInterviews[0]);
    }, [appId]);

    if (!brief) {
        return <div className="min-h-screen bg-[#050505] flex justify-center items-center"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans pb-24 lg:pb-12">
            {/* Top Navigation */}
            <div className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-md border-b border-[#1a1a1a] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button 
                    onClick={() => navigate('/app/career/interview-brief')}
                    className="flex items-center gap-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                >
                    <ArrowLeft size={18} />
                    <span className="font-medium">Back to Brief Dashboard</span>
                </button>
                <div className="flex items-center gap-3">
                    <span className="text-xs text-theme-text-disabled font-medium">Confidence: <strong className="text-blue-400">Medium</strong> (Transcript only)</span>
                </div>
            </div>

            <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 mt-4 space-y-8">
                
                {/* 1. Interview Header & Overview */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                            <Zap size={120} />
                        </div>
                        <div className="flex items-center gap-3 mb-6">
                            <span className="px-3 py-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full text-xs font-bold text-theme-text-primary uppercase tracking-wider">{brief.roundType}</span>
                            <span className="text-xs text-theme-text-disabled">{brief.date} • {brief.duration}</span>
                        </div>
                        
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">{brief.role}</h1>
                        <div className="flex items-center gap-2 text-theme-text-muted mb-8">
                            <Briefcase size={16} />
                            <span className="font-bold text-lg">{brief.company}</span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#1a1a1a] pt-6">
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Overall Score</span>
                                <span className="text-2xl font-black text-theme-text-primary">{brief.performance.overall}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Outcome</span>
                                <span className="text-sm font-bold text-theme-text-secondary mt-2 block">{brief.outcome}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Pre-Readiness</span>
                                <span className="text-xl font-black text-theme-text-muted">{brief.preInterviewReadiness}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Job Match</span>
                                <span className="text-xl font-black text-green-500">{brief.jobMatchScore}</span>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-1 space-y-6 flex flex-col justify-between">
                        {/* Biggest Learning / What Mattered Most */}
                        <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-3xl p-6 flex-1">
                            <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest flex items-center gap-1 mb-3">
                                <Activity size={12} /> Biggest Learning
                            </span>
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">{brief.biggestLearning.title}</h3>
                            <p className="text-sm text-theme-text-muted mb-6">{brief.biggestLearning.description}</p>
                            <button className="w-full bg-[#121212] border border-[#2a2a2a] text-theme-text-primary font-bold py-2.5 rounded-xl hover:bg-[#212121] transition-colors text-xs">
                                Practice This
                            </button>
                        </div>
                    </div>
                </div>

                {/* Next Best Action Banner */}
                <div className="bg-blue-600 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_0_40px_rgba(37,99,235,0.15)] border border-blue-500/50">
                    <div>
                        <span className="text-[10px] font-bold text-blue-200 uppercase tracking-widest block mb-2">Next Best Action</span>
                        <h2 className="text-xl md:text-2xl font-bold text-theme-text-primary">{brief.nextBestAction.title}</h2>
                    </div>
                    <button onClick={() => navigate(brief.nextBestAction.link)} className="bg-white text-blue-600 hover:bg-blue-50 font-bold px-6 py-3 rounded-xl whitespace-nowrap transition-colors">
                        Start Practice
                    </button>
                </div>

                {/* 2. Depth Breakpoint & Heatmap */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                        <h3 className="text-sm font-bold text-theme-text-primary mb-6 uppercase tracking-widest flex items-center gap-2">
                            <Layers size={16} className="text-theme-text-muted" /> Depth Breakpoint
                        </h3>
                        <p className="text-sm text-theme-text-muted mb-6">{brief.depthBreakpoint.summary}</p>
                        <div className="space-y-3 relative">
                            <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-[#1a1a1a]"></div>
                            {brief.depthBreakpoint.levels.map((lvl, idx) => (
                                <div key={idx} className="flex items-center gap-4 relative z-10">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-4 border-[#0a0a0a] ${lvl.status === 'Strong' ? 'bg-green-500' : lvl.status === 'Developing' ? 'bg-orange-500' : 'bg-red-500'}`}>
                                        <div className="w-2 h-2 rounded-full bg-white"></div>
                                    </div>
                                    <div className="flex-1 bg-[#121212] border border-[#2a2a2a] p-3 rounded-xl flex justify-between items-center">
                                        <span className="text-sm font-medium text-theme-text-primary">{lvl.level}</span>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider ${lvl.status === 'Strong' ? 'text-green-500' : lvl.status === 'Developing' ? 'text-orange-500' : 'text-red-500'}`}>{lvl.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                        <h3 className="text-sm font-bold text-theme-text-primary mb-6 uppercase tracking-widest flex items-center gap-2">
                            <Target size={16} className="text-theme-text-muted" /> Interview Heatmap
                        </h3>
                        <div className="space-y-4">
                            {brief.heatmap.map((h, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <span className="text-sm text-theme-text-secondary">{h.dimension}</span>
                                    <div className="flex gap-1 w-32 h-6">
                                        <div className={`flex-1 rounded-l-md ${h.status === 'Weak' ? 'bg-red-500/20 border-red-500/50' : h.status === 'Developing' ? 'bg-orange-500/20 border-orange-500/50' : 'bg-green-500'}`}></div>
                                        <div className={`flex-1 ${h.status === 'Weak' ? 'bg-[#1a1a1a]' : h.status === 'Developing' ? 'bg-orange-500' : 'bg-green-500'}`}></div>
                                        <div className={`flex-1 rounded-r-md ${h.status === 'Strong' ? 'bg-green-500' : 'bg-[#1a1a1a]'}`}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 pt-6 border-t border-[#1a1a1a]">
                            <h4 className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-3">Interviewer Follow-up Themes</h4>
                            <div className="flex flex-wrap gap-2">
                                {brief.interviewerFollowUpThemes.map((theme, i) => (
                                    <span key={i} className="text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-lg font-medium">{theme}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Question Map & Analysis */}
                <CollapsibleSection title="Question-Level Intelligence" icon={MessageSquare}>
                    <div className="mb-6 flex flex-wrap gap-2">
                        {['All', 'Technical', 'System Design', 'Project', 'Behavioral'].map(filter => (
                            <button key={filter} className="text-xs font-bold text-theme-text-muted hover:text-theme-text-primary bg-[#1a1a1a] hover:bg-[#212121] px-4 py-2 rounded-xl transition-colors">
                                {filter}
                            </button>
                        ))}
                    </div>
                    <div className="space-y-4">
                        {brief.questions.map((q) => (
                            <QuestionCard key={q.id} q={q} />
                        ))}
                    </div>
                </CollapsibleSection>

                {/* 4. Cross-Module Impact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <CollapsibleSection title="Skill & Roadmap Impact" icon={TrendingUp}>
                        <div className="space-y-6">
                            <div>
                                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block mb-3">Roadmap Updates Recommended</span>
                                <ul className="space-y-2">
                                    {brief.roadmapImpact.add.map((a,i) => <li key={`a-${i}`} className="text-xs text-theme-text-secondary flex items-center gap-2"><span className="text-green-500 font-bold">+</span> {a}</li>)}
                                    {brief.roadmapImpact.reduce.map((r,i) => <li key={`r-${i}`} className="text-xs text-theme-text-disabled flex items-center gap-2"><span className="text-red-500 font-bold">↓</span> {r}</li>)}
                                </ul>
                                <p className="text-xs text-theme-text-disabled mt-3 italic">Reason: {brief.roadmapImpact.reason}</p>
                            </div>
                            <button className="w-full text-xs font-bold bg-[#1a1a1a] text-theme-text-primary hover:bg-[#212121] py-2 rounded-xl border border-[#2a2a2a] transition-colors">
                                Apply to Roadmap
                            </button>
                        </div>
                    </CollapsibleSection>

                    <CollapsibleSection title="Project Defense Analysis" icon={Briefcase}>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between bg-[#121212] border border-[#2a2a2a] p-4 rounded-2xl">
                                <div>
                                    <h4 className="text-sm font-bold text-theme-text-primary">{brief.projectDefense.projectName}</h4>
                                    <span className="text-xs text-theme-text-disabled">Project Score: {brief.projectDefense.score}</span>
                                </div>
                                <button onClick={() => navigate(`/app/career/project-intelligence/${brief.projectDefense.projectId}`)} className="text-xs text-blue-400 hover:text-blue-300 font-bold">View →</button>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest block mb-1">Strong</span>
                                <span className="text-xs text-theme-text-secondary">{brief.projectDefense.strong}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block mb-1">Weak</span>
                                <span className="text-xs text-theme-text-secondary">{brief.projectDefense.weak}</span>
                            </div>
                        </div>
                    </CollapsibleSection>
                </div>

                {/* 5. Missed Opportunities & Revisit Queue */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6">
                        <h3 className="text-sm font-bold text-theme-text-primary mb-4 uppercase tracking-widest flex items-center gap-2">
                            <Search size={16} className="text-orange-500" /> Missed Opportunities
                        </h3>
                        {brief.missedOpportunities.map((m, i) => (
                            <div key={i} className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-2xl">
                                <p className="text-xs text-theme-text-muted mb-2">Question: "{m.question}"</p>
                                <p className="text-xs font-medium text-orange-400 mb-2">Observation: {m.observation}</p>
                                <div className="pt-2 border-t border-[#1a1a1a]">
                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Improvement</span>
                                    <p className="text-xs text-theme-text-secondary">{m.improvement}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6">
                        <h3 className="text-sm font-bold text-theme-text-primary mb-4 uppercase tracking-widest flex items-center gap-2">
                            <Clock size={16} className="text-theme-text-muted" /> Revisit Queue
                        </h3>
                        <div className="space-y-3">
                            {brief.revisitQueue.map((r, i) => (
                                <div key={i} className="flex items-center justify-between bg-[#121212] border border-[#2a2a2a] p-3 rounded-xl">
                                    <span className="text-xs font-medium text-theme-text-primary">{r.topic}</span>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${r.priority === 'High' ? 'text-red-400 bg-red-400/10' : 'text-theme-text-muted bg-[#1a1a1a]'}`}>
                                        {r.priority}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 text-xs font-bold text-theme-text-muted hover:text-theme-text-primary bg-[#1a1a1a] hover:bg-[#212121] py-2.5 rounded-xl transition-colors">
                            Add to Interview Lab
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default InterviewBriefDetail;
