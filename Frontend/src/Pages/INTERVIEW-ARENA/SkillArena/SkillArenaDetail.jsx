import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ArrowLeft, Target, Briefcase, ChevronDown, CheckCircle2, AlertTriangle, 
    Info, BookOpen, Layers, ShieldCheck, Zap, ArrowRight, Activity, Database, GitBranch
} from 'lucide-react';
import { mockSkills } from './skillArenaMockData';
import SkillPracticeModal from './SkillPracticeModal';

const CollapsibleSection = ({ title, icon: Icon, children, defaultOpen = true, extraHeader }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl overflow-hidden mb-6">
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
                        <div className="p-6 border-t border-[#1a1a1a]">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const SkillArenaDetail = () => {
    const { skillId } = useParams();
    const navigate = useNavigate();
    const [skill, setSkill] = useState(null);
    const [activePractice, setActivePractice] = useState(null);

    useEffect(() => {
        const foundSkill = mockSkills.find(s => s.id === skillId);
        setSkill(foundSkill || mockSkills[0]);
    }, [skillId]);

    if (!skill) {
        return <div className="min-h-screen bg-[#0a0a0a] flex justify-center items-center"><div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    const getStateColor = (state) => {
        switch(state) {
            case 'Strong Evidence': return 'text-green-500 bg-green-500/10 border-green-500/20';
            case 'Developing': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
            case 'Practicing': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
            case 'Needs Attention': return 'text-red-500 bg-red-500/10 border-red-500/20';
            default: return 'text-theme-text-muted bg-theme-bg-overlay/50 border-theme-border-subtle/50';
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans pb-24 lg:pb-12">
            {/* Top Navigation */}
            <div className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-md border-b border-[#1a1a1a] px-6 py-4 flex items-center justify-between">
                <button 
                    onClick={() => navigate('/app/career/skill-arena')}
                    className="flex items-center gap-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                >
                    <ArrowLeft size={18} />
                    <span className="font-medium">Back to Skill Arena</span>
                </button>
            </div>

            <div className="max-w-4xl mx-auto p-6 sm:p-8 space-y-8 mt-4">
                
                {/* 1. Skill Header */}
                <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 flex gap-6 opacity-30 pointer-events-none">
                        <Target size={120} className="text-zinc-800 -mt-10 -mr-10" />
                    </div>
                    
                    <div className="relative z-10">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                            <div>
                                <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-3">{skill.name}</h1>
                                <div className="flex flex-wrap gap-3 mb-6">
                                    <span className={`px-3 py-1.5 rounded-full text-sm font-bold border ${getStateColor(skill.state)}`}>
                                        State: {skill.state}
                                    </span>
                                    <span className="px-3 py-1.5 rounded-full bg-[#121212] border border-[#2a2a2a] text-sm text-theme-text-secondary flex items-center gap-1.5">
                                        <ShieldCheck size={14} className="text-theme-text-disabled" /> Evidence: {skill.evidenceStrength}
                                    </span>
                                    <span className="px-3 py-1.5 rounded-full bg-[#121212] border border-[#2a2a2a] text-sm text-theme-text-secondary flex items-center gap-1.5">
                                        <Activity size={14} className="text-theme-text-disabled" /> Confidence: {skill.confidence}
                                    </span>
                                </div>
                                <div className="bg-[#121212] border border-[#1a1a1a] p-4 rounded-2xl max-w-2xl">
                                    <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest block mb-2">Why This Matters</span>
                                    <p className="text-sm text-theme-text-secondary">{skill.whyMatters}</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 min-w-[200px]">
                                <div className="bg-[#121212] border border-[#1a1a1a] p-3 rounded-xl flex justify-between items-center">
                                    <span className="text-xs text-theme-text-disabled font-bold uppercase">Career Relevance</span>
                                    <span className={`text-sm font-bold ${skill.relevance.career === 'High' ? 'text-green-500' : 'text-orange-500'}`}>{skill.relevance.career}</span>
                                </div>
                                <div className="bg-[#121212] border border-[#1a1a1a] p-3 rounded-xl flex justify-between items-center">
                                    <span className="text-xs text-theme-text-disabled font-bold uppercase">Job Relevance</span>
                                    <span className={`text-sm font-bold ${skill.relevance.job === 'High' ? 'text-green-500' : 'text-orange-500'}`}>{skill.relevance.job}</span>
                                </div>
                                <div className="bg-[#121212] border border-[#1a1a1a] p-3 rounded-xl flex justify-between items-center">
                                    <span className="text-xs text-theme-text-disabled font-bold uppercase">Interview</span>
                                    <span className={`text-sm font-bold ${skill.relevance.interview === 'High' ? 'text-green-500' : 'text-orange-500'}`}>{skill.relevance.interview}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. KNOW -> DO -> SHOW Triangle */}
                <div className="bg-gradient-to-br from-[#121212] to-[#0a0a0a] border border-[#2a2a2a] rounded-3xl p-8 relative overflow-hidden">
                    <h2 className="text-xl font-bold text-theme-text-primary mb-6 text-center">Skill Capability Profile</h2>
                    
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 mb-8">
                        {/* KNOW */}
                        <div className="flex flex-col items-center">
                            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-3 border-2 ${skill.triangle.know === 'Strong' ? 'bg-green-500/10 border-green-500/30 text-green-500' : skill.triangle.know === 'Moderate' ? 'bg-orange-500/10 border-orange-500/30 text-orange-500' : 'bg-theme-bg-overlay border-theme-border-subtle text-theme-text-muted'}`}>
                                <BookOpen size={32} />
                            </div>
                            <span className="text-sm font-bold text-theme-text-primary mb-1">KNOW</span>
                            <span className="text-xs text-theme-text-muted">Understand Concepts</span>
                            <span className={`text-xs font-bold mt-2 ${skill.triangle.know === 'Strong' ? 'text-green-500' : skill.triangle.know === 'Moderate' ? 'text-orange-500' : 'text-theme-text-disabled'}`}>{skill.triangle.know}</span>
                        </div>
                        
                        <ArrowRight className="hidden md:block text-zinc-700" size={24} />

                        {/* DO */}
                        <div className="flex flex-col items-center">
                            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-3 border-2 ${skill.triangle.do === 'Strong' ? 'bg-green-500/10 border-green-500/30 text-green-500' : skill.triangle.do === 'Developing' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-theme-bg-overlay border-theme-border-subtle text-theme-text-muted'}`}>
                                <Zap size={32} />
                            </div>
                            <span className="text-sm font-bold text-theme-text-primary mb-1">DO</span>
                            <span className="text-xs text-theme-text-muted">Apply in Practice</span>
                            <span className={`text-xs font-bold mt-2 ${skill.triangle.do === 'Strong' ? 'text-green-500' : skill.triangle.do === 'Developing' ? 'text-blue-400' : 'text-theme-text-disabled'}`}>{skill.triangle.do}</span>
                        </div>

                        <ArrowRight className="hidden md:block text-zinc-700" size={24} />

                        {/* SHOW */}
                        <div className="flex flex-col items-center">
                            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-3 border-2 ${skill.triangle.show === 'Strong' ? 'bg-green-500/10 border-green-500/30 text-green-500' : skill.triangle.show === 'Moderate' ? 'bg-orange-500/10 border-orange-500/30 text-orange-500' : 'bg-theme-bg-overlay border-theme-border-subtle text-theme-text-muted'}`}>
                                <Briefcase size={32} />
                            </div>
                            <span className="text-sm font-bold text-theme-text-primary mb-1">SHOW</span>
                            <span className="text-xs text-theme-text-muted">Prove in Projects/Interview</span>
                            <span className={`text-xs font-bold mt-2 ${skill.triangle.show === 'Strong' ? 'text-green-500' : skill.triangle.show === 'Moderate' ? 'text-orange-500' : 'text-theme-text-disabled'}`}>{skill.triangle.show}</span>
                        </div>
                    </div>

                    <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl text-center">
                        <p className="text-sm text-orange-400 font-medium">
                            <span className="font-bold text-theme-text-primary">Recommended Focus:</span> {skill.triangleAction}
                        </p>
                    </div>
                </div>

                {/* 3. Evidence Profile */}
                {skill.evidenceSources && skill.evidenceSources.length > 0 && (
                    <CollapsibleSection title="Evidence Profile" icon={ShieldCheck}>
                        <div className="space-y-4">
                            {skill.evidenceSources.map((evidence, idx) => (
                                <div key={idx} className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-sm font-bold text-theme-text-primary">{evidence.source}</span>
                                            <span className="text-[10px] text-theme-text-disabled uppercase tracking-wider px-2 py-0.5 bg-[#1a1a1a] rounded-full">{evidence.type}</span>
                                        </div>
                                        <p className="text-sm text-theme-text-muted">{evidence.description}</p>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className={`text-xs font-bold ${evidence.strength.includes('Strong') ? 'text-green-500' : 'text-orange-500'}`}>
                                            {evidence.strength}
                                        </span>
                                        <span className="text-xs text-theme-text-disabled mt-1">{evidence.date}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CollapsibleSection>
                )}

                {/* 4. Skill Dimensions */}
                {skill.dimensions && skill.dimensions.length > 0 && (
                    <CollapsibleSection title="Skill Breakdown" icon={Layers}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {skill.dimensions.map((dim, idx) => (
                                <div key={idx} className="bg-[#121212] border border-[#1a1a1a] p-4 rounded-xl flex items-center justify-between">
                                    <span className="text-sm font-medium text-theme-text-primary">{dim.name}</span>
                                    <span className={`text-xs font-bold px-2 py-1 rounded-md ${getStateColor(dim.state)}`}>
                                        {dim.state}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CollapsibleSection>
                )}

                {/* 5. Gaps Analysis */}
                {skill.gaps && skill.gaps.length > 0 && (
                    <CollapsibleSection title="Identified Gaps" icon={AlertTriangle}>
                        <div className="space-y-4">
                            {skill.gaps.map((gap) => (
                                <div key={gap.id} className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl">
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="text-lg font-bold text-theme-text-primary">{gap.title}</h3>
                                        <span className={`text-xs font-bold px-2 py-1 rounded border ${gap.priority === 'High' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'}`}>
                                            {gap.priority} Priority
                                        </span>
                                    </div>
                                    <p className="text-sm text-theme-text-secondary mb-4 bg-[#1a1a1a] p-3 rounded-lg border border-[#222]">
                                        <span className="font-bold text-theme-text-disabled block mb-1">Why it matters:</span> 
                                        {gap.why}
                                    </p>
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4 pt-4 border-t border-[#1a1a1a]">
                                        <div className="flex items-center gap-4 text-xs font-medium">
                                            <span className="text-theme-text-muted">Effort: <span className="text-theme-text-primary">{gap.effort}</span></span>
                                            <span className="text-theme-text-muted">Impact: <span className="text-theme-text-primary">{gap.impact}</span></span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-blue-400">{gap.nextStep}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CollapsibleSection>
                )}

                {/* 6. Practice Engine */}
                {skill.practiceActivities && skill.practiceActivities.length > 0 && (
                    <CollapsibleSection title="Practice Activities" icon={Activity}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {skill.practiceActivities.map(activity => (
                                <div key={activity.id} className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-[10px] font-bold text-theme-text-muted uppercase tracking-wider">{activity.type}</span>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${activity.difficulty === 'Hard' ? 'text-red-400 border-red-400/30 bg-red-400/10' : 'text-orange-400 border-orange-400/30 bg-orange-400/10'}`}>
                                                {activity.difficulty}
                                            </span>
                                        </div>
                                        <h4 className="font-bold text-theme-text-primary text-sm mb-4">{activity.title}</h4>
                                    </div>
                                    <div className="flex items-center justify-between mt-2 pt-3 border-t border-[#1a1a1a]">
                                        <span className="text-xs text-theme-text-disabled">{activity.duration}</span>
                                        <button 
                                            onClick={() => setActivePractice(activity)}
                                            className="text-xs font-bold text-theme-text-primary bg-[#1a1a1a] hover:bg-[#2a2a2a] px-3 py-1.5 rounded-lg transition-colors"
                                        >
                                            Start
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CollapsibleSection>
                )}

                {/* 7. Integration Panels (Project / Job / Interview) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skill.projectApplication && (
                        <div className="bg-[#121212] border border-[#2a2a2a] rounded-2xl p-5">
                            <h3 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest mb-3 flex items-center gap-2"><Briefcase size={16}/> Apply to Project</h3>
                            <p className="text-sm text-theme-text-primary mb-4">{skill.projectApplication.suggestion}</p>
                            <div className="text-xs text-theme-text-disabled mb-4">
                                <strong className="block mb-2 text-theme-text-muted">Success Criteria:</strong>
                                <ul className="list-disc pl-4 space-y-1">
                                    {skill.projectApplication.criteria.map((c, i) => <li key={i}>{c}</li>)}
                                </ul>
                            </div>
                            <button className="text-xs font-bold text-theme-text-primary border-b border-white hover:text-orange-500 hover:border-orange-500 pb-0.5 transition-colors">
                                Add to Project Plan →
                            </button>
                        </div>
                    )}
                    
                    {skill.interviewTopics && skill.interviewTopics.length > 0 && (
                        <div className="bg-[#121212] border border-[#2a2a2a] rounded-2xl p-5">
                            <h3 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest mb-3 flex items-center gap-2"><BookOpen size={16}/> Interview Relevance</h3>
                            <ul className="space-y-2 text-sm text-theme-text-secondary mb-4">
                                {skill.interviewTopics.map((topic, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                        <span className="text-orange-500 mt-1">•</span> {topic}
                                    </li>
                                ))}
                            </ul>
                            <button className="text-xs font-bold text-theme-text-primary border-b border-white hover:text-orange-500 hover:border-orange-500 pb-0.5 transition-colors">
                                Practice Interview Questions →
                            </button>
                        </div>
                    )}
                </div>

                {/* 8. Dependency Graph */}
                {skill.dependencies && (skill.dependencies.completed.length > 0 || skill.dependencies.pending.length > 0) && (
                    <CollapsibleSection title="Skill Dependencies" icon={GitBranch}>
                        <div className="flex flex-col gap-4">
                            {skill.dependencies.completed.length > 0 && (
                                <div className="bg-[#121212] border border-[#1a1a1a] p-4 rounded-xl flex items-center gap-4">
                                    <CheckCircle2 className="text-green-500 shrink-0" size={20} />
                                    <div>
                                        <div className="text-sm font-bold text-theme-text-muted">Completed Prerequisites</div>
                                        <div className="text-sm text-theme-text-primary mt-1">{skill.dependencies.completed.join(", ")}</div>
                                    </div>
                                </div>
                            )}
                            {skill.dependencies.pending.length > 0 && (
                                <div className="bg-[#121212] border border-orange-500/30 p-4 rounded-xl flex items-center gap-4">
                                    <AlertTriangle className="text-orange-500 shrink-0" size={20} />
                                    <div>
                                        <div className="text-sm font-bold text-orange-400">Pending Prerequisites</div>
                                        <div className="text-sm text-theme-text-primary mt-1">{skill.dependencies.pending.join(", ")}</div>
                                        <p className="text-xs text-theme-text-muted mt-2">These gaps may hinder advanced practice.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CollapsibleSection>
                )}
                
            </div>

            <SkillPracticeModal 
                isOpen={!!activePractice} 
                onClose={() => setActivePractice(null)} 
                activity={activePractice}
                skill={skill}
            />
        </div>
    );
};

export default SkillArenaDetail;
