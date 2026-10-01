import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Briefcase, Plus, TrendingUp, Target, Search, Clock, CheckCircle2, ChevronRight, AlertCircle, BarChart2
} from 'lucide-react';
import { 
    ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip as RechartsTooltip, Cell 
} from 'recharts';
import { dashboardStats, opportunityPortfolio, mockJobs, skillMarketSignals } from './jobMatchMockData';
import JobInputModal from './JobInputModal';

// Shared ScoreRing component
const ScoreRing = ({ score, size = 50, strokeWidth = 4 }) => {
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
                <span className="text-sm font-bold text-theme-text-primary">{score}</span>
            </div>
        </div>
    );
};

const OpportunityCard = ({ job, onClick }) => {
    const getPriorityColor = (priority) => {
        switch(priority) {
            case 'HIGH': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'MEDIUM': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
            case 'LOW': return 'bg-zinc-500/10 text-theme-text-muted border-zinc-500/20';
            default: return 'bg-[#1a1a1a] text-theme-text-muted border-[#2a2a2a]';
        }
    };

    return (
        <div 
            onClick={onClick}
            className="bg-[#0a0a0a] border border-[#212121] hover:border-theme-border-subtle hover:bg-[#121212] rounded-3xl p-6 transition-all duration-300 cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        >
            <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-theme-text-primary group-hover:text-orange-500 transition-colors">{job.title}</h3>
                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded border ${getPriorityColor(job.priority)}`}>
                        {job.priority} PRIORITY
                    </span>
                </div>
                <div className="text-sm text-theme-text-muted font-medium flex items-center gap-2">
                    <span className="text-theme-text-primary">{job.company}</span>
                    <span>•</span>
                    <span>{job.location}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-xs bg-[#1a1a1a] text-theme-text-secondary px-3 py-1 rounded-full">{job.experienceLevel}</span>
                    <span className="text-xs bg-[#1a1a1a] text-theme-text-secondary px-3 py-1 rounded-full">{job.workMode}</span>
                    <span className="text-xs bg-[#1a1a1a] text-theme-text-secondary px-3 py-1 rounded-full flex items-center gap-1">
                        <Target size={12} className="text-blue-400" />
                        Alignment: {job.careerValue}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-6 sm:pl-6 sm:border-l border-[#1a1a1a]">
                <div className="flex gap-6">
                    <div className="flex flex-col items-center">
                        <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Match</span>
                        <ScoreRing score={job.match.overall} />
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider mb-2">Readiness</span>
                        <ScoreRing score={job.readiness.overall} />
                    </div>
                </div>
                <div className="hidden md:flex p-3 bg-[#1a1a1a] group-hover:bg-white text-theme-text-muted group-hover:text-black rounded-xl transition-all">
                    <ChevronRight size={20} />
                </div>
            </div>
        </div>
    );
};

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-[#0a0a0a] border border-[#2a2a2a] p-4 rounded-xl shadow-xl">
                <p className="font-bold text-theme-text-primary mb-2">{data.name}</p>
                <div className="space-y-1 text-sm">
                    <p className="text-theme-text-muted">Match: <span className="text-theme-text-primary font-medium">{data.x}%</span></p>
                    <p className="text-theme-text-muted">Alignment: <span className="text-theme-text-primary font-medium">{data.y}%</span></p>
                    <p className="text-theme-text-muted">Prep Effort: <span className="text-theme-text-primary font-medium">{data.effortText}</span></p>
                </div>
            </div>
        );
    }
    return null;
};

const JobMatchDashboard = () => {
    const navigate = useNavigate();
    const [isInputModalOpen, setIsInputModalOpen] = useState(false);
    const [showMap, setShowMap] = useState(false);

    // Prepare scatter chart data from mock jobs
    const mapData = mockJobs.map(job => ({
        id: job.id,
        name: job.company + ' - ' + job.title,
        x: job.match.overall,
        y: job.careerAlignmentScore,
        z: 100 - job.readiness.overall, // Lower readiness = bigger effort bubble
        effortText: job.readiness.overall > 80 ? 'Low' : job.readiness.overall > 60 ? 'Medium' : 'High',
        priority: job.priority
    }));

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 font-sans p-6 sm:p-8 lg:p-12">
            <div className="max-w-6xl mx-auto space-y-12">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                <Briefcase className="w-5 h-5 text-orange-500" />
                            </div>
                            <span className="text-sm font-bold text-orange-500 uppercase tracking-widest">Opportunity Intelligence</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">Job Match</h1>
                        <p className="text-theme-text-muted max-w-2xl">
                            Find opportunities that fit your career profile, not just your resume keywords.
                        </p>
                    </div>

                    <div className="flex flex-col items-end gap-4">
                        <div className="bg-[#121212] border border-[#2a2a2a] px-4 py-2 rounded-xl flex flex-col">
                            <span className="text-[10px] text-theme-text-disabled font-bold uppercase tracking-wider">Your Target</span>
                            <span className="text-sm font-medium text-theme-text-primary">Backend Engineer • Entry Level</span>
                        </div>
                        <button 
                            onClick={() => setIsInputModalOpen(true)}
                            className="bg-white text-black hover:bg-zinc-200 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                        >
                            <Plus size={18} />
                            Analyze Opportunity
                        </button>
                    </div>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-[#121212] border border-[#1a1a1a] rounded-2xl p-6">
                        <div className="text-3xl font-bold text-theme-text-primary mb-1">{dashboardStats.saved}</div>
                        <div className="text-sm text-theme-text-muted font-medium">Saved Jobs</div>
                    </div>
                    <div className="bg-green-500/5 border border-green-500/10 rounded-2xl p-6">
                        <div className="text-3xl font-bold text-green-500 mb-1">{dashboardStats.strongMatches}</div>
                        <div className="text-sm text-theme-text-muted font-medium">Strong Matches</div>
                    </div>
                    <div className="bg-orange-500/5 border border-orange-500/10 rounded-2xl p-6">
                        <div className="text-3xl font-bold text-orange-500 mb-1">{dashboardStats.partialMatches}</div>
                        <div className="text-sm text-theme-text-muted font-medium">Partial Matches</div>
                    </div>
                    <div className="bg-zinc-500/5 border border-zinc-500/10 rounded-2xl p-6">
                        <div className="text-3xl font-bold text-theme-text-disabled mb-1">{dashboardStats.lowAlignment}</div>
                        <div className="text-sm text-theme-text-muted font-medium">Low Alignment</div>
                    </div>
                </div>

                {/* Opportunity Portfolio */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-theme-text-primary flex items-center gap-2">
                        <Target className="text-theme-text-muted" size={20} />
                        Your Opportunity Portfolio
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-[#0a0a0a] border border-green-500/30 rounded-2xl p-6 relative overflow-hidden group hover:border-green-500 transition-colors">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-3xl group-hover:bg-green-500/10 transition-colors"></div>
                            <div className="relative z-10">
                                <span className="text-xs font-bold text-green-500 uppercase tracking-wider block mb-2">Apply Now</span>
                                <div className="text-4xl font-extrabold text-theme-text-primary mb-2">{opportunityPortfolio.applyNow}</div>
                                <p className="text-xs text-theme-text-muted">Strong match, low preparation gap</p>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] border border-orange-500/30 rounded-2xl p-6 relative overflow-hidden group hover:border-orange-500 transition-colors">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl group-hover:bg-orange-500/10 transition-colors"></div>
                            <div className="relative z-10">
                                <span className="text-xs font-bold text-orange-500 uppercase tracking-wider block mb-2">Prepare First</span>
                                <div className="text-4xl font-extrabold text-theme-text-primary mb-2">{opportunityPortfolio.prepareThenApply}</div>
                                <p className="text-xs text-theme-text-muted">Strong potential, meaningful gaps</p>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] border border-blue-500/30 rounded-2xl p-6 relative overflow-hidden group hover:border-blue-500 transition-colors">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors"></div>
                            <div className="relative z-10">
                                <span className="text-xs font-bold text-blue-500 uppercase tracking-wider block mb-2">Stretch</span>
                                <div className="text-4xl font-extrabold text-theme-text-primary mb-2">{opportunityPortfolio.stretch}</div>
                                <p className="text-xs text-theme-text-muted">High alignment, large experience gap</p>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] border border-theme-border-subtle/50 rounded-2xl p-6 relative overflow-hidden group hover:border-zinc-500 transition-colors">
                            <div className="relative z-10">
                                <span className="text-xs font-bold text-theme-text-muted uppercase tracking-wider block mb-2">Explore Later</span>
                                <div className="text-4xl font-extrabold text-theme-text-primary mb-2">{opportunityPortfolio.saveForLater}</div>
                                <p className="text-xs text-theme-text-disabled">Low alignment or unrelated</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Opportunity Map (Collapsible) */}
                <div className="bg-[#121212] border border-[#1a1a1a] rounded-3xl overflow-hidden">
                    <div 
                        className="p-6 flex items-center justify-between cursor-pointer hover:bg-[#1a1a1a] transition-colors"
                        onClick={() => setShowMap(!showMap)}
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
                                <BarChart2 size={18} />
                            </div>
                            <h2 className="text-lg font-bold text-theme-text-primary">Opportunity Map</h2>
                        </div>
                        <ChevronRight className={`w-5 h-5 text-theme-text-disabled transition-transform duration-300 ${showMap ? "rotate-90" : ""}`} />
                    </div>
                    
                    {showMap && (
                        <div className="p-6 pt-0 border-t border-[#1a1a1a]">
                            <p className="text-sm text-theme-text-muted mb-6">
                                Visualize your opportunities. Top right is ideal (high match + high alignment). Bubble size indicates preparation effort.
                            </p>
                            <div className="h-[400px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                        <XAxis type="number" dataKey="x" name="Match" unit="%" stroke="#52525B" tick={{fill: '#A1A1AA'}} domain={[30, 100]} />
                                        <YAxis type="number" dataKey="y" name="Alignment" unit="%" stroke="#52525B" tick={{fill: '#A1A1AA'}} domain={[30, 100]} />
                                        <ZAxis type="number" dataKey="z" range={[100, 1000]} name="Effort" />
                                        <RechartsTooltip cursor={{strokeDasharray: '3 3'}} content={<CustomTooltip />} />
                                        <Scatter name="Jobs" data={mapData}>
                                            {mapData.map((entry, index) => (
                                                <Cell 
                                                    key={`cell-${index}`} 
                                                    fill={entry.priority === 'HIGH' ? '#22C55E' : entry.priority === 'MEDIUM' ? '#F97316' : '#71717A'} 
                                                    fillOpacity={0.6}
                                                />
                                            ))}
                                        </Scatter>
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </div>
                            
                            <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-[#1a1a1a]">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-green-500 opacity-60"></div>
                                    <span className="text-xs text-theme-text-muted">High Priority</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-orange-500 opacity-60"></div>
                                    <span className="text-xs text-theme-text-muted">Medium Priority</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-zinc-500 opacity-60"></div>
                                    <span className="text-xs text-theme-text-muted">Low Priority</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Top Opportunities List */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-xl font-bold text-theme-text-primary">Top Opportunities</h2>
                        <button className="text-sm font-medium text-theme-text-muted hover:text-theme-text-primary transition-colors">
                            View All →
                        </button>
                    </div>
                    
                    <div className="space-y-4">
                        {mockJobs.slice(0, 3).map(job => (
                            <OpportunityCard 
                                key={job.id} 
                                job={job} 
                                onClick={() => navigate(`/app/career/job-match/${job.id}`)}
                            />
                        ))}
                    </div>
                </div>

            </div>

            {/* Modal */}
            <JobInputModal 
                isOpen={isInputModalOpen} 
                onClose={() => setIsInputModalOpen(false)} 
            />
        </div>
    );
};

export default JobMatchDashboard;
