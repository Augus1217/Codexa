import React, { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { generateCareerIntelligence } from '@/utils/careerIntelligenceEngine';
import { 
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
    ScatterChart, Scatter, CartesianGrid, Cell, ZAxis 
} from 'recharts';

const CareerIntelligenceDashboard = () => {
    const resData = useSelector((state) => state.res);
    const navigate = useNavigate();

    const intelligence = useMemo(() => generateCareerIntelligence(resData), [resData]);

    if (!intelligence) return <div className="p-10 text-theme-text-primary">Loading Intelligence...</div>;

    const { 
        overallStrength, signals, gaps, topActions, components 
    } = intelligence;

    // Data for Experience Quality
    const expQualityData = [
        { name: 'Role Clarity', value: components.experience.roleClarity },
        { name: 'Impact Evidence', value: components.experience.impactEvidence },
        { name: 'Proof Density', value: components.experience.proofDensity },
    ];

    // Data for Skill Credibility Map
    // We'll assign arbitrary X (Relevance) and Y (Evidence) for the map based on category
    const skillMapData = [
        ...components.skills.proven.map((s, i) => ({ name: s, evidence: 90 + (i%10), relevance: 90 - (i%10), type: 'proven' })),
        ...components.skills.supported.map((s, i) => ({ name: s, evidence: 60 + (i%10), relevance: 70 - (i%10), type: 'supported' })),
        ...components.skills.listed.map((s, i) => ({ name: s, evidence: 20 + (i%10), relevance: 50 - (i%10), type: 'listed' })),
    ];

    // Data for Project Strength
    const projStrengthData = [
        { name: 'Strong Tech', value: components.projects.strongTechCount * 33 },
        { name: 'Live Links', value: components.projects.linksCount * 33 },
        { name: 'Outcomes', value: components.projects.outcomesCount * 33 },
        { name: 'Evidence', value: components.projects.projectEvidenceScore }
    ];

    return (
        <div className="min-h-screen bg-[#060606] text-slate-200 font-sans p-4 sm:p-8 md:p-12 selection:bg-secondary/30">
            <div className="max-w-7xl mx-auto space-y-12">
                
                {/* HEADER / NAVIGATION */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-6">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-theme-text-primary">Career Profile Intelligence</h1>
                        <p className="text-slate-400 mt-2 text-sm">Auditing your professional identity and evidence strength.</p>
                    </div>
                    <button onClick={() => navigate('/app/build-resume/preview-content')} className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-bold text-theme-text-primary transition-all">
                        View Resume PDF
                    </button>
                </div>

                {/* HERO VISUALIZATION */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Overall Strength */}
                    <div className="lg:col-span-4 bg-[#0d0d0d] rounded-3xl border border-slate-800/60 p-8 shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6">Profile Strength</h2>
                        <div className="relative flex items-center justify-center">
                            <svg width="180" height="180" viewBox="0 0 100 100" className="transform -rotate-90">
                                <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="6" />
                                <circle cx="50" cy="50" r="45" fill="none" stroke={overallStrength >= 80 ? "#10b981" : overallStrength >= 50 ? "#f59e0b" : "#ef4444"} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${overallStrength * 2.82} 282`} className="transition-all duration-1000 ease-out" />
                            </svg>
                            <div className="absolute flex flex-col items-center justify-center">
                                <span className="text-5xl font-black text-theme-text-primary">{overallStrength}</span>
                                <span className="text-[10px] text-slate-400 uppercase mt-1 font-bold">out of 100</span>
                            </div>
                        </div>
                        <p className="mt-8 text-lg font-bold text-emerald-400">
                            {overallStrength >= 80 ? 'Strong Foundation' : overallStrength >= 50 ? 'Needs Evidence' : 'Incomplete Profile'}
                        </p>
                    </div>

                    {/* Key Signals */}
                    <div className="lg:col-span-8 bg-[#0d0d0d] rounded-3xl border border-slate-800/60 p-8 flex flex-col justify-center">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8">Profile Signals</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6">
                            {[
                                { label: 'Completeness', val: signals.completeness },
                                { label: 'Evidence Strength', val: signals.evidence },
                                { label: 'Technical Depth', val: signals.technicalDepth },
                                { label: 'Specificity', val: signals.specificity },
                                { label: 'Communication', val: signals.communication },
                                { label: 'Job Alignment', val: signals.jobAlignment }
                            ].map((sig, idx) => (
                                <div key={idx} className="flex flex-col gap-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-sm font-bold text-slate-300">{sig.label}</span>
                                        <span className="text-xs font-black text-slate-500">{sig.val}</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-slate-400 rounded-full transition-all duration-700" style={{ width: `${sig.val}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* PRIORITIZED ACTION ENGINE */}
                {topActions.length > 0 && (
                    <div className="bg-gradient-to-r from-blue-900/20 to-indigo-900/10 border border-blue-900/30 rounded-3xl p-8 lg:p-10">
                        <h3 className="text-sm font-black text-blue-400 uppercase tracking-widest mb-6 flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Your Next {topActions.length} Moves
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {topActions.map((action, i) => (
                                <div key={i} onClick={() => navigate(action.link)} className="bg-theme-bg-primary/40 border border-slate-800/60 hover:border-blue-500/50 rounded-2xl p-6 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-[0_10px_30px_-10px_rgba(59,130,246,0.2)] group">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="text-3xl font-black text-slate-800 group-hover:text-blue-900/50 transition-colors">0{i+1}</span>
                                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${action.severity === 'HIGH' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}`}>{action.severity} IMPACT</span>
                                    </div>
                                    <h4 className="text-base font-bold text-slate-200 mb-2">{action.title}</h4>
                                    <p className="text-xs text-slate-400 leading-relaxed">{action.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* COMPONENT INTELLIGENCE GRID */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Experience Matrix */}
                    <div className="bg-[#0a0a0a] border border-slate-800/60 rounded-3xl p-8">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8">Experience Quality</h3>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={expQualityData} layout="vertical" margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                                    <XAxis type="number" domain={[0, 100]} hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} width={120} />
                                    <Tooltip cursor={{fill: '#1e293b', opacity: 0.4}} contentStyle={{backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px'}} />
                                    <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={16}>
                                        {expQualityData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.value > 70 ? '#10b981' : entry.value > 40 ? '#f59e0b' : '#ef4444'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-800/50">
                            <p className="text-sm text-slate-400"><strong className="text-theme-text-primary">Proof Density: {components.experience.proofDensity}%</strong> — {components.experience.proofDensity > 50 ? 'Strong evidence of impact.' : 'Experience lacks measurable outcomes.'}</p>
                        </div>
                    </div>

                    {/* Skill Credibility Map */}
                    <div className="bg-[#0a0a0a] border border-slate-800/60 rounded-3xl p-8">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Skill Credibility Map</h3>
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                    <XAxis type="number" dataKey="evidence" name="Evidence" domain={[0, 100]} tick={{fill: '#64748b', fontSize: 10}} tickLine={false} axisLine={{stroke: '#334155'}} />
                                    <YAxis type="number" dataKey="relevance" name="Relevance" domain={[0, 100]} tick={{fill: '#64748b', fontSize: 10}} tickLine={false} axisLine={false} />
                                    <ZAxis type="category" dataKey="name" name="Skill" />
                                    <Tooltip cursor={{strokeDasharray: '3 3'}} contentStyle={{backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px'}} />
                                    <Scatter name="Skills" data={skillMapData}>
                                        {skillMapData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.type === 'proven' ? '#10b981' : entry.type === 'supported' ? '#3b82f6' : '#64748b'} />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 flex gap-4 text-[10px] font-bold uppercase tracking-wider text-slate-500 justify-center">
                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Proven</span>
                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Supported</span>
                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-500"></span> Listed Only</span>
                        </div>
                    </div>

                    {/* Project Evidence */}
                    <div className="bg-[#0a0a0a] border border-slate-800/60 rounded-3xl p-8">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8">Project Evidence Strength</h3>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={projStrengthData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} dy={10} />
                                    <YAxis domain={[0, 100]} hide />
                                    <Tooltip cursor={{fill: '#1e293b', opacity: 0.4}} contentStyle={{backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px'}} />
                                    <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={32}>
                                        {projStrengthData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.name === 'Evidence' ? '#c084fc' : '#6d28d9'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Signal Gaps List */}
                    <div className="bg-red-950/10 border border-red-900/20 rounded-3xl p-8">
                        <h3 className="text-xs font-black text-red-500/70 uppercase tracking-widest mb-6">Career Signal Gaps</h3>
                        <div className="flex flex-col gap-4">
                            {gaps.length === 0 ? (
                                <p className="text-sm text-slate-400">No major signal gaps detected. Strong profile.</p>
                            ) : (
                                gaps.map((gap, idx) => (
                                    <div key={idx} className="flex gap-4 items-start pb-4 border-b border-red-900/10 last:border-0 last:pb-0">
                                        <div className="text-xs font-bold text-slate-600 mt-0.5">0{idx+1}</div>
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-300">{gap.title}</h4>
                                            <p className="text-xs text-slate-500 mt-1">{gap.desc}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default CareerIntelligenceDashboard;
