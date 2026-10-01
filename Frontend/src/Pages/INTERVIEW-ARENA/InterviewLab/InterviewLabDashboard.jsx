import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Activity, Play, Zap, Target, Server, Briefcase, 
    Users, Code2, ChevronRight, BrainCircuit
} from 'lucide-react';
import { labReadiness, recentSimulations, simulationModes } from './interviewLabMockData';

// Map icon strings to actual Lucide components
const iconMap = {
    Target: Target,
    Code2: Code2,
    Server: Server,
    Briefcase: Briefcase,
    Users: Users,
    Zap: Zap
};

const InterviewLabDashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans p-6 sm:p-8 lg:p-12 pb-24">
            <div className="max-w-7xl mx-auto space-y-12">
                
                {/* 1. Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                                <Activity className="w-5 h-5 text-blue-500" />
                            </div>
                            <span className="text-sm font-bold text-blue-500 uppercase tracking-widest">Career Arena</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">Interview Lab</h1>
                        <p className="text-theme-text-muted max-w-2xl">
                            The adaptive interview simulation engine. Practice the interview you're actually preparing for, not a random list of questions.
                        </p>
                    </div>
                </div>

                {/* 2. Top Banner / Next Best Simulation */}
                <div className="bg-gradient-to-br from-[#0a0a0a] to-[#121212] border border-orange-500/30 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl"></div>
                    
                    <div className="relative z-10 flex-1">
                        <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest flex items-center gap-1 mb-4">
                            <Zap size={12} /> Next Best Simulation
                        </span>
                        <h2 className="text-2xl font-bold text-theme-text-primary mb-2">Weakness Drill: Trade-off Reasoning</h2>
                        <p className="text-sm text-theme-text-secondary max-w-xl mb-4">
                            Based on your recent debriefs, system-design trade-offs remain your highest-priority development area. Let's do a focused 10-minute session.
                        </p>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => navigate('/app/career/interview-lab/setup')}
                                className="bg-orange-500 hover:bg-orange-600 text-theme-text-primary font-bold py-3 px-6 rounded-xl text-sm transition-colors flex items-center gap-2"
                            >
                                <Play fill="currentColor" size={16} /> Start Drill
                            </button>
                        </div>
                    </div>

                    {/* Readiness Overview */}
                    <div className="relative z-10 bg-[#050505] border border-[#2a2a2a] rounded-2xl p-5 md:w-72 shrink-0">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest">Readiness Score</span>
                            <span className="text-xl font-black text-theme-text-primary">{labReadiness.score}</span>
                        </div>
                        <div className="space-y-3">
                            {labReadiness.metrics.slice(0, 3).map((metric, i) => (
                                <div key={i} className="flex justify-between items-center">
                                    <span className="text-xs text-theme-text-muted">{metric.label}</span>
                                    <span className={`text-xs font-bold ${metric.status === 'Strong' ? 'text-green-500' : 'text-orange-400'}`}>
                                        {metric.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 3. Practice Modes */}
                    <div className="lg:col-span-2">
                        <h2 className="text-xl font-bold text-theme-text-primary mb-6 flex items-center gap-2">
                            <BrainCircuit className="text-theme-text-muted" size={20} />
                            Simulation Modes
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {simulationModes.map((mode) => {
                                const Icon = iconMap[mode.icon] || Activity;
                                return (
                                    <div 
                                        key={mode.id}
                                        onClick={() => navigate('/app/career/interview-lab/setup')}
                                        className="bg-[#0a0a0a] border border-[#212121] hover:border-blue-500/50 hover:bg-[#0f0f0f] rounded-2xl p-5 cursor-pointer group transition-all"
                                    >
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="p-2 bg-[#1a1a1a] group-hover:bg-blue-500/10 rounded-lg border border-[#2a2a2a] group-hover:border-blue-500/20 transition-colors">
                                                <Icon size={18} className="text-theme-text-muted group-hover:text-blue-400" />
                                            </div>
                                            <h3 className="font-bold text-theme-text-primary text-sm">{mode.title}</h3>
                                        </div>
                                        <p className="text-xs text-theme-text-muted leading-relaxed mb-4">
                                            {mode.desc}
                                        </p>
                                        <div className="flex justify-end">
                                            <span className="text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                                Configure <ChevronRight size={14} />
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* 4. Recent History */}
                    <div>
                        <h2 className="text-xl font-bold text-theme-text-primary mb-6 flex items-center gap-2">
                            <Activity className="text-theme-text-muted" size={20} />
                            Recent History
                        </h2>
                        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-2">
                            {recentSimulations.map((sim, i) => (
                                <div key={sim.id} className={`p-4 flex items-center justify-between hover:bg-[#121212] rounded-2xl cursor-pointer transition-colors ${i !== recentSimulations.length - 1 ? 'border-b border-[#1a1a1a]' : ''}`}>
                                    <div>
                                        <h4 className="text-sm font-bold text-theme-text-primary mb-1">{sim.title}</h4>
                                        <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block">{sim.date} • {sim.mode}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-lg font-black text-theme-text-primary">{sim.score}</span>
                                    </div>
                                </div>
                            ))}
                            <button className="w-full p-4 text-xs font-bold text-theme-text-muted hover:text-theme-text-primary transition-colors text-center border-t border-[#1a1a1a] mt-2">
                                View Full History
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default InterviewLabDashboard;
