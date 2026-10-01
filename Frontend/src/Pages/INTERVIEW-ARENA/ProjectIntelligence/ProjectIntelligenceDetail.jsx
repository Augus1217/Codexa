import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockProjects } from './mockData';
import { 
    ArrowLeft, 
    Github, 
    ExternalLink, 
    AlertTriangle, 
    CheckCircle2, 
    Info, 
    ChevronDown, 
    ShieldAlert,
    Cpu,
    BookOpen,
    Activity,
    Target,
    Zap,
    Briefcase,
    MessageSquare,
    Swords
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Subcomponents ---

const SectionHeader = ({ title, icon: Icon, description }) => (
    <div className="mb-6 border-b border-[#1a1a1a] pb-4">
        <div className="flex items-center gap-3 mb-2">
            {Icon && <Icon className="text-theme-text-disabled" size={20} />}
            <h2 className="text-xl font-bold text-theme-text-primary tracking-tight">{title}</h2>
        </div>
        {description && <p className="text-sm text-theme-text-muted">{description}</p>}
    </div>
);

const ScoreBadge = ({ score, size = 'md' }) => {
    const getColor = (s) => {
        if (s >= 80) return 'text-green-400 bg-green-500/10 border-green-500/20';
        if (s >= 60) return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
        return 'text-red-400 bg-red-500/10 border-red-500/20';
    };
    
    return (
        <div className={`flex items-center justify-center font-bold border rounded-lg ${getColor(score)} ${size === 'lg' ? 'text-2xl px-4 py-2' : 'text-lg px-3 py-1'}`}>
            {score}
        </div>
    );
};

const EvidenceRow = ({ label, status, why, improvement }) => (
    <div className="border border-[#1a1a1a] bg-[#121212] rounded-xl p-5 mb-4 last:mb-0 hover:border-[#2a2a2a] transition-colors">
        <div className="flex justify-between items-start mb-4">
            <h3 className="font-semibold text-theme-text-primary text-base">{label}</h3>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                status === 'Strong evidence' ? 'bg-green-500/10 text-green-400' :
                status === 'Moderate evidence' ? 'bg-orange-500/10 text-orange-400' :
                status === 'Limited evidence' ? 'bg-red-500/10 text-red-400' :
                'bg-theme-bg-overlay text-theme-text-muted'
            }`}>
                {status}
            </span>
        </div>
        
        {why && why.length > 0 && (
            <div className="mb-4">
                <span className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-2 block">Why:</span>
                <ul className="space-y-1.5">
                    {why.map((item, i) => (
                        <li key={i} className="flex gap-2 text-sm text-theme-text-secondary">
                            <span className="text-theme-text-disabled shrink-0">•</span> {item}
                        </li>
                    ))}
                </ul>
            </div>
        )}
        
        {improvement && (
            <div className="mt-4 pt-4 border-t border-[#1a1a1a]">
                <span className="text-xs font-semibold text-orange-500 uppercase tracking-wider mb-2 block">Potential Improvement:</span>
                <p className="text-sm text-theme-text-secondary flex items-start gap-2">
                    <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
                    {improvement}
                </p>
            </div>
        )}
    </div>
);

const SkillAccordion = ({ skillInfo }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border border-[#1a1a1a] bg-[#121212] rounded-xl mb-3 overflow-hidden transition-colors hover:border-[#2a2a2a]">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-4 text-left focus:outline-none"
            >
                <div className="flex items-center gap-4">
                    <span className="font-semibold text-theme-text-primary text-base">{skillInfo.skill}</span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        skillInfo.confidence === 'Strong evidence' ? 'text-green-400 bg-green-500/10' :
                        skillInfo.confidence === 'Moderate evidence' ? 'text-orange-400 bg-orange-500/10' :
                        'text-theme-text-muted bg-theme-bg-overlay'
                    }`}>
                        {skillInfo.confidence}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-theme-text-disabled">Why?</span>
                    <ChevronDown size={16} className={`text-theme-text-disabled transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 pb-4 pt-1 border-t border-[#1a1a1a] bg-[#0a0a0a]/50">
                            <div className="mb-3">
                                <span className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-2 block mt-3">Evidence:</span>
                                <ul className="space-y-1">
                                    {skillInfo.evidence.map((ev, i) => (
                                        <li key={i} className="flex gap-2 text-sm text-theme-text-secondary">
                                            <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" /> {ev}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            {skillInfo.limitations && skillInfo.limitations.length > 0 && (
                                <div>
                                    <span className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-2 block">Limitations / Gaps:</span>
                                    <ul className="space-y-1">
                                        {skillInfo.limitations.map((lim, i) => (
                                            <li key={i} className="flex gap-2 text-sm text-theme-text-muted">
                                                <AlertTriangle size={16} className="text-orange-500/70 shrink-0 mt-0.5" /> {lim}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// --- Main Component ---

const ProjectIntelligenceDetail = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    
    // Fallback to first project if not found for demo purposes
    const project = mockProjects.find(p => p.id === projectId) || mockProjects[0];
    
    // Mock State for defense mode
    const [defenseModeActive, setDefenseModeActive] = useState(false);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 font-sans p-6 sm:p-8">
            <div className="max-w-5xl mx-auto">
                
                {/* Back Navigation */}
                <button 
                    onClick={() => navigate('/app/career/project-intelligence')}
                    className="flex items-center gap-2 text-theme-text-muted hover:text-theme-text-primary transition-colors text-sm font-medium mb-8"
                >
                    <ArrowLeft size={16} /> Back to Portfolio
                </button>

                {/* 1. PROJECT OVERVIEW HERO */}
                <div className="bg-[#121212] border border-[#1a1a1a] rounded-2xl p-6 sm:p-8 mb-10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <FolderKanban size={160} />
                    </div>
                    
                    <div className="relative z-10">
                        <div className="flex flex-wrap gap-2 mb-4">
                            <span className="px-2 py-1 bg-theme-bg-overlay text-theme-text-secondary text-[10px] uppercase font-bold tracking-wider rounded">{project.category}</span>
                            <span className="px-2 py-1 bg-theme-bg-overlay text-theme-text-secondary text-[10px] uppercase font-bold tracking-wider rounded">Stage {project.maturityStage.stage}: {project.maturityStage.label}</span>
                        </div>
                        
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-3">{project.name}</h1>
                        <p className="text-lg text-theme-text-muted max-w-2xl mb-8">{project.description}</p>
                        
                        <div className="flex flex-wrap items-center gap-4 mb-8">
                            {project.repositoryUrl && (
                                <a href={project.repositoryUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-theme-text-secondary hover:text-theme-text-primary transition-colors">
                                    <Github size={18} /> View Repository
                                </a>
                            )}
                            {project.liveUrl && (
                                <a href={project.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-theme-text-secondary hover:text-theme-text-primary transition-colors">
                                    <ExternalLink size={18} /> Live Deployment
                                </a>
                            )}
                        </div>

                        {/* Top Level Score */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 bg-theme-bg-primary/50 border border-[#2a2a2a] rounded-xl">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-widest text-theme-text-disabled block mb-1">Project Intelligence Score</span>
                                <div className="flex items-end gap-3">
                                    <span className="text-5xl font-extrabold text-theme-text-primary">{project.analysis.overallScore}</span>
                                    <span className="text-xl text-zinc-600 font-medium mb-1">/ 100</span>
                                </div>
                            </div>
                            <div className="sm:ml-4 sm:pl-8 sm:border-l border-[#2a2a2a] flex-1">
                                <p className="text-xs text-theme-text-muted leading-relaxed flex items-start gap-2">
                                    <Info size={16} className="shrink-0 mt-0.5 text-theme-text-disabled" />
                                    This score is a CodeSarthi product indicator based on the available project evidence in the repository and description. It is not a definitive measure of software quality or employability.
                                </p>
                            </div>
                        </div>

                        {/* Score Breakdown Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
                            {[
                                { label: 'Engineering Evidence', score: project.analysis.engineeringEvidence },
                                { label: 'Technical Depth', score: project.analysis.technicalDepth },
                                { label: 'Architecture', score: project.analysis.architecture },
                                { label: 'Documentation', score: project.analysis.documentation },
                                { label: 'Career Relevance', score: project.analysis.careerRelevance },
                                { label: 'Interview Readiness', score: project.analysis.interviewReadiness },
                            ].map(metric => (
                                <div key={metric.label} className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-lg p-3 text-center">
                                    <div className="text-lg font-bold text-theme-text-primary mb-1">{metric.score}</div>
                                    <div className="text-[9px] uppercase tracking-wider text-theme-text-disabled font-semibold">{metric.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-2 space-y-10">
                        
                        {/* 2. ENGINEERING EVIDENCE */}
                        <section>
                            <SectionHeader 
                                title="Engineering Evidence" 
                                icon={Cpu} 
                                description="Evaluation of technical implementation practices based on available repository evidence."
                            />
                            {project.engineeringEvidenceDetails.length > 0 ? (
                                project.engineeringEvidenceDetails.map((evidence, idx) => (
                                    <EvidenceRow key={idx} {...evidence} />
                                ))
                            ) : (
                                <div className="p-6 text-center border border-[#1a1a1a] border-dashed rounded-xl">
                                    <p className="text-sm text-theme-text-disabled">Not enough information available to assess specific engineering dimensions.</p>
                                </div>
                            )}
                        </section>

                        {/* 3. SKILL EVIDENCE MAP */}
                        <section>
                            <SectionHeader 
                                title="Skill Evidence Map" 
                                icon={Target} 
                                description="Skills demonstrated by this project based on explicit code usage and structural patterns."
                            />
                            <div>
                                {project.skillEvidence.map((skill, idx) => (
                                    <SkillAccordion key={idx} skillInfo={skill} />
                                ))}
                            </div>
                        </section>

                        {/* 4. ARCHITECTURE INTELLIGENCE */}
                        <section>
                            <SectionHeader 
                                title="Architecture Intelligence" 
                                icon={Activity} 
                                description="Visualized application structure based on detected repository organization."
                            />
                            <div className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <span className="text-sm font-semibold text-theme-text-secondary">Architecture Strength</span>
                                    <ScoreBadge score={project.architectureIntelligence.score} />
                                </div>

                                {project.architectureIntelligence.visualFlow.length > 0 ? (
                                    <div className="mb-8 p-6 bg-theme-bg-primary rounded-lg border border-[#1a1a1a] font-mono text-sm text-theme-text-secondary">
                                        {project.architectureIntelligence.visualFlow.map((node, i) => (
                                            <div key={i} className="flex flex-col items-center">
                                                <div className="px-4 py-2 border border-theme-border-subtle rounded bg-theme-bg-elevated">{node}</div>
                                                {i < project.architectureIntelligence.visualFlow.length - 1 && (
                                                    <div className="h-6 w-px bg-zinc-700 my-1"></div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-theme-text-disabled mb-6 italic">Architecture visualization requires more structural repository evidence.</p>
                                )}

                                <div className="grid sm:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-3">Observations</h4>
                                        <ul className="space-y-2">
                                            {project.architectureIntelligence.observations.length > 0 ? project.architectureIntelligence.observations.map((obs, i) => (
                                                <li key={i} className="text-sm text-theme-text-secondary flex items-start gap-2">
                                                    <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                                                    {obs}
                                                </li>
                                            )) : <li className="text-sm text-zinc-600">No specific observations available.</li>}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-3">Potential Risks</h4>
                                        <ul className="space-y-2">
                                            {project.architectureIntelligence.risks.length > 0 ? project.architectureIntelligence.risks.map((risk, i) => (
                                                <li key={i} className="text-sm text-theme-text-secondary flex items-start gap-2">
                                                    <AlertTriangle size={16} className="text-orange-500 shrink-0 mt-0.5" />
                                                    {risk}
                                                </li>
                                            )) : <li className="text-sm text-zinc-600">No specific risks detected.</li>}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* 5. INTERVIEW INTELLIGENCE */}
                        <section>
                            <SectionHeader 
                                title="Interview Intelligence" 
                                icon={MessageSquare} 
                                description="Preparation context and likely discussion topics for technical interviews."
                            />
                            
                            <div className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-6 mb-6">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-sm font-semibold text-theme-text-secondary">Readiness Score</span>
                                    <ScoreBadge score={project.interviewIntelligence.readinessScore} size="lg" />
                                </div>
                                
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                                    {Object.entries(project.interviewIntelligence.categories).map(([key, val]) => (
                                        <div key={key}>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-theme-text-muted">{key}</span>
                                                <span className="text-theme-text-primary font-semibold">{val}</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-[#2a2a2a] rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full ${val >= 75 ? 'bg-green-500' : val >= 60 ? 'bg-orange-500' : 'bg-red-500'}`} 
                                                    style={{ width: `${val}%` }} 
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div>
                                    <h4 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-3">Potential Interview Questions</h4>
                                    <div className="space-y-3">
                                        {project.interviewIntelligence.potentialQuestions.map((q, i) => (
                                            <div key={i} className="p-3 bg-theme-bg-primary border border-[#2a2a2a] rounded-lg">
                                                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider mb-1 block">{q.category}</span>
                                                <p className="text-sm text-zinc-200">"{q.question}"</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Defense Mode Entry */}
                            {!defenseModeActive ? (
                                <div className="bg-gradient-to-r from-orange-500/10 to-transparent border border-orange-500/20 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-theme-text-primary flex items-center gap-2 mb-1">
                                            <Swords className="text-orange-500" size={20} /> Defend Your Project
                                        </h3>
                                        <p className="text-sm text-theme-text-muted">Engage in a mock interview where the AI acts as a skeptical technical interviewer assessing your architecture choices.</p>
                                    </div>
                                    <button 
                                        onClick={() => setDefenseModeActive(true)}
                                        className="shrink-0 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-theme-text-primary font-semibold rounded-xl transition-colors"
                                    >
                                        Start Defense
                                    </button>
                                </div>
                            ) : (
                                <div className="bg-[#121212] border border-[#2a2a2a] rounded-xl p-6">
                                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#1a1a1a]">
                                        <h3 className="text-lg font-bold text-theme-text-primary flex items-center gap-2">
                                            <Swords className="text-orange-500" size={20} /> Project Defense Mode
                                        </h3>
                                        <button onClick={() => setDefenseModeActive(false)} className="text-xs text-theme-text-disabled hover:text-theme-text-primary uppercase tracking-wider font-bold">End Session</button>
                                    </div>
                                    
                                    {/* Mock Chat UI */}
                                    <div className="space-y-4 mb-4 h-64 overflow-y-auto pr-2 custom-scrollbar">
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
                                                <Target size={14} className="text-orange-500" />
                                            </div>
                                            <div className="bg-[#1a1a1a] rounded-2xl rounded-tl-none p-3 text-sm text-zinc-200">
                                                You chose MongoDB for this project over a relational database like PostgreSQL. Why?
                                            </div>
                                        </div>
                                        
                                        <div className="flex gap-3 flex-row-reverse">
                                            <div className="w-8 h-8 rounded-full bg-theme-bg-overlay border border-theme-border-subtle flex items-center justify-center shrink-0">
                                                <span className="text-xs font-bold text-theme-text-muted">ME</span>
                                            </div>
                                            <div className="bg-orange-500 text-theme-text-primary rounded-2xl rounded-tr-none p-3 text-sm">
                                                I used it because it's flexible and easy to set up for a fast prototype.
                                            </div>
                                        </div>
                                        
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
                                                <Target size={14} className="text-orange-500" />
                                            </div>
                                            <div className="bg-[#1a1a1a] rounded-2xl rounded-tl-none p-3 text-sm text-zinc-200">
                                                That's a general benefit of NoSQL. But considering this is a "Developer Career Platform" which typically involves highly structured relational data (Users, Resumes, Jobs), what specific requirement made a document store preferable?
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="relative mt-4">
                                        <input 
                                            type="text" 
                                            placeholder="Type your response..."
                                            className="w-full bg-theme-bg-primary border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-theme-text-primary outline-none focus:border-orange-500/50"
                                        />
                                        <span className="absolute right-3 top-3 text-[10px] text-theme-text-disabled uppercase tracking-widest font-bold">Press Enter</span>
                                    </div>
                                </div>
                            )}
                        </section>

                    </div>

                    {/* RIGHT COLUMN (Sidebar metrics) */}
                    <div className="space-y-6">
                        
                        {/* CAREER VALUE */}
                        <div className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-5">
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#1a1a1a]">
                                <Briefcase className="text-theme-text-disabled" size={18} />
                                <h3 className="font-bold text-theme-text-primary text-base">Career Value</h3>
                            </div>
                            
                            <div className="mb-4">
                                <span className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider block mb-2">Strong Evidence Of:</span>
                                <div className="flex flex-wrap gap-2">
                                    {project.careerValue.strongEvidenceOf.map((val, i) => (
                                        <span key={i} className="px-2 py-1 bg-green-500/10 text-green-400 text-[11px] font-medium rounded border border-green-500/20">{val}</span>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="mb-5">
                                <span className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider block mb-2">Potentially Underrepresented:</span>
                                <div className="flex flex-wrap gap-2">
                                    {project.careerValue.underrepresented.map((val, i) => (
                                        <span key={i} className="px-2 py-1 bg-theme-bg-overlay text-theme-text-muted text-[11px] font-medium rounded border border-theme-border-subtle">{val}</span>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <span className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider block mb-3">Target Role Alignment:</span>
                                <div className="space-y-2">
                                    {Object.entries(project.careerValue.roleAlignment).map(([role, status]) => (
                                        <div key={role} className="flex justify-between items-center text-sm">
                                            <span className="text-theme-text-secondary">{role}</span>
                                            <span className={`font-semibold text-xs ${status === 'Strong' ? 'text-green-400' : status === 'Moderate' ? 'text-orange-400' : 'text-theme-text-disabled'}`}>
                                                {status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* RESUME INTELLIGENCE */}
                        <div className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-5">
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#1a1a1a]">
                                <BookOpen className="text-theme-text-disabled" size={18} />
                                <h3 className="font-bold text-theme-text-primary text-base">Resume Value</h3>
                            </div>
                            
                            {project.resumeIntelligence.currentText ? (
                                <>
                                    <div className="mb-4">
                                        <span className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider block mb-1">Current Representation (Weak)</span>
                                        <p className="text-sm text-theme-text-muted italic bg-theme-bg-primary p-3 rounded-lg border border-[#1a1a1a]">"{project.resumeIntelligence.currentText}"</p>
                                    </div>
                                    <div className="mb-4">
                                        <span className="text-xs font-semibold text-orange-500 uppercase tracking-wider block mb-1">CodeSarthi Recommendation (Better)</span>
                                        <p className="text-sm text-theme-text-primary bg-orange-500/5 p-3 rounded-lg border border-orange-500/20">"{project.resumeIntelligence.recommendedText}"</p>
                                    </div>
                                    <p className="text-xs text-theme-text-disabled flex items-start gap-1.5 mb-4">
                                        <Info size={14} className="shrink-0 mt-0.5" />
                                        {project.resumeIntelligence.note}
                                    </p>
                                    <button 
                                        onClick={() => navigate('/app/career/resume-studio')}
                                        className="w-full py-2 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-sm font-semibold text-theme-text-primary rounded-lg transition-colors border border-[#2a2a2a]"
                                    >
                                        Improve in Resume Studio
                                    </button>
                                </>
                            ) : (
                                <p className="text-sm text-theme-text-disabled">Not enough content to generate resume recommendations.</p>
                            )}
                        </div>

                        {/* PROJECT GAPS & IMPROVEMENT PLAN */}
                        <div className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-5">
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#1a1a1a]">
                                <ShieldAlert className="text-orange-500" size={18} />
                                <h3 className="font-bold text-theme-text-primary text-base">Project Gaps</h3>
                            </div>

                            {project.projectGaps.length > 0 ? (
                                <div className="space-y-4">
                                    {project.projectGaps.map((gap, i) => (
                                        <div key={i} className="bg-theme-bg-primary border border-[#2a2a2a] rounded-lg p-3">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="text-sm font-bold text-zinc-200">{gap.title}</h4>
                                                <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${gap.impact === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                                    {gap.impact} Impact
                                                </span>
                                            </div>
                                            <p className="text-xs text-theme-text-muted mb-3">{gap.evidence}</p>
                                            <div className="pt-2 border-t border-[#1a1a1a]">
                                                <span className="text-[10px] uppercase font-bold text-orange-500 tracking-wider block mb-1">Recommended Action</span>
                                                <p className="text-xs text-theme-text-secondary">{gap.action}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-theme-text-disabled flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-green-500" /> No critical gaps detected.
                                </p>
                            )}
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default ProjectIntelligenceDetail;
