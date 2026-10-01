import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Target, Plus, TrendingUp, AlertTriangle, 
    ChevronRight, CheckCircle2, Clock, Search, Zap, Layers, BarChart2, Briefcase
} from 'lucide-react';
import { 
    ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, 
    Tooltip as RechartsTooltip, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { 
    skillArenaStats, skillQueue, heatmapData, radarData, mockSkills, skillClusters, skillDebt 
} from './skillArenaMockData';

// Shared ScoreRing component
const ScoreRing = ({ score, size = 60, strokeWidth = 5 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (score / 100) * circumference;
    
    const getColor = (s) => {
        if (s >= 80) return 'text-green-500';
        if (s >= 60) return 'text-orange-500';
        return 'text-red-500';
    };

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90 w-full h-full">
                <circle
                    className="text-[#2a2a2a] stroke-current"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                <circle
                    className={`${getColor(score)} stroke-current transition-all duration-1000 ease-in-out`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
                />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-theme-text-primary">{score}</span>
            </div>
        </div>
    );
};

const SkillCard = ({ skill, onClick }) => {
    const getStateColor = (state) => {
        switch(state) {
            case 'Strong Evidence': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'Developing': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'Practicing': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
            case 'Needs Attention': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-theme-bg-overlay text-theme-text-muted border-theme-border-subtle';
        }
    };

    return (
        <div 
            onClick={onClick}
            className="bg-[#121212] border border-[#2a2a2a] hover:border-orange-500/50 rounded-2xl p-4 cursor-pointer group transition-all"
        >
            <div className="flex justify-between items-start mb-3">
                <h4 className="font-bold text-theme-text-primary group-hover:text-orange-400 transition-colors">{skill.name}</h4>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getStateColor(skill.state)}`}>
                    {skill.state}
                </span>
            </div>
            <div className="flex items-center justify-between text-xs mt-4 pt-3 border-t border-[#1a1a1a]">
                <span className="text-theme-text-disabled font-medium">Relevance: <span className="text-theme-text-secondary">{skill.relevance?.career || 'Medium'}</span></span>
                <span className="text-theme-text-disabled flex items-center gap-1 group-hover:text-theme-text-primary transition-colors">Details <ChevronRight size={12}/></span>
            </div>
        </div>
    );
};

const SkillArenaDashboard = () => {
    const navigate = useNavigate();
    const [showRadar, setShowRadar] = useState(false);
    const [showHeatmap, setShowHeatmap] = useState(false);

    const heatmapTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] p-3 rounded-xl shadow-xl text-sm">
                    <p className="font-bold text-theme-text-primary mb-1">{data.name}</p>
                    <p className="text-theme-text-muted">Relevance: <span className="text-theme-text-primary">{data.relevance}%</span></p>
                    <p className="text-theme-text-muted">Evidence: <span className="text-theme-text-primary">{data.evidence}%</span></p>
                    <p className="text-theme-text-disabled mt-1 uppercase text-[10px] font-bold">{data.priority} PRIORITY</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans p-6 sm:p-8 lg:p-12 pb-24">
            <div className="max-w-6xl mx-auto space-y-12">
                
                {/* 1. Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                <Target className="w-5 h-5 text-orange-500" />
                            </div>
                            <span className="text-sm font-bold text-orange-500 uppercase tracking-widest">Skill Intelligence</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">Skill Arena</h1>
                        <p className="text-theme-text-muted max-w-xl">
                            Understand your strengths, identify meaningful gaps, and build evidence through targeted practice.
                        </p>
                    </div>

                    <div className="flex flex-col items-end gap-4">
                        <div className="bg-[#121212] border border-[#2a2a2a] px-4 py-2 rounded-xl flex flex-col items-end">
                            <span className="text-[10px] text-theme-text-disabled font-bold uppercase tracking-wider">Career Target</span>
                            <span className="text-sm font-medium text-theme-text-primary">{skillArenaStats.target}</span>
                        </div>
                        <div className="flex gap-3">
                            <button className="bg-[#121212] border border-[#2a2a2a] text-theme-text-primary hover:bg-[#1a1a1a] px-5 py-2.5 rounded-xl font-bold text-sm transition-all">
                                Explore Skills
                            </button>
                            <button className="bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all">
                                <Zap size={16} fill="currentColor" />
                                Assess Me
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 2. Skill Readiness & Priority (Left Column) */}
                    <div className="lg:col-span-1 space-y-8">
                        {/* Overall Readiness */}
                        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-theme-text-primary mb-1">Skill Readiness</h3>
                                <div className="text-xs font-medium text-theme-text-disabled space-y-1 mt-3">
                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> Strong: {skillArenaStats.categories.strong}</div>
                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Developing: {skillArenaStats.categories.developing}</div>
                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Attention: {skillArenaStats.categories.needsAttention}</div>
                                </div>
                            </div>
                            <ScoreRing score={skillArenaStats.readiness} size={80} strokeWidth={6} />
                        </div>

                        {/* Top Priority */}
                        <div className="bg-orange-500/5 border border-orange-500/20 rounded-3xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10"><Target size={80} /></div>
                            <div className="relative z-10">
                                <span className="text-xs font-bold text-orange-500 uppercase tracking-widest block mb-2">Your Top Priority</span>
                                <h3 className="text-2xl font-black text-theme-text-primary mb-3">{skillArenaStats.topPriority.name}</h3>
                                <p className="text-sm text-theme-text-secondary mb-6 bg-[#1a1a1a]/50 p-3 rounded-xl border border-[#2a2a2a]">
                                    <span className="font-bold text-theme-text-disabled block mb-1">Why:</span>
                                    {skillArenaStats.topPriority.why}
                                </p>
                                <button 
                                    onClick={() => navigate(`/app/career/skill-arena/${skillArenaStats.topPriority.id}`)}
                                    className="w-full bg-orange-500 text-theme-text-primary font-bold py-3 rounded-xl hover:bg-orange-600 transition-colors"
                                >
                                    Practice Now
                                </button>
                            </div>
                        </div>

                        {/* Next Best */}
                        <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6">
                             <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest block mb-2">Next Best Investment</span>
                             <h3 className="text-lg font-bold text-theme-text-primary mb-2">{skillArenaStats.nextBest.name}</h3>
                             <p className="text-xs text-theme-text-muted mb-4">{skillArenaStats.nextBest.why}</p>
                             <button className="text-sm font-bold text-theme-text-primary border-b border-white hover:text-orange-500 hover:border-orange-500 transition-colors pb-0.5">
                                Start Skill Plan →
                             </button>
                        </div>
                    </div>

                    {/* 3. Skill Queue & Portfolio (Right Column) */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Skill Queue */}
                        <div>
                            <h2 className="text-xl font-bold text-theme-text-primary mb-4 flex items-center gap-2">
                                <Layers className="text-theme-text-muted" size={20} />
                                Your Skill Queue
                            </h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-[#121212] border-t-2 border-orange-500 rounded-2xl p-4">
                                    <span className="text-xs font-bold text-orange-500 block mb-3">🔥 NOW</span>
                                    <div className="space-y-2">
                                        {skillQueue.now.map(id => {
                                            const s = mockSkills.find(sk => sk.id === id);
                                            return s ? <div key={id} onClick={() => navigate(`/app/career/skill-arena/${id}`)} className="text-sm font-bold text-theme-text-primary cursor-pointer hover:text-orange-400">{s.name}</div> : null;
                                        })}
                                    </div>
                                </div>
                                <div className="bg-[#121212] border-t-2 border-blue-500 rounded-2xl p-4">
                                    <span className="text-xs font-bold text-blue-500 block mb-3">→ NEXT</span>
                                    <div className="space-y-2">
                                        {skillQueue.next.map(id => {
                                            const s = mockSkills.find(sk => sk.id === id);
                                            return s ? <div key={id} onClick={() => navigate(`/app/career/skill-arena/${id}`)} className="text-sm font-medium text-zinc-200 cursor-pointer hover:text-theme-text-primary">{s.name}</div> : null;
                                        })}
                                    </div>
                                </div>
                                <div className="bg-[#121212] border-t-2 border-green-500 rounded-2xl p-4">
                                    <span className="text-xs font-bold text-green-500 block mb-3">✓ MAINTAIN</span>
                                    <div className="space-y-2">
                                        {skillQueue.maintain.map(id => {
                                            const s = mockSkills.find(sk => sk.id === id);
                                            return s ? <div key={id} onClick={() => navigate(`/app/career/skill-arena/${id}`)} className="text-sm text-theme-text-muted cursor-pointer hover:text-theme-text-primary">{s.name}</div> : null;
                                        })}
                                    </div>
                                </div>
                                <div className="bg-[#121212] border-t-2 border-zinc-600 rounded-2xl p-4">
                                    <span className="text-xs font-bold text-theme-text-disabled block mb-3">○ DEFER</span>
                                    <div className="space-y-2">
                                        {skillQueue.defer.map(id => {
                                            const s = mockSkills.find(sk => sk.id === id);
                                            return s ? <div key={id} onClick={() => navigate(`/app/career/skill-arena/${id}`)} className="text-sm text-theme-text-disabled line-through cursor-pointer hover:text-theme-text-primary">{s.name}</div> : null;
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Skill Portfolio */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-theme-text-primary flex items-center gap-2">
                                    <Briefcase className="text-theme-text-muted" size={20} />
                                    Skill Portfolio
                                </h2>
                                <button className="text-sm font-medium text-theme-text-muted hover:text-theme-text-primary">View All</button>
                            </div>
                            <div className="space-y-6 bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6">
                                {Object.entries(skillClusters).slice(0,3).map(([cluster, skills], idx) => (
                                    <div key={idx}>
                                        <h3 className="text-sm font-bold text-theme-text-disabled uppercase tracking-widest mb-3 border-b border-[#1a1a1a] pb-2">{cluster}</h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                            {skills.map((skillName, sIdx) => {
                                                const sk = mockSkills.find(s => s.name === skillName);
                                                if (!sk) return (
                                                     <div key={sIdx} className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-3 text-sm text-theme-text-disabled">{skillName}</div>
                                                );
                                                return <SkillCard key={sk.id} skill={sk} onClick={() => navigate(`/app/career/skill-arena/${sk.id}`)} />;
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. Visualizations (Collapsible) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Radar Chart */}
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl overflow-hidden">
                        <div 
                            className="p-5 flex items-center justify-between cursor-pointer hover:bg-[#121212] transition-colors border-b border-[#1a1a1a]"
                            onClick={() => setShowRadar(!showRadar)}
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400"><Target size={16}/></div>
                                <h3 className="font-bold text-theme-text-primary">Skill Radar</h3>
                            </div>
                            <ChevronRight className={`w-5 h-5 text-theme-text-disabled transition-transform ${showRadar ? 'rotate-90' : ''}`} />
                        </div>
                        {showRadar && (
                            <div className="p-6 h-[300px] flex justify-center items-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                        <PolarGrid stroke="#2a2a2a" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#A1A1AA', fontSize: 12 }} />
                                        <Radar name="Skills" dataKey="A" stroke="#f97316" fill="#f97316" fillOpacity={0.2} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>

                    {/* Heatmap/Scatter */}
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl overflow-hidden">
                        <div 
                            className="p-5 flex items-center justify-between cursor-pointer hover:bg-[#121212] transition-colors border-b border-[#1a1a1a]"
                            onClick={() => setShowHeatmap(!showHeatmap)}
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-purple-500/10 rounded-lg text-purple-400"><BarChart2 size={16}/></div>
                                <h3 className="font-bold text-theme-text-primary">Relevance vs Evidence</h3>
                            </div>
                            <ChevronRight className={`w-5 h-5 text-theme-text-disabled transition-transform ${showHeatmap ? 'rotate-90' : ''}`} />
                        </div>
                        {showHeatmap && (
                            <div className="p-6 h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: -20 }}>
                                        <XAxis type="number" dataKey="evidence" name="Evidence" domain={[0, 100]} stroke="#52525B" tick={{fontSize: 10}} label={{ value: 'Evidence Strength →', position: 'bottom', fill: '#71717A', fontSize: 10 }}/>
                                        <YAxis type="number" dataKey="relevance" name="Relevance" domain={[0, 100]} stroke="#52525B" tick={{fontSize: 10}} label={{ value: 'Career Relevance ↑', angle: -90, position: 'insideLeft', fill: '#71717A', fontSize: 10 }}/>
                                        <ZAxis type="number" range={[100, 100]} />
                                        <RechartsTooltip cursor={{strokeDasharray: '3 3'}} content={heatmapTooltip} />
                                        <Scatter data={heatmapData}>
                                            {heatmapData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.priority === 'High' ? '#f97316' : entry.priority === 'Maintain' ? '#22c55e' : '#71717a'} />
                                            ))}
                                        </Scatter>
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>
                </div>

                {/* 5. Skill Debt */}
                <div>
                    <h2 className="text-xl font-bold text-theme-text-primary mb-4 flex items-center gap-2">
                        <AlertTriangle className="text-orange-500" size={20} />
                        Skill Debt
                    </h2>
                    <p className="text-sm text-theme-text-muted mb-4">Capabilities that are repeatedly relevant but currently lack sufficient evidence.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {skillDebt.map((debt, idx) => (
                            <div key={idx} className="bg-[#0a0a0a] border border-[#212121] p-5 rounded-2xl flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-bold text-theme-text-primary text-lg">{debt.skill}</h3>
                                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${debt.level === 'High' ? 'bg-red-500/10 text-red-500 border-red-500/20' : debt.level === 'Medium' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-zinc-500/10 text-theme-text-muted border-zinc-500/20'}`}>
                                            {debt.level} Debt
                                        </span>
                                    </div>
                                    <p className="text-xs text-theme-text-muted mb-4 bg-[#121212] p-2 rounded-lg border border-[#1a1a1a]">
                                        <span className="font-bold text-theme-text-disabled block mb-1">Why accumulated:</span>
                                        {debt.whyAccumulated}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-blue-400 mb-3"><span className="font-bold">To reduce:</span> {debt.howToReduce}</p>
                                    <button onClick={() => navigate(`/app/career/skill-arena/${debt.id}`)} className="text-xs font-bold text-theme-text-primary bg-[#1a1a1a] hover:bg-[#2a2a2a] py-2 px-4 rounded-lg transition-colors w-full">
                                        Address Debt
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SkillArenaDashboard;
