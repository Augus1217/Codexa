import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
    X, Play, Loader, CheckCircle2, 
    Terminal, Bug, PenTool, MessageSquare, Briefcase, FileCode2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const getPracticeIcon = (type) => {
    switch (type) {
        case 'Code': return <FileCode2 size={24} className="text-blue-500" />;
        case 'Debug': return <Bug size={24} className="text-red-500" />;
        case 'Design': return <PenTool size={24} className="text-purple-500" />;
        case 'Explain': return <MessageSquare size={24} className="text-green-500" />;
        case 'Build': return <Briefcase size={24} className="text-orange-500" />;
        default: return <Terminal size={24} className="text-theme-text-disabled" />;
    }
};

const SkillPracticeModal = ({ isOpen, onClose, activity, skill }) => {
    const navigate = useNavigate();
    const [isPracticing, setIsPracticing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [isComplete, setIsComplete] = useState(false);

    if (!isOpen || !activity) return null;

    const handleStart = () => {
        setIsPracticing(true);
        let currentProgress = 0;
        
        // Simulate practice session progression
        const interval = setInterval(() => {
            currentProgress += 10;
            setProgress(currentProgress);
            
            if (currentProgress >= 100) {
                clearInterval(interval);
                setTimeout(() => setIsComplete(true), 500);
            }
        }, 300);
    };

    const handleReset = () => {
        setIsPracticing(false);
        setIsComplete(false);
        setProgress(0);
        onClose();
    };

    const handleConnectProject = () => {
        navigate('/app/career/roadmap'); // Connect to roadmap or project intelligence
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-theme-bg-primary/80 backdrop-blur-sm">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-3xl w-full max-w-xl overflow-hidden flex flex-col shadow-2xl"
            >
                {/* Header */}
                <div className="p-6 border-b border-[#1a1a1a] flex justify-between items-center bg-[#050505]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#1a1a1a] rounded-xl border border-[#2a2a2a]">
                            {getPracticeIcon(activity.type)}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-theme-text-primary">{activity.type} Practice</h2>
                            <p className="text-sm text-theme-text-muted">{skill.name} • {activity.difficulty}</p>
                        </div>
                    </div>
                    {(!isPracticing || isComplete) && (
                        <button 
                            onClick={handleReset}
                            className="p-2 hover:bg-[#1a1a1a] rounded-xl text-theme-text-muted transition-colors"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                <div className="p-8 min-h-[300px] flex flex-col justify-center">
                    {!isPracticing ? (
                        // Pre-practice state
                        <div className="text-center space-y-6">
                            <h3 className="text-2xl font-bold text-theme-text-primary">{activity.title}</h3>
                            <div className="flex justify-center gap-4 text-sm text-theme-text-muted">
                                <span>Estimated time: <strong className="text-theme-text-primary">{activity.duration}</strong></span>
                                <span>Format: <strong className="text-theme-text-primary">Interactive {activity.type}</strong></span>
                            </div>
                            <p className="text-theme-text-disabled text-sm max-w-sm mx-auto">
                                This session will help build evidence for your {skill.name} capability profile.
                            </p>
                            <button 
                                onClick={handleStart}
                                className="bg-white text-black hover:bg-zinc-200 px-8 py-3 rounded-xl font-bold flex items-center gap-2 mx-auto transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                            >
                                <Play size={18} fill="currentColor" />
                                Start Session
                            </button>
                        </div>
                    ) : !isComplete ? (
                        // Practicing (Simulated) state
                        <div className="text-center space-y-8">
                            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                                <svg className="transform -rotate-90 w-full h-full">
                                    <circle className="text-[#1a1a1a] stroke-current" strokeWidth="4" fill="transparent" r="44" cx="48" cy="48" />
                                    <circle className="text-orange-500 stroke-current transition-all duration-300" strokeWidth="4" strokeLinecap="round" fill="transparent" r="44" cx="48" cy="48" style={{ strokeDasharray: 276, strokeDashoffset: 276 - (progress / 100) * 276 }} />
                                </svg>
                                <Loader size={24} className="text-orange-500 absolute animate-spin" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-theme-text-primary mb-2">Session in progress...</h3>
                                <p className="text-theme-text-muted text-sm">Evaluating {activity.type.toLowerCase()} response</p>
                            </div>
                        </div>
                    ) : (
                        // Complete state
                        <div className="text-center space-y-6">
                            <div className="w-20 h-20 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center mx-auto text-green-500">
                                <CheckCircle2 size={40} />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-theme-text-primary mb-2">Practice Complete!</h3>
                                <p className="text-theme-text-muted">You successfully completed: <strong className="text-theme-text-primary">{activity.title}</strong></p>
                            </div>
                            
                            <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-2xl text-left max-w-sm mx-auto">
                                <div className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Evidence Generated</div>
                                <div className="flex items-start gap-2 text-sm text-green-400">
                                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                                    <span>Moderate evidence added for <strong>{skill.name}</strong> ({activity.type})</span>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3 justify-center">
                                <button 
                                    onClick={handleReset}
                                    className="px-6 py-2.5 rounded-xl font-medium text-theme-text-secondary bg-[#121212] border border-[#2a2a2a] hover:bg-[#1a1a1a] transition-all"
                                >
                                    Close
                                </button>
                                <button 
                                    onClick={handleConnectProject}
                                    className="px-6 py-2.5 rounded-xl font-bold bg-orange-500 text-theme-text-primary hover:bg-orange-600 transition-all flex items-center gap-2"
                                >
                                    <Briefcase size={16} />
                                    Apply to Project
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default SkillPracticeModal;
