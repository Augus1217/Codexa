import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ArrowLeft, ChevronDown, Briefcase, Calendar, Link as LinkIcon,
    AlertTriangle, CheckCircle2, Clock, User, Target, Zap, 
    FileText, MessageSquare, Plus, FolderGit2
} from 'lucide-react';
import { mockApplications } from './appCommandCenterMockData';

const CollapsibleSection = ({ title, icon: Icon, children, defaultOpen = true, extraHeader }) => {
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
                    {extraHeader && <div className="ml-4">{extraHeader}</div>}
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

const AppCommandCenterDetail = () => {
    const { appId } = useParams();
    const navigate = useNavigate();
    const [app, setApp] = useState(null);

    useEffect(() => {
        const foundApp = mockApplications.find(a => a.id === appId);
        setApp(foundApp || mockApplications[0]);
    }, [appId]);

    if (!app) {
        return <div className="min-h-screen bg-[#050505] flex justify-center items-center"><div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    const getHealthColor = (health) => {
        switch(health) {
            case 'On Track': return 'text-green-500 bg-green-500/10 border-green-500/20';
            case 'Needs Attention': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
            case 'Deadline Soon': return 'text-red-500 bg-red-500/10 border-red-500/20';
            default: return 'text-theme-text-muted bg-theme-bg-overlay/50 border-theme-border-subtle/50';
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans pb-24 lg:pb-12">
            {/* Top Navigation */}
            <div className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-md border-b border-[#1a1a1a] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button 
                    onClick={() => navigate('/app/career/application-command-center')}
                    className="flex items-center gap-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                >
                    <ArrowLeft size={18} />
                    <span className="font-medium">Back to Command Center</span>
                </button>
                <div className="flex gap-3">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${getHealthColor(app.health)}`}>
                        {app.health}
                    </span>
                    <span className="px-3 py-1.5 rounded-full text-xs font-bold border text-theme-text-secondary bg-[#121212] border-[#2a2a2a] uppercase tracking-wider">
                        {app.stage}
                    </span>
                </div>
            </div>

            <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 mt-4">
                
                {/* 1. Job Summary & Snapshot */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Job Details */}
                    <div className="lg:col-span-2 bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                        <div className="flex items-start justify-between mb-6">
                            <div>
                                <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">{app.role}</h1>
                                <div className="flex items-center gap-2 text-theme-text-muted mb-1">
                                    <Briefcase size={16} />
                                    <span className="font-bold text-lg">{app.company}</span>
                                </div>
                                <div className="text-sm text-theme-text-disabled">
                                    {app.location} • {app.workMode}
                                </div>
                            </div>
                            <div className="bg-[#121212] p-2 rounded-xl border border-[#2a2a2a]">
                                <img src={`https://logo.clearbit.com/${app.company.toLowerCase().replace(/\s/g, '')}.com`} alt={app.company} onError={(e)=>{e.target.style.display='none'}} className="w-12 h-12 rounded-lg object-contain bg-white" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#1a1a1a]">
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Match</span>
                                <span className={`text-xl font-black ${app.jobMatch >= 90 ? 'text-green-500' : 'text-blue-400'}`}>{app.jobMatch}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Readiness</span>
                                <span className="text-xl font-black text-theme-text-primary">{app.readiness}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Alignment</span>
                                <span className="text-xl font-black text-theme-text-primary">{app.careerAlignment}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Interview</span>
                                <span className="text-xl font-black text-orange-500">{app.interviewReadiness}</span>
                            </div>
                        </div>
                    </div>

                    {/* Next Best Action Banner */}
                    <div className="lg:col-span-1 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
                        <div className={`absolute top-0 right-0 w-24 h-24 ${app.health === 'On Track' ? 'bg-green-500/10' : app.health === 'Needs Attention' ? 'bg-orange-500/10' : 'bg-red-500/10'} rounded-bl-full blur-2xl`}></div>
                        <div className="relative z-10">
                            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest flex items-center gap-1 mb-3">
                                <Zap size={12} fill="currentColor" /> Next Best Action
                            </span>
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">{app.nextAction || 'Nothing required'}</h3>
                            <p className="text-sm text-theme-text-muted mb-6">{app.nextActionWhy || 'Application is on track.'}</p>
                        </div>
                        {app.nextAction && (
                            <button className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-zinc-200 transition-colors relative z-10">
                                Execute Command
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* 2. Timeline */}
                        <CollapsibleSection title="Application Timeline" icon={Clock}>
                            <div className="relative border-l-2 border-[#2a2a2a] ml-4 space-y-6 pb-4">
                                {app.timeline.map((event, idx) => (
                                    <div key={idx} className="relative pl-6 group">
                                        <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-[#121212] ${event.type === 'auto' ? 'bg-zinc-500' : 'bg-orange-500'} group-hover:scale-125 transition-transform`}></div>
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                                            <span className="text-xs font-bold text-theme-text-disabled w-16">{event.date}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-theme-text-primary">{event.text}</span>
                                                <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${event.type === 'auto' ? 'bg-theme-bg-overlay text-theme-text-disabled' : 'bg-orange-500/20 text-orange-500'}`}>
                                                    {event.type}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div className="relative pl-6 mt-4">
                                    <div className="absolute -left-[9px] top-2 w-4 h-4 rounded-full border-2 border-[#121212] bg-[#2a2a2a] flex items-center justify-center">
                                        <Plus size={10} className="text-theme-text-disabled" />
                                    </div>
                                    <button className="text-xs font-bold text-theme-text-disabled hover:text-theme-text-primary transition-colors py-1">
                                        Add Manual Event
                                    </button>
                                </div>
                            </div>
                        </CollapsibleSection>

                        {/* 3. Resume & Projects (Context Memory) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <CollapsibleSection title="Resume Version" icon={FileText}>
                                {app.resume ? (
                                    <div className="space-y-4">
                                        <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-2xl">
                                            <h3 className="font-bold text-theme-text-primary mb-1">{app.resume.name}</h3>
                                            <p className="text-xs text-theme-text-disabled mb-3">Created: {app.resume.created} • Optimized for {app.resume.optimizedFor}</p>
                                            
                                            <div className="space-y-3 pt-3 border-t border-[#1a1a1a]">
                                                <div>
                                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Skills Emphasized</span>
                                                    <div className="flex flex-wrap gap-1">
                                                        {app.resume.skillsEmphasized.map((s,i)=><span key={i} className="text-xs bg-[#1a1a1a] text-theme-text-secondary px-2 py-0.5 rounded">{s}</span>)}
                                                    </div>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Version Performance</span>
                                                    <span className="text-xs text-blue-400 font-medium bg-blue-500/10 px-2 py-1 rounded">{app.resume.performance}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button className="w-full text-xs font-bold text-theme-text-muted hover:text-theme-text-primary border border-[#2a2a2a] rounded-xl py-2 transition-colors">
                                            View PDF
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-theme-text-disabled">No resume attached.</p>
                                )}
                            </CollapsibleSection>

                            <CollapsibleSection title="Projects Showcased" icon={FolderGit2}>
                                {app.projectsShowcased.length > 0 ? (
                                    <div className="space-y-3">
                                        {app.projectsShowcased.map((proj, idx) => (
                                            <div key={idx} className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-2xl">
                                                <h3 className="font-bold text-theme-text-primary text-sm mb-1">{proj.name}</h3>
                                                <span className="text-xs text-theme-text-muted bg-[#1a1a1a] px-2 py-1 rounded block mt-2">
                                                    <strong className="text-theme-text-disabled">Why selected:</strong> {proj.why}
                                                </span>
                                            </div>
                                        ))}
                                        <button className="text-xs font-bold text-orange-500 hover:text-orange-400 pt-2 transition-colors">
                                            Review Project Intelligence →
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-theme-text-disabled">No projects specified.</p>
                                )}
                            </CollapsibleSection>
                        </div>

                        {/* 4. Interview Center */}
                        {app.interviews && app.interviews.length > 0 && (
                            <CollapsibleSection title="Interview Memory" icon={MessageSquare}>
                                <div className="space-y-4">
                                    {app.interviews.map((interview, idx) => (
                                        <div key={idx} className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl">
                                            <div className="flex items-center justify-between mb-3 border-b border-[#1a1a1a] pb-3">
                                                <div>
                                                    <h3 className="font-bold text-theme-text-primary">{interview.round}</h3>
                                                    <span className="text-xs text-theme-text-disabled">{interview.date}</span>
                                                </div>
                                                <span className="text-[10px] font-bold text-green-500 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded uppercase tracking-wider">
                                                    {interview.status}
                                                </span>
                                            </div>
                                            
                                            {interview.topics && (
                                                <div className="mb-3">
                                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Topics Covered</span>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {interview.topics.map((t,i)=><span key={i} className="text-xs bg-[#1a1a1a] border border-[#2a2a2a] text-theme-text-secondary px-2 py-0.5 rounded-md">{t}</span>)}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {interview.weaknesses && (
                                                <div className="mb-3 bg-orange-500/5 p-3 rounded-xl border border-orange-500/10">
                                                    <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block mb-1">Detected Weakness</span>
                                                    <span className="text-xs text-orange-400">{interview.weaknesses.join(", ")}</span>
                                                </div>
                                            )}
                                            
                                            {interview.feedback && (
                                                <div className="text-xs text-theme-text-muted">
                                                    <strong className="text-theme-text-secondary">Feedback:</strong> {interview.feedback}
                                                </div>
                                            )}
                                            {interview.notes && (
                                                <div className="text-xs text-theme-text-muted mt-2">
                                                    <strong className="text-theme-text-secondary">Notes:</strong> {interview.notes}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    
                                    <div className="bg-[#1a1a1a] rounded-xl p-4 flex items-center justify-between border border-[#2a2a2a]">
                                        <span className="text-sm font-medium text-theme-text-primary">Post-Interview Learning Insights Generated</span>
                                        <button className="text-xs font-bold bg-white text-black px-3 py-1.5 rounded-lg hover:bg-zinc-200">
                                            Send to Skill Arena
                                        </button>
                                    </div>
                                </div>
                            </CollapsibleSection>
                        )}
                        
                    </div>

                    {/* Right Column */}
                    <div className="lg:col-span-1 space-y-6">
                        
                        {/* 5. Match & Readiness Snapshot */}
                        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6">
                            <h3 className="text-sm font-bold text-theme-text-primary mb-4 uppercase tracking-widest flex items-center gap-2">
                                <Target size={16} className="text-theme-text-muted" /> Match Snapshot
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <span className="text-xs font-bold text-green-500 block mb-2">TOP STRENGTHS</span>
                                    <ul className="space-y-1.5">
                                        {app.strengths.map((s,i) => (
                                            <li key={i} className="text-xs text-theme-text-secondary flex items-start gap-2">
                                                <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                                                {s}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="pt-4 border-t border-[#1a1a1a]">
                                    <span className="text-xs font-bold text-orange-500 block mb-2">IDENTIFIED GAPS</span>
                                    <ul className="space-y-1.5">
                                        {app.gaps.map((g,i) => (
                                            <li key={i} className="text-xs text-theme-text-secondary flex items-start gap-2">
                                                <AlertTriangle size={14} className="text-orange-500 shrink-0 mt-0.5" />
                                                {g}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* 6. Preparation Center */}
                        {app.preparation && (
                            <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6">
                                <h3 className="text-sm font-bold text-theme-text-primary mb-4 uppercase tracking-widest flex items-center gap-2">
                                    <Activity size={16} className="text-theme-text-muted" /> Preparation Center
                                </h3>
                                <div className="flex justify-between text-xs mb-2">
                                    <span className="text-theme-text-muted">Prep Readiness</span>
                                    <span className="font-bold text-theme-text-primary">{app.preparation.readiness}%</span>
                                </div>
                                <div className="w-full bg-[#1a1a1a] h-1.5 rounded-full overflow-hidden mb-6">
                                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${app.preparation.readiness}%` }}></div>
                                </div>

                                <div className="space-y-4">
                                    {app.preparation.inProgress.map((p,i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs">
                                            <div className="w-3 h-3 rounded-full border-2 border-orange-500 shrink-0"></div>
                                            <span className="text-orange-400 font-medium">{p}</span>
                                        </div>
                                    ))}
                                    {app.preparation.notStarted.map((p,i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs">
                                            <div className="w-3 h-3 rounded-full border-2 border-[#2a2a2a] shrink-0"></div>
                                            <span className="text-theme-text-disabled">{p}</span>
                                        </div>
                                    ))}
                                </div>
                                
                                <button className="w-full mt-6 bg-[#121212] border border-[#2a2a2a] text-theme-text-primary hover:bg-[#1a1a1a] py-2 rounded-xl text-xs font-bold transition-colors">
                                    Continue Preparation →
                                </button>
                            </div>
                        )}

                        {/* 7. Upcoming Interview / Action */}
                        {app.upcomingInterview && (
                            <div className="bg-[#0a0a0a] border border-blue-500/30 rounded-3xl p-6 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5"><User size={80}/></div>
                                <h3 className="text-sm font-bold text-blue-400 mb-4 uppercase tracking-widest">Upcoming Interview</h3>
                                <div className="mb-4">
                                    <div className="font-bold text-theme-text-primary text-lg">{app.upcomingInterview.round}</div>
                                    <div className="text-xs text-theme-text-muted">{app.upcomingInterview.date}</div>
                                </div>
                                <div className="space-y-2 mb-6">
                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block">Expected Topics</span>
                                    <div className="flex flex-wrap gap-1">
                                        {app.upcomingInterview.expectedAreas.map((a,i)=><span key={i} className="text-xs bg-[#1a1a1a] text-theme-text-secondary px-2 py-0.5 rounded border border-[#2a2a2a]">{a}</span>)}
                                    </div>
                                </div>
                                <button className="w-full bg-blue-500 hover:bg-blue-600 text-theme-text-primary py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2">
                                    <Zap size={14} fill="currentColor" />
                                    Start Targeted Mock
                                </button>
                            </div>
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
};

export default AppCommandCenterDetail;
