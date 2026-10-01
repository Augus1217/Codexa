import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    ArrowLeft, Settings, Clock, Briefcase, Zap, 
    UserCircle, ShieldCheck, Play
} from 'lucide-react';
import { mockSimulationFlow } from './interviewLabMockData';

const InterviewLabSetup = () => {
    const navigate = useNavigate();
    const [difficulty, setDifficulty] = useState('Realistic');
    const [persona, setPersona] = useState('Supportive');

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans p-6 sm:p-8 lg:p-12 pb-24">
            {/* Top Navigation */}
            <div className="max-w-5xl mx-auto mb-8">
                <button 
                    onClick={() => navigate('/app/career/interview-lab')}
                    className="flex items-center gap-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                >
                    <ArrowLeft size={18} />
                    <span className="font-medium text-sm">Back to Lab</span>
                </button>
            </div>

            <div className="max-w-5xl mx-auto space-y-12">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">Configure Simulation</h1>
                    <p className="text-theme-text-muted">Review the context and adjust settings before starting your practice session.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Setup & Context */}
                    <div className="space-y-6">
                        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                            <h2 className="text-lg font-bold text-theme-text-primary mb-6 flex items-center gap-2 border-b border-[#1a1a1a] pb-4">
                                <Briefcase className="text-theme-text-muted" size={20} />
                                Interview Context
                            </h2>
                            
                            <div className="space-y-4">
                                <div>
                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Target Role</span>
                                    <p className="text-sm font-medium text-theme-text-primary">{mockSimulationFlow.role}</p>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Interview Stage</span>
                                    <p className="text-sm font-medium text-theme-text-primary">{mockSimulationFlow.mode}</p>
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-1">Active Signals</span>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        <span className="bg-[#121212] border border-[#2a2a2a] px-3 py-1.5 rounded-lg text-xs flex items-center gap-1">
                                            <ShieldCheck size={12} className="text-green-500" /> Career Profile
                                        </span>
                                        <span className="bg-[#121212] border border-[#2a2a2a] px-3 py-1.5 rounded-lg text-xs flex items-center gap-1">
                                            <ShieldCheck size={12} className="text-green-500" /> CodeSarthi Project
                                        </span>
                                        <span className="bg-[#121212] border border-[#2a2a2a] px-3 py-1.5 rounded-lg text-xs flex items-center gap-1">
                                            <ShieldCheck size={12} className="text-orange-500" /> Debrief: Trade-offs
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                            <h2 className="text-lg font-bold text-theme-text-primary mb-6 flex items-center gap-2 border-b border-[#1a1a1a] pb-4">
                                <Settings className="text-theme-text-muted" size={20} />
                                Advanced Settings
                            </h2>
                            
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-theme-text-muted uppercase tracking-widest block mb-3">Difficulty (Pressure Mode)</label>
                                    <div className="flex gap-2 bg-[#121212] p-1 rounded-xl border border-[#1a1a1a]">
                                        {['Standard', 'Realistic', 'Pressure'].map(level => (
                                            <button 
                                                key={level}
                                                onClick={() => setDifficulty(level)}
                                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${difficulty === level ? 'bg-[#2a2a2a] text-theme-text-primary shadow-sm' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="text-xs font-bold text-theme-text-muted uppercase tracking-widest block mb-3">Interviewer Persona</label>
                                    <div className="flex flex-wrap gap-2">
                                        {['Supportive', 'Neutral', 'Challenging', 'Skeptical'].map(p => (
                                            <button 
                                                key={p}
                                                onClick={() => setPersona(p)}
                                                className={`px-4 py-2 text-xs font-bold rounded-xl border transition-colors ${persona === p ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-[#121212] border-[#2a2a2a] text-theme-text-disabled hover:border-[#3a3a3a]'}`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Interview Blueprint & Start */}
                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-[#0a0a0a] to-[#121212] border border-blue-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden h-full flex flex-col">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl"></div>
                            
                            <div className="relative z-10 flex-1">
                                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest flex items-center gap-1 mb-6">
                                    <UserCircle size={14} /> Interview Blueprint
                                </span>
                                
                                <p className="text-sm text-theme-text-secondary mb-8 leading-relaxed">
                                    This simulation is dynamically generated based on your profile and recent debriefs. Here is an overview of what the interviewer intends to cover.
                                </p>

                                <div className="space-y-3 mb-8">
                                    {mockSimulationFlow.blueprint.map((stage, i) => (
                                        <div key={i} className={`flex justify-between items-center p-3 rounded-xl border ${stage.isFocus ? 'bg-orange-500/10 border-orange-500/30' : 'bg-[#050505] border-[#1a1a1a]'}`}>
                                            <span className={`text-sm font-medium ${stage.isFocus ? 'text-orange-400' : 'text-theme-text-secondary'}`}>{stage.topic}</span>
                                            <span className="text-xs font-bold text-theme-text-disabled flex items-center gap-1"><Clock size={12}/> {stage.duration}</span>
                                        </div>
                                    ))}
                                </div>
                                
                                <div className="bg-[#050505] border border-[#1a1a1a] rounded-xl p-4 mb-8">
                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-2">Expected Challenge Area</span>
                                    <p className="text-sm text-orange-400 font-bold">Trade-offs & Bottlenecks</p>
                                </div>
                            </div>

                            <button 
                                onClick={() => navigate('/app/career/interview-lab/live')}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-theme-text-primary font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 mt-auto relative z-10"
                            >
                                <Play fill="currentColor" size={18} /> Begin Simulation
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default InterviewLabSetup;
