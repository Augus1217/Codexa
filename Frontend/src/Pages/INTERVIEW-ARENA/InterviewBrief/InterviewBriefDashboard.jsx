import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Briefcase, Plus, Search, ChevronRight, BarChart2,
    CheckCircle2, Clock, Activity, Zap, TrendingUp, AlertTriangle
} from 'lucide-react';
import { mockInterviews, globalPatterns } from './interviewBriefMockData';

const InterviewBriefDashboard = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredInterviews = mockInterviews.filter(inv => 
        inv.company.toLowerCase().includes(searchQuery.toLowerCase()) || 
        inv.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">Interview Brief</h1>
                        <p className="text-theme-text-muted max-w-xl">
                            The post-interview intelligence engine. Turn every interview into structured learning and actionable career insights.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button className="bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all">
                            <Plus size={16} fill="currentColor" />
                            Record Interview
                        </button>
                    </div>
                </div>

                {/* 2. Global Intelligence Patterns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {globalPatterns.recurringStrengths.map((strength, idx) => (
                        <div key={`s-${idx}`} className="bg-gradient-to-br from-[#0a0a0a] to-[#121212] border border-[#212121] rounded-3xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-10">
                                <TrendingUp size={64} className="text-green-500" />
                            </div>
                            <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest flex items-center gap-1 mb-3">
                                <Zap size={12} fill="currentColor" /> Recurring Strength
                            </span>
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">{strength.topic}</h3>
                            <p className="text-sm text-theme-text-muted">{strength.description}</p>
                        </div>
                    ))}
                    {globalPatterns.recurringWeaknesses.map((weakness, idx) => (
                        <div key={`w-${idx}`} className="bg-gradient-to-br from-[#0a0a0a] to-[#121212] border border-[#212121] rounded-3xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-10">
                                <AlertTriangle size={64} className="text-orange-500" />
                            </div>
                            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest flex items-center gap-1 mb-3">
                                <Activity size={12} /> Recurring Pattern
                            </span>
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">{weakness.topic}</h3>
                            <p className="text-sm text-theme-text-muted mb-4">{weakness.description}</p>
                            <button className="text-xs font-bold text-theme-text-primary border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#212121] px-4 py-2 rounded-lg transition-colors">
                                Practice in Skill Arena
                            </button>
                        </div>
                    ))}
                </div>

                {/* 3. Interview List */}
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <h2 className="text-2xl font-bold text-theme-text-primary flex items-center gap-2">
                            <BarChart2 className="text-theme-text-muted" size={24} />
                            Recorded Intelligence
                        </h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled w-4 h-4" />
                            <input 
                                type="text" 
                                placeholder="Search interviews..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-[#121212] border border-[#2a2a2a] text-sm text-theme-text-primary rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-blue-500 transition-colors w-full sm:w-64"
                            />
                        </div>
                    </div>

                    {filteredInterviews.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredInterviews.map((inv) => (
                                <div 
                                    key={inv.id} 
                                    onClick={() => navigate(`/app/career/interview-brief/${inv.id}`)}
                                    className="bg-[#0a0a0a] border border-[#212121] hover:border-blue-500/50 rounded-3xl p-6 cursor-pointer group transition-all flex flex-col"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-theme-text-primary text-lg group-hover:text-blue-400 transition-colors">{inv.role}</h3>
                                            <div className="text-xs text-theme-text-muted flex items-center gap-1 mt-1">
                                                <Briefcase size={12} /> {inv.company}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest block">{inv.date}</span>
                                            <span className="text-[10px] text-zinc-600">{inv.roundType}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-4 mb-4 flex-1">
                                        <span className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest flex items-center gap-1 mb-2">
                                            <CheckCircle2 size={12} className="text-green-500" /> Key Lesson
                                        </span>
                                        <p className="text-xs text-theme-text-secondary italic">
                                            "{inv.biggestLearning.title}: {inv.biggestLearning.description.substring(0, 80)}..."
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#1a1a1a]">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-theme-text-primary bg-[#1a1a1a] px-2 py-1 rounded border border-[#2a2a2a]">
                                                Score: {inv.performance.overall}
                                            </span>
                                            <span className="text-[10px] font-bold text-theme-text-disabled uppercase">
                                                {inv.outcome}
                                            </span>
                                        </div>
                                        <ChevronRight size={16} className="text-theme-text-disabled group-hover:text-blue-400 transition-colors" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-[#0a0a0a] border border-[#212121] border-dashed rounded-3xl p-12 text-center">
                            <Activity size={48} className="text-zinc-700 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">No Interviews Recorded</h3>
                            <p className="text-theme-text-disabled text-sm mb-6 max-w-md mx-auto">
                                Your interview intelligence will appear here after your first recorded session.
                            </p>
                            <button className="bg-white text-black hover:bg-zinc-200 px-6 py-3 rounded-xl font-bold text-sm transition-all inline-flex items-center gap-2">
                                <Plus size={16} /> Record Interview
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default InterviewBriefDashboard;
