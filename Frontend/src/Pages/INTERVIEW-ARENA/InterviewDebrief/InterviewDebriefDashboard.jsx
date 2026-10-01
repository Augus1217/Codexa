import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Briefcase, ChevronRight, Activity, TrendingUp, AlertTriangle, Lightbulb
} from 'lucide-react';
import { mockDebriefs } from './interviewDebriefMockData';

const InterviewDebriefDashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans p-6 sm:p-8 lg:p-12 pb-24">
            <div className="max-w-7xl mx-auto space-y-12">
                
                {/* 1. Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                <Lightbulb className="w-5 h-5 text-orange-500" />
                            </div>
                            <span className="text-sm font-bold text-orange-500 uppercase tracking-widest">Career Arena</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">Interview Debrief</h1>
                        <p className="text-theme-text-muted max-w-xl">
                            The post-interview decision & improvement engine. Transform your interview experiences into prioritized learning and actionable career updates.
                        </p>
                    </div>
                </div>

                {/* 2. Global Pattern Library */}
                <div>
                    <h2 className="text-xl font-bold text-theme-text-primary mb-6 flex items-center gap-2">
                        <Activity className="text-theme-text-muted" size={20} />
                        Your Pattern Library
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl">
                            <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest block mb-2 flex items-center gap-1">
                                <TrendingUp size={12} /> Recurring Strength
                            </span>
                            <h3 className="text-sm font-bold text-theme-text-primary mb-1">Project Storytelling</h3>
                            <p className="text-xs text-theme-text-disabled">Consistent strength across 3 interviews.</p>
                        </div>
                        <div className="bg-[#121212] border border-orange-500/30 p-5 rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-2 h-full bg-orange-500"></div>
                            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block mb-2 flex items-center gap-1">
                                <AlertTriangle size={12} /> Recurring Weakness
                            </span>
                            <h3 className="text-sm font-bold text-theme-text-primary mb-1">Architecture Depth</h3>
                            <p className="text-xs text-theme-text-disabled">Appeared in 4 technical interviews.</p>
                        </div>
                        <div className="bg-[#121212] border border-[#2a2a2a] p-5 rounded-2xl">
                            <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block mb-2 flex items-center gap-1">
                                <CheckCircle2 size={12} /> Resolved
                            </span>
                            <h3 className="text-sm font-bold text-theme-text-primary mb-1">Database Indexing</h3>
                            <p className="text-xs text-theme-text-disabled">No issues observed in recent interviews.</p>
                        </div>
                    </div>
                </div>

                {/* 3. Debriefs List */}
                <div>
                    <h2 className="text-xl font-bold text-theme-text-primary mb-6">Actionable Debriefs</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {mockDebriefs.map((debrief) => (
                            <div 
                                key={debrief.id} 
                                onClick={() => navigate(`/app/career/interview-debrief/${debrief.id}`)}
                                className="bg-[#0a0a0a] border border-[#212121] hover:border-orange-500/50 rounded-3xl p-6 cursor-pointer group transition-all flex flex-col"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-bold text-theme-text-primary text-lg group-hover:text-orange-400 transition-colors">{debrief.role}</h3>
                                        <div className="text-xs text-theme-text-muted flex items-center gap-1 mt-1">
                                            <Briefcase size={12} /> {debrief.company}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block">{debrief.date}</span>
                                    </div>
                                </div>
                                
                                <div className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-4 mb-4 flex-1">
                                    <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest flex items-center gap-1 mb-2">
                                        Executive Summary
                                    </span>
                                    <p className="text-xs text-theme-text-secondary">
                                        {debrief.executiveDebrief.overall.substring(0, 100)}...
                                    </p>
                                </div>

                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#1a1a1a]">
                                    <span className="text-xs font-bold text-orange-500 bg-orange-500/10 px-2 py-1 rounded border border-orange-500/20">
                                        {debrief.actionCenter.filter(a => a.status === 'pending').length} Actions Pending
                                    </span>
                                    <ChevronRight size={16} className="text-theme-text-disabled group-hover:text-orange-400 transition-colors" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

// Mock CheckCircle2 icon since it wasn't imported from lucide-react in this file but used above. 
// Adding it manually to prevent errors.
const CheckCircle2 = ({ size, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);

export default InterviewDebriefDashboard;
