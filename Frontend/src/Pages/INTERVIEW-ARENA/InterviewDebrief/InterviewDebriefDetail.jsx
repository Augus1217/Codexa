import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ArrowLeft, ChevronDown, CheckCircle2, Play, 
    RefreshCw, XOctagon, Zap, ArrowRight, Activity, 
    Target, Plus, Settings, Brain, BookOpen
} from 'lucide-react';
import { mockDebriefs } from './interviewDebriefMockData';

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

const InterviewDebriefDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [debrief, setDebrief] = useState(null);
    const [appliedUpdates, setAppliedUpdates] = useState(false);

    useEffect(() => {
        // Fallback to first mock debrief if no ID matches
        setDebrief(mockDebriefs[0]);
    }, [id]);

    if (!debrief) {
        return <div className="min-h-screen bg-[#050505] flex justify-center items-center"><div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans pb-24 lg:pb-12">
            {/* Top Navigation */}
            <div className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-md border-b border-[#1a1a1a] px-6 py-4 flex items-center gap-4">
                <button 
                    onClick={() => navigate('/app/career/interview-debrief')}
                    className="flex items-center gap-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                >
                    <ArrowLeft size={18} />
                    <span className="font-medium text-sm">Back to Debriefs</span>
                </button>
            </div>

            <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 mt-4 space-y-8">
                
                {/* 1. Header & So What? */}
                <div>
                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-2">Technical Interview • {debrief.date}</span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">{debrief.role}</h1>
                    <p className="text-lg text-theme-text-muted mb-8">{debrief.company}</p>

                    <div className="bg-gradient-to-br from-[#121212] to-[#0a0a0a] border border-[#2a2a2a] rounded-3xl p-6 md:p-8 shadow-xl">
                        <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest flex items-center gap-1 mb-4">
                            <Activity size={12} /> What This Interview Means
                        </span>
                        <p className="text-lg md:text-xl text-theme-text-primary font-medium leading-relaxed mb-6">
                            "{debrief.executiveDebrief.overall}"
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-[#050505] border border-[#1a1a1a] p-5 rounded-2xl">
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-2">Biggest Learning</span>
                                <p className="text-sm text-theme-text-secondary">{debrief.executiveDebrief.biggestLearning}</p>
                            </div>
                            <div className="bg-orange-500/10 border border-orange-500/20 p-5 rounded-2xl flex flex-col justify-between">
                                <div>
                                    <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest block mb-2">Next Best Action</span>
                                    <p className="text-sm text-theme-text-primary font-bold mb-1">{debrief.nextBestAction.title}</p>
                                    <p className="text-xs text-orange-200/60 mb-4">Effort: {debrief.nextBestAction.effort}</p>
                                </div>
                                <button onClick={() => navigate(debrief.nextBestAction.link)} className="bg-orange-500 hover:bg-orange-600 text-theme-text-primary font-bold py-2 px-4 rounded-xl text-xs transition-colors w-fit">
                                    Start Practice
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Keep / Start / Change / Stop Framework */}
                <CollapsibleSection title="Behavioral Strategy Matrix" icon={Target}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-[#0a0a0a] border border-[#212121] p-5 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><CheckCircle2 size={48} className="text-green-500"/></div>
                            <h3 className="text-sm font-black text-green-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <CheckCircle2 size={16} /> Keep
                            </h3>
                            <ul className="space-y-3 relative z-10">
                                {debrief.framework.keep.map((item, i) => (
                                    <li key={i} className="text-sm text-theme-text-secondary flex items-start gap-2">
                                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500/50 shrink-0"></div>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        
                        <div className="bg-[#0a0a0a] border border-[#212121] p-5 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Play size={48} className="text-blue-500"/></div>
                            <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Play size={16} fill="currentColor" /> Start
                            </h3>
                            <ul className="space-y-3 relative z-10">
                                {debrief.framework.start.map((item, i) => (
                                    <li key={i} className="text-sm text-theme-text-secondary flex items-start gap-2">
                                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500/50 shrink-0"></div>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-[#0a0a0a] border border-[#212121] p-5 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><RefreshCw size={48} className="text-orange-500"/></div>
                            <h3 className="text-sm font-black text-orange-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <RefreshCw size={16} /> Change
                            </h3>
                            <ul className="space-y-3 relative z-10">
                                {debrief.framework.change.map((item, i) => (
                                    <li key={i} className="text-sm text-theme-text-secondary flex items-start gap-2">
                                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-500/50 shrink-0"></div>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-[#0a0a0a] border border-[#212121] p-5 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><XOctagon size={48} className="text-red-500"/></div>
                            <h3 className="text-sm font-black text-red-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <XOctagon size={16} /> Stop
                            </h3>
                            <ul className="space-y-3 relative z-10">
                                {debrief.framework.stop.map((item, i) => (
                                    <li key={i} className="text-sm text-theme-text-secondary flex items-start gap-2">
                                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500/50 shrink-0"></div>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </CollapsibleSection>

                {/* 3. Pattern Classification (Recurring vs Resolved) */}
                <CollapsibleSection title="Pattern Classification" icon={Brain}>
                    <div className="space-y-4">
                        {debrief.patterns.map(pattern => (
                            <div key={pattern.id} className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h4 className="font-bold text-theme-text-primary">{pattern.topic}</h4>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                            pattern.status === 'Recurring' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 
                                            pattern.status === 'Resolved' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                                            'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                        }`}>
                                            {pattern.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-theme-text-muted">{pattern.description}</p>
                                </div>
                                {pattern.status === 'Recurring' && (
                                    <button className="text-xs font-bold text-orange-400 bg-[#1a1a1a] hover:bg-[#212121] px-4 py-2 rounded-lg border border-[#2a2a2a] transition-colors whitespace-nowrap">
                                        Add to Roadmap
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </CollapsibleSection>

                {/* 4. Proposed Career Updates */}
                <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                        <div>
                            <h2 className="text-xl font-bold text-theme-text-primary flex items-center gap-2 mb-2">
                                <Settings size={20} className="text-theme-text-muted" />
                                Proposed Career Updates
                            </h2>
                            <p className="text-sm text-theme-text-muted">Based on evidence from this interview, CodeSarthi recommends the following updates to your Career Arena.</p>
                        </div>
                        <button 
                            onClick={() => setAppliedUpdates(true)}
                            disabled={appliedUpdates}
                            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${appliedUpdates ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-white text-black hover:bg-zinc-200'}`}
                        >
                            {appliedUpdates ? 'Updates Applied ✓' : 'Review & Apply All'}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Roadmap Updates */}
                        <div className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl">
                            <h3 className="text-sm font-bold text-theme-text-primary mb-4 border-b border-[#2a2a2a] pb-2">Career Roadmap</h3>
                            <div className="space-y-3 mb-4">
                                {debrief.careerUpdates.roadmap.additions.map((item, i) => (
                                    <div key={`add-${i}`} className="flex items-start gap-2 text-sm">
                                        <Plus size={16} className="text-green-500 mt-0.5 shrink-0" />
                                        <span className="text-theme-text-secondary">{item}</span>
                                    </div>
                                ))}
                                {debrief.careerUpdates.roadmap.priorityChanges.map((item, i) => (
                                    <div key={`pri-${i}`} className="flex items-start gap-2 text-sm">
                                        <ArrowRight size={16} className="text-orange-500 mt-0.5 shrink-0" />
                                        <span className="text-theme-text-secondary">{item.item} <span className="text-xs text-orange-400 bg-orange-500/10 px-1.5 py-0.5 rounded ml-1">{item.change}</span></span>
                                    </div>
                                ))}
                            </div>
                            <p className="text-xs text-theme-text-disabled italic bg-[#0a0a0a] p-3 rounded-xl border border-[#1a1a1a]">
                                Reason: {debrief.careerUpdates.roadmap.reason}
                            </p>
                        </div>

                        {/* Skill Arena Updates */}
                        <div className="space-y-6">
                            <div className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl">
                                <h3 className="text-sm font-bold text-theme-text-primary mb-4 border-b border-[#2a2a2a] pb-2">Skill Arena</h3>
                                {debrief.careerUpdates.skillArena.map((skill, i) => (
                                    <div key={i}>
                                        <span className="text-xs text-theme-text-primary font-medium block mb-2">{skill.skill}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-theme-text-disabled line-through">{skill.previousState}</span>
                                            <ArrowRight size={14} className="text-zinc-600" />
                                            <span className="text-xs font-bold text-orange-400">{skill.newState}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl">
                                <h3 className="text-sm font-bold text-theme-text-primary mb-4 border-b border-[#2a2a2a] pb-2">Project Intelligence</h3>
                                {debrief.careerUpdates.projectIntelligence.map((proj, i) => (
                                    <div key={i}>
                                        <span className="text-xs text-theme-text-primary font-medium block mb-1">{proj.project}</span>
                                        <p className="text-xs text-theme-text-muted">{proj.recommendation}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 5. Before Your Next Interview */}
                <div className="bg-gradient-to-br from-[#0a0a0a] to-[#121212] border border-blue-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
                    <div className="flex items-center gap-3 mb-6 relative z-10">
                        <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
                            <BookOpen size={20} />
                        </div>
                        <h2 className="text-xl font-bold text-theme-text-primary">Interview Memory Card</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 relative z-10">
                        <div>
                            <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-4">Before your next interview, remember:</span>
                            <ul className="space-y-3">
                                {debrief.memoryCard.remember.map((item, i) => (
                                    <li key={i} className="text-sm font-medium text-theme-text-primary flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></div>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-[#050505] border border-[#1a1a1a] rounded-2xl p-5 flex flex-col justify-between">
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-2">Next Practice Scheduled</span>
                                <h3 className="text-lg font-bold text-theme-text-primary mb-1">{debrief.memoryCard.nextPractice}</h3>
                            </div>
                            <button onClick={() => navigate('/app/career/interview-lab')} className="w-full mt-4 text-xs font-bold text-theme-text-primary bg-[#1a1a1a] hover:bg-[#212121] border border-[#2a2a2a] py-2.5 rounded-xl transition-colors">
                                Open Interview Lab
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default InterviewDebriefDetail;
