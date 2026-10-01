import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Map as MapIcon, 
    Target, 
    Zap, 
    TrendingUp, 
    AlertTriangle,
    CheckCircle2,
    Clock,
    ChevronRight,
    ArrowRight,
    ListTodo,
    Calendar,
    Briefcase,
    BookOpen,
    PlayCircle,
    FileCode2,
    Search,
    MessageSquare,
    X,
    Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CustomSelect from '@/components/ui/CustomSelect';

// Mock Data Imports
import { 

    currentGoalData, 
    readinessMetrics, 
    gapAnalysis, 
    nextBestAction, 
    roadmapPhases, 
    roadmapTasks 
} from './roadmapMockData';

// --- Helper Components ---

const ProgressBar = ({ percentage, label, subLabel }) => (
    <div className="w-full">
        <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-bold text-theme-text-primary">{label}</span>
            <span className="text-xs text-theme-text-muted">{subLabel} <strong className="text-theme-text-primary ml-1">{percentage}%</strong></span>
        </div>
        <div className="h-2 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
            <div 
                className="h-full bg-orange-500 transition-all duration-500 ease-out" 
                style={{ width: `${percentage}%` }}
            />
        </div>
    </div>
);

const TaskTypeBadge = ({ type }) => {
    const types = {
        LEARN: { color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: BookOpen },
        PRACTICE: { color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', icon: PlayCircle },
        BUILD: { color: 'text-green-400 bg-green-500/10 border-green-500/20', icon: FileCode2 },
        ANALYZE: { color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: Search },
        SIMULATE: { color: 'text-pink-400 bg-pink-500/10 border-pink-500/20', icon: MessageSquare }
    };
    
    const config = types[type] || types.LEARN;
    const Icon = config.icon;
    
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${config.color}`}>
            <Icon size={12} /> {type}
        </span>
    );
};

// --- Modals ---

const TaskDetailModal = ({ task, onClose, onComplete }) => {
    if (!task) return null;
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-theme-bg-primary/80 backdrop-blur-sm">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-[#121212] border border-[#2a2a2a] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
                <div className="flex justify-between items-start p-6 border-b border-[#1a1a1a]">
                    <div>
                        <TaskTypeBadge type={task.type} />
                        <h2 className="text-xl font-bold text-theme-text-primary mt-3">{task.title}</h2>
                        <div className="flex items-center gap-3 mt-2 text-xs text-theme-text-muted font-medium">
                            <span className="flex items-center gap-1"><Target size={14} className="text-theme-text-disabled" /> {task.category}</span>
                            <span className="flex items-center gap-1"><Clock size={14} className="text-theme-text-disabled" /> {task.effort}</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-theme-text-disabled hover:text-theme-text-primary hover:bg-[#1a1a1a] rounded-lg transition-colors">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-6">
                    <div>
                        <h4 className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Why this matters</h4>
                        <p className="text-sm text-theme-text-secondary leading-relaxed bg-[#1a1a1a]/50 p-4 rounded-xl border border-[#2a2a2a]/50">
                            {task.why}
                        </p>
                    </div>

                    {task.prerequisites.length > 0 && (
                        <div>
                            <h4 className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Prerequisites</h4>
                            <div className="flex flex-wrap gap-2">
                                {task.prerequisites.map((req, i) => (
                                    <span key={i} className="px-2.5 py-1 bg-theme-bg-primary border border-[#2a2a2a] rounded-md text-xs text-theme-text-muted">{req}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <h4 className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Success Criteria</h4>
                        <ul className="space-y-2">
                            {task.successCriteria.map((crit, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-theme-text-secondary">
                                    <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                                    {crit}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="p-6 border-t border-[#1a1a1a] bg-theme-bg-primary/20 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-theme-text-muted hover:text-theme-text-primary transition-colors">
                        Cancel
                    </button>
                    {task.status !== 'completed' ? (
                        <button 
                            onClick={() => { onComplete(task.id); onClose(); }}
                            className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-theme-text-primary text-sm font-bold rounded-xl transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)]"
                        >
                            Mark as Complete
                        </button>
                    ) : (
                        <button disabled className="px-5 py-2.5 bg-green-500/20 text-green-500 text-sm font-bold rounded-xl flex items-center gap-2 cursor-default border border-green-500/20">
                            <CheckCircle2 size={16} /> Completed
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

const OnboardingModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-theme-bg-primary/80 backdrop-blur-sm">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#121212] border border-[#2a2a2a] rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-2xl text-center"
            >
                <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Target size={32} className="text-orange-500" />
                </div>
                <h2 className="text-2xl font-bold text-theme-text-primary mb-2">Refine Your Target</h2>
                <p className="text-sm text-theme-text-muted mb-8">
                    Update your target role and available time to generate a newly adapted execution roadmap.
                </p>
                
                <div className="space-y-4 text-left">
                    <div>
                        <label className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-1.5 block">Target Role</label>
                        <CustomSelect className="w-full bg-theme-bg-primary border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-theme-text-primary outline-none focus:border-orange-500">
                            <option>Backend Engineer</option>
                            <option>Frontend Engineer</option>
                            <option>Full Stack Engineer</option>
                        </CustomSelect>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-1.5 block">Seniority</label>
                        <CustomSelect className="w-full bg-theme-bg-primary border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-theme-text-primary outline-none focus:border-orange-500">
                            <option>Entry Level</option>
                            <option>Junior</option>
                            <option>Mid Level</option>
                        </CustomSelect>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-1.5 block">Available Time</label>
                        <CustomSelect className="w-full bg-theme-bg-primary border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-theme-text-primary outline-none focus:border-orange-500">
                            <option>90 min/day</option>
                            <option>2 hours/day</option>
                            <option>Weekends only</option>
                        </CustomSelect>
                    </div>
                </div>

                <div className="mt-8 flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-theme-text-secondary text-sm font-bold rounded-xl transition-colors">
                        Cancel
                    </button>
                    <button onClick={onClose} className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-theme-text-primary text-sm font-bold rounded-xl transition-colors">
                        Regenerate
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

// --- Main Page Component ---

const CareerRoadmap = () => {
    const navigate = useNavigate();
    
    // State
    const [tasks, setTasks] = useState(roadmapTasks);
    const [viewMode, setViewMode] = useState('timeline'); // 'timeline' or 'list'
    const [selectedTask, setSelectedTask] = useState(null);
    const [showOnboarding, setShowOnboarding] = useState(false);

    // Derived State
    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const progressPercent = Math.round((completedCount / tasks.length) * 100);
    const nextTask = tasks.find(t => t.id === nextBestAction.taskId);

    // Handlers
    const handleCompleteTask = (taskId) => {
        setTasks(tasks.map(t => t.id === taskId ? { ...t, status: 'completed' } : t));
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 font-sans p-6 sm:p-8 lg:p-10 pb-24">
            <div className="max-w-6xl mx-auto space-y-10">
                
                {/* Header & Goal Summary */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-[#1a1a1a]">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-center justify-center shrink-0 mt-1">
                            <MapIcon className="text-orange-500" size={24} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-theme-text-primary tracking-tight mb-1">Career Roadmap</h1>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-theme-text-muted">
                                <span className="flex items-center gap-1.5 text-theme-text-secondary font-medium">
                                    <Target size={14} className="text-orange-500" /> {currentGoalData.role} ({currentGoalData.seniority})
                                </span>
                                <span className="hidden sm:inline text-zinc-600">•</span>
                                <span>{currentGoalData.companyType}</span>
                                <span className="hidden sm:inline text-zinc-600">•</span>
                                <span>{currentGoalData.availableTime}</span>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowOnboarding(true)}
                        className="px-4 py-2 bg-[#141414] border border-[#2a2a2a] hover:bg-[#1a1a1a] rounded-xl text-sm font-semibold text-theme-text-secondary transition-colors"
                    >
                        Edit Goal
                    </button>
                </div>

                {/* Top Section Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Readiness Overview */}
                    <div className="bg-[#121212] border border-[#1a1a1a] rounded-2xl p-6 lg:p-8 flex flex-col justify-between">
                        <div>
                            <h3 className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-6">Current Readiness</h3>
                            <div className="flex items-end gap-3 mb-8">
                                <span className="text-5xl font-extrabold text-theme-text-primary leading-none">{readinessMetrics.overall}</span>
                                <span className="text-xl text-theme-text-disabled font-medium pb-1">/ 100</span>
                            </div>
                            <div className="space-y-4">
                                {readinessMetrics.breakdown.map((m, i) => (
                                    <div key={i} className="flex justify-between items-center text-sm">
                                        <span className="text-theme-text-muted">{m.label}</span>
                                        <span className="font-semibold text-theme-text-primary">{m.score}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-8 pt-6 border-t border-[#1a1a1a]">
                            <ProgressBar percentage={progressPercent} label="Roadmap Progress" subLabel={`${completedCount} / ${tasks.length} tasks`} />
                        </div>
                    </div>

                    {/* Biggest Gap */}
                    <div className="bg-gradient-to-b from-[#121212] to-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 lg:p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none transition-transform group-hover:scale-110 duration-500">
                            <AlertTriangle size={120} />
                        </div>
                        <h3 className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-6 flex items-center gap-2">
                            <AlertTriangle size={14} /> Your Biggest Gap
                        </h3>
                        <h4 className="text-2xl font-bold text-theme-text-primary mb-4">{gapAnalysis[0].skill}</h4>
                        <div className="mb-6 space-y-1">
                            <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider block">Why it matters:</span>
                            <p className="text-sm text-theme-text-secondary leading-relaxed">{gapAnalysis[0].why}</p>
                        </div>
                        <div className="mt-auto pt-6 border-t border-[#1a1a1a]">
                            <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider block mb-2">Recommendation</span>
                            <p className="text-sm font-medium text-theme-text-primary">{gapAnalysis[0].recommendation}</p>
                        </div>
                    </div>

                    {/* Next Best Action */}
                    <div className="bg-gradient-to-br from-orange-500/10 to-transparent border border-orange-500/20 rounded-2xl p-6 lg:p-8 relative">
                        <h3 className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-6 flex items-center gap-2">
                            <Zap size={14} /> Next Best Action
                        </h3>
                        
                        {nextTask ? (
                            <>
                                <h4 className="text-xl font-bold text-theme-text-primary mb-2 leading-tight">{nextTask.title}</h4>
                                <div className="mb-6">
                                    <span className="text-[10px] uppercase font-bold text-orange-500/70 tracking-wider block mb-1">Reason:</span>
                                    <p className="text-sm text-orange-100/70">{nextBestAction.reason}</p>
                                </div>
                                <button 
                                    onClick={() => setSelectedTask(nextTask)}
                                    className="mt-auto w-full py-3 bg-orange-500 hover:bg-orange-600 text-theme-text-primary font-bold rounded-xl transition-colors shadow-lg shadow-orange-500/20 flex justify-center items-center gap-2"
                                >
                                    Start Task <ArrowRight size={16} />
                                </button>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-center">
                                <CheckCircle2 size={40} className="text-green-500 mb-4" />
                                <p className="text-theme-text-primary font-bold">All caught up!</p>
                                <p className="text-sm text-theme-text-muted mt-1">Check back later for new tasks.</p>
                            </div>
                        )}
                    </div>

                </div>

                {/* Roadmap Execution Section */}
                <div className="pt-8">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
                        <div>
                            <h2 className="text-2xl font-bold text-theme-text-primary tracking-tight">Execution Plan</h2>
                            <p className="text-sm text-theme-text-muted mt-1">Adaptive task sequence based on your current gaps.</p>
                        </div>
                        
                        {/* View Toggles */}
                        <div className="flex bg-[#121212] border border-[#1a1a1a] rounded-xl p-1">
                            <button 
                                onClick={() => setViewMode('timeline')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${viewMode === 'timeline' ? 'bg-[#2a2a2a] text-theme-text-primary' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
                            >
                                <Calendar size={16} /> Timeline
                            </button>
                            <button 
                                onClick={() => setViewMode('list')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${viewMode === 'list' ? 'bg-[#2a2a2a] text-theme-text-primary' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
                            >
                                <ListTodo size={16} /> Phases
                            </button>
                        </div>
                    </div>

                    {/* Timeline View */}
                    {viewMode === 'timeline' && (
                        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-orange-500 before:via-[#2a2a2a] before:to-transparent">
                            {[1, 2, 3, 4].map(week => {
                                const weekTasks = tasks.filter(t => t.week === week);
                                if(weekTasks.length === 0) return null;
                                
                                return (
                                    <div key={week} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        
                                        {/* Timeline Dot */}
                                        <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-[#0a0a0a] bg-theme-bg-overlay text-theme-text-disabled font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_0_4px_#0a0a0a] z-10">
                                            W{week}
                                        </div>
                                        
                                        {/* Card */}
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-2xl bg-[#121212] border border-[#1a1a1a] hover:border-[#2a2a2a] transition-colors">
                                            <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#1a1a1a]">
                                                <h4 className="font-bold text-theme-text-primary">Week {week}</h4>
                                                <span className="text-xs font-semibold text-theme-text-disabled uppercase">{weekTasks.length} tasks</span>
                                            </div>
                                            <div className="space-y-3">
                                                {weekTasks.map(task => (
                                                    <div 
                                                        key={task.id} 
                                                        onClick={() => setSelectedTask(task)}
                                                        className={`p-3 rounded-xl border transition-all cursor-pointer group/task flex justify-between items-center ${
                                                            task.status === 'completed' 
                                                            ? 'bg-theme-bg-primary border-[#1a1a1a] opacity-60 hover:opacity-100' 
                                                            : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-orange-500/50'
                                                        }`}
                                                    >
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <TaskTypeBadge type={task.type} />
                                                                {task.priority === 'High' && <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />}
                                                            </div>
                                                            <span className={`text-sm font-semibold ${task.status === 'completed' ? 'text-theme-text-disabled line-through' : 'text-zinc-200'}`}>
                                                                {task.title}
                                                            </span>
                                                        </div>
                                                        <div className="shrink-0 ml-4">
                                                            {task.status === 'completed' 
                                                                ? <CheckCircle2 size={18} className="text-green-500" />
                                                                : <ChevronRight size={18} className="text-theme-text-disabled group-hover/task:text-orange-500 transition-colors" />
                                                            }
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Phase List View */}
                    {viewMode === 'list' && (
                        <div className="space-y-6">
                            {roadmapPhases.map(phase => {
                                const phaseTasks = tasks.filter(t => t.phaseId === phase.id);
                                if(phaseTasks.length === 0) return null;
                                
                                const isComplete = phaseTasks.every(t => t.status === 'completed');

                                return (
                                    <div key={phase.id} className="bg-[#121212] border border-[#1a1a1a] rounded-2xl overflow-hidden">
                                        <div className={`p-5 sm:p-6 flex justify-between items-center border-b border-[#1a1a1a] ${isComplete ? 'bg-green-500/5' : ''}`}>
                                            <div>
                                                <h3 className="text-lg font-bold text-theme-text-primary flex items-center gap-3">
                                                    {phase.name}
                                                    {isComplete && <CheckCircle2 size={18} className="text-green-500" />}
                                                </h3>
                                                <p className="text-sm text-theme-text-muted mt-1">{phase.description}</p>
                                            </div>
                                            <span className="hidden sm:inline-block px-3 py-1 bg-theme-bg-primary border border-[#2a2a2a] text-xs font-bold text-theme-text-muted uppercase tracking-wider rounded-lg">
                                                {phaseTasks.filter(t => t.status === 'completed').length} / {phaseTasks.length} Tasks
                                            </span>
                                        </div>
                                        <div className="divide-y divide-[#1a1a1a]">
                                            {phaseTasks.map(task => (
                                                <div 
                                                    key={task.id} 
                                                    onClick={() => setSelectedTask(task)}
                                                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#1a1a1a]/50 transition-colors cursor-pointer group"
                                                >
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <TaskTypeBadge type={task.type} />
                                                            {task.priority === 'High' && <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wider">High Priority</span>}
                                                        </div>
                                                        <h4 className={`text-base font-semibold ${task.status === 'completed' ? 'text-theme-text-disabled line-through' : 'text-zinc-200'}`}>
                                                            {task.title}
                                                        </h4>
                                                        <p className="text-sm text-theme-text-muted mt-1 line-clamp-1">{task.why}</p>
                                                    </div>
                                                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:w-48 shrink-0">
                                                        <div className="flex items-center gap-1.5 text-xs font-medium text-theme-text-disabled">
                                                            <Clock size={14} /> {task.effort}
                                                        </div>
                                                        {task.status === 'completed' ? (
                                                            <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                                                                <CheckCircle2 size={16} className="text-green-500" />
                                                            </div>
                                                        ) : (
                                                            <div className="w-8 h-8 rounded-full bg-[#2a2a2a] group-hover:bg-orange-500 flex items-center justify-center transition-colors">
                                                                <ChevronRight size={16} className="text-theme-text-muted group-hover:text-theme-text-primary" />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Gap Analysis Summary */}
                <div className="pt-8">
                    <h2 className="text-2xl font-bold text-theme-text-primary tracking-tight mb-8">Career Gap Analysis</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {gapAnalysis.map(gap => (
                            <div key={gap.id} className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold text-theme-text-primary text-lg">{gap.skill}</h3>
                                    <span className={`px-2 py-1 text-[10px] uppercase font-bold tracking-wider rounded border ${
                                        gap.priority === 'High priority' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                        gap.priority === 'Medium priority' ? 'bg-theme-bg-overlay text-theme-text-secondary border-theme-border-subtle' :
                                        'bg-theme-bg-elevated text-theme-text-disabled border-theme-border-subtle'
                                    }`}>
                                        {gap.priority}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 mb-6 p-3 bg-theme-bg-primary rounded-lg border border-[#1a1a1a]">
                                    <div className="flex-1">
                                        <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-wider block mb-1">Score</span>
                                        <span className="text-xl font-bold text-theme-text-primary">{gap.currentState}</span>
                                    </div>
                                    <ArrowRight className="text-zinc-600 shrink-0" size={16} />
                                    <div className="flex-1 text-right">
                                        <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-wider block mb-1">Target Role</span>
                                        <span className="text-sm font-semibold text-theme-text-secondary">{gap.targetExpectation}</span>
                                    </div>
                                </div>
                                <div>
                                    <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider block mb-2">Evidence & Reason:</span>
                                    <p className="text-sm text-theme-text-muted mb-2">{gap.why}</p>
                                    <ul className="space-y-1 mb-0">
                                        {gap.evidence.map((ev, i) => (
                                            <li key={i} className="text-xs text-theme-text-disabled flex items-start gap-2">
                                                <span className="text-zinc-600 mt-0.5">•</span> {ev}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Modals */}
            <AnimatePresence>
                {selectedTask && (
                    <TaskDetailModal 
                        task={selectedTask} 
                        onClose={() => setSelectedTask(null)} 
                        onComplete={handleCompleteTask}
                    />
                )}
                {showOnboarding && (
                    <OnboardingModal 
                        isOpen={showOnboarding} 
                        onClose={() => setShowOnboarding(false)} 
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default CareerRoadmap;
