import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Command, Plus, Search, Filter, AlertTriangle, 
    Calendar, CheckCircle2, ChevronRight, Briefcase, 
    Activity, LayoutGrid, List, MessageSquare, Clock
} from 'lucide-react';
import { 
    commandCenterStats, todaysActions, mockApplications, pipelineStages, pipelineInsights 
} from './appCommandCenterMockData';

const ApplicationCard = ({ app, onClick }) => {
    const getHealthColor = (health) => {
        switch(health) {
            case 'On Track': return 'text-green-500 bg-green-500/10 border-green-500/20';
            case 'Needs Attention': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
            case 'Deadline Soon': return 'text-red-500 bg-red-500/10 border-red-500/20';
            default: return 'text-theme-text-muted bg-theme-bg-overlay/50 border-theme-border-subtle/50';
        }
    };

    return (
        <div 
            onClick={onClick}
            className="bg-[#121212] border border-[#2a2a2a] hover:border-orange-500/50 rounded-2xl p-4 cursor-pointer group transition-all"
        >
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h4 className="font-bold text-theme-text-primary group-hover:text-orange-400 transition-colors line-clamp-1">{app.role}</h4>
                    <span className="text-xs text-theme-text-muted flex items-center gap-1"><Briefcase size={12}/> {app.company}</span>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getHealthColor(app.health)}`}>
                    {app.health}
                </span>
            </div>
            
            {app.nextAction && (
                <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl p-3 mt-3">
                    <span className="text-[10px] text-theme-text-disabled font-bold uppercase tracking-wider flex items-center gap-1 mb-1">
                        <AlertTriangle size={12} className="text-orange-500"/> Next Action
                    </span>
                    <p className="text-xs font-medium text-theme-text-primary">{app.nextAction}</p>
                </div>
            )}
            
            <div className="flex items-center justify-between text-xs mt-4 pt-3 border-t border-[#1a1a1a]">
                <span className="text-theme-text-disabled font-medium">Match: <span className="text-theme-text-secondary">{app.jobMatch}%</span></span>
                <span className="text-theme-text-disabled flex items-center gap-1 group-hover:text-theme-text-primary transition-colors">Details <ChevronRight size={12}/></span>
            </div>
        </div>
    );
};

const AppCommandCenterDashboard = () => {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
    const [searchQuery, setSearchQuery] = useState('');

    const filteredApps = mockApplications.filter(app => 
        app.company.toLowerCase().includes(searchQuery.toLowerCase()) || 
        app.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#050505] text-neutral-100 font-sans p-6 sm:p-8 lg:p-12 pb-24">
            <div className="max-w-7xl mx-auto space-y-12">
                
                {/* 1. Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                <Command className="w-5 h-5 text-orange-500" />
                            </div>
                            <span className="text-sm font-bold text-orange-500 uppercase tracking-widest">Career Arena</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-theme-text-primary mb-2">Application Command Center</h1>
                        <p className="text-theme-text-muted max-w-xl">
                            The operating system for your job search. Track context, prioritize actions, and learn from every application.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button className="bg-white text-black hover:bg-zinc-200 px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all">
                            <Plus size={16} fill="currentColor" />
                            Add Application
                        </button>
                    </div>
                </div>

                {/* 2. Top Metric Bar */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black text-theme-text-primary">{commandCenterStats.activeApplications}</span>
                        <span className="text-xs text-theme-text-disabled font-bold uppercase tracking-widest mt-1">Active</span>
                    </div>
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black text-blue-400">{commandCenterStats.interviews}</span>
                        <span className="text-xs text-theme-text-disabled font-bold uppercase tracking-widest mt-1">Interviews</span>
                    </div>
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black text-theme-text-secondary">{commandCenterStats.awaitingResponse}</span>
                        <span className="text-xs text-theme-text-disabled font-bold uppercase tracking-widest mt-1">Awaiting</span>
                    </div>
                    <div className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black text-orange-500">{commandCenterStats.followUpsDue}</span>
                        <span className="text-xs text-orange-500/70 font-bold uppercase tracking-widest mt-1">Follow-ups</span>
                    </div>
                    <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-black text-green-500">{commandCenterStats.offers}</span>
                        <span className="text-xs text-green-500/70 font-bold uppercase tracking-widest mt-1">Offers</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 3. Today's Actions (Left Column) */}
                    <div className="lg:col-span-1 space-y-6">
                        <h2 className="text-xl font-bold text-theme-text-primary flex items-center gap-2">
                            <Activity className="text-orange-500" size={20} />
                            Today's Commands
                        </h2>
                        <div className="space-y-4">
                            {todaysActions.map(action => (
                                <div key={action.id} className="bg-[#0a0a0a] border border-[#212121] rounded-2xl p-5 relative overflow-hidden group">
                                    <div className={`absolute top-0 left-0 w-1 h-full ${action.priority === 'High' ? 'bg-orange-500' : 'bg-blue-500'}`}></div>
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            {action.type === 'FollowUp' && <MessageSquare size={14} className="text-theme-text-muted" />}
                                            {action.type === 'Prepare' && <CheckCircle2 size={14} className="text-theme-text-muted" />}
                                            {action.type === 'Deadline' && <Clock size={14} className="text-red-400" />}
                                            <span className="text-[10px] font-bold text-theme-text-muted uppercase tracking-wider">{action.type}</span>
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-theme-text-primary text-sm mb-1">{action.company} — {action.role}</h3>
                                    <p className="text-orange-400 font-medium text-xs mb-2">⚠ {action.actionText}</p>
                                    <p className="text-xs text-theme-text-disabled mb-4">{action.why}</p>
                                    <button 
                                        onClick={() => navigate(`/app/career/application-command-center/${action.appId}`)}
                                        className="w-full bg-[#121212] border border-[#2a2a2a] text-theme-text-primary hover:bg-[#1a1a1a] px-4 py-2 rounded-xl font-bold text-xs transition-all"
                                    >
                                        Execute Command
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Pipeline Insights */}
                        <div className="mt-8 space-y-4">
                            <h3 className="text-sm font-bold text-theme-text-disabled uppercase tracking-widest mb-4">Pipeline Insights</h3>
                            {pipelineInsights.map(insight => (
                                <div key={insight.id} className="bg-[#121212] border border-[#1a1a1a] rounded-xl p-4 flex items-start gap-3">
                                    <AlertTriangle size={16} className={insight.type === 'danger' ? 'text-red-500' : insight.type === 'warning' ? 'text-orange-500' : 'text-blue-500'} />
                                    <div>
                                        <p className="text-xs text-theme-text-secondary mb-2">{insight.title}</p>
                                        <button className="text-[10px] font-bold text-theme-text-primary border-b border-white hover:text-orange-500 hover:border-orange-500 pb-0.5 transition-colors uppercase tracking-wider">
                                            {insight.actionText} →
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 4. Pipeline Board (Right Column) */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                            <h2 className="text-xl font-bold text-theme-text-primary flex items-center gap-2">
                                <LayoutGrid className="text-theme-text-muted" size={20} />
                                Active Pipeline
                            </h2>
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled w-4 h-4" />
                                    <input 
                                        type="text" 
                                        placeholder="Search applications..." 
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="bg-[#121212] border border-[#2a2a2a] text-sm text-theme-text-primary rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-orange-500 transition-colors w-full sm:w-64"
                                    />
                                </div>
                                <div className="flex bg-[#121212] border border-[#2a2a2a] rounded-xl p-1">
                                    <button 
                                        onClick={() => setViewMode('kanban')}
                                        className={`p-1.5 rounded-lg transition-colors ${viewMode === 'kanban' ? 'bg-[#2a2a2a] text-theme-text-primary' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
                                    >
                                        <LayoutGrid size={16} />
                                    </button>
                                    <button 
                                        onClick={() => setViewMode('list')}
                                        className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#2a2a2a] text-theme-text-primary' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
                                    >
                                        <List size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Kanban View */}
                        {viewMode === 'kanban' && (
                            <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
                                {pipelineStages.map(stage => {
                                    const stageApps = filteredApps.filter(a => a.pipelineStage === stage);
                                    if (stageApps.length === 0 && !['Applied', 'Interview', 'Assessment'].includes(stage)) return null;
                                    
                                    return (
                                        <div key={stage} className="min-w-[280px] w-[280px] snap-start flex flex-col h-[600px]">
                                            <div className="flex items-center justify-between mb-3 px-1">
                                                <h3 className="text-sm font-bold text-theme-text-muted uppercase tracking-widest">{stage}</h3>
                                                <span className="text-xs font-medium text-zinc-600 bg-[#121212] px-2 py-0.5 rounded-full border border-[#2a2a2a]">{stageApps.length}</span>
                                            </div>
                                            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-3xl p-3 flex-1 overflow-y-auto space-y-3">
                                                {stageApps.map(app => (
                                                    <ApplicationCard 
                                                        key={app.id} 
                                                        app={app} 
                                                        onClick={() => navigate(`/app/career/application-command-center/${app.id}`)}
                                                    />
                                                ))}
                                                {stageApps.length === 0 && (
                                                    <div className="h-full flex items-center justify-center text-center p-4">
                                                        <span className="text-xs text-zinc-600 font-medium">Empty</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* List View */}
                        {viewMode === 'list' && (
                            <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-3xl overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-[#2a2a2a] bg-[#121212]">
                                                <th className="p-4 text-xs font-bold text-theme-text-disabled uppercase tracking-wider">Company / Role</th>
                                                <th className="p-4 text-xs font-bold text-theme-text-disabled uppercase tracking-wider">Stage</th>
                                                <th className="p-4 text-xs font-bold text-theme-text-disabled uppercase tracking-wider">Next Action</th>
                                                <th className="p-4 text-xs font-bold text-theme-text-disabled uppercase tracking-wider">Match</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredApps.map(app => (
                                                <tr 
                                                    key={app.id} 
                                                    onClick={() => navigate(`/app/career/application-command-center/${app.id}`)}
                                                    className="border-b border-[#1a1a1a] hover:bg-[#121212] cursor-pointer transition-colors"
                                                >
                                                    <td className="p-4">
                                                        <div className="font-bold text-theme-text-primary mb-1">{app.company}</div>
                                                        <div className="text-xs text-theme-text-muted">{app.role}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className="text-xs font-medium bg-[#1a1a1a] px-2 py-1 rounded border border-[#2a2a2a] text-theme-text-secondary">
                                                            {app.stage}
                                                        </span>
                                                    </td>
                                                    <td className="p-4">
                                                        {app.nextAction ? (
                                                            <div className="flex items-center gap-2">
                                                                <AlertTriangle size={12} className="text-orange-500"/>
                                                                <span className="text-xs font-medium text-orange-400">{app.nextAction}</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-zinc-600">-</span>
                                                        )}
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`text-xs font-bold ${app.jobMatch >= 90 ? 'text-green-500' : 'text-blue-400'}`}>
                                                            {app.jobMatch}%
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 5. Strategy & Funnel Review */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#1a1a1a]">
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                        <h2 className="text-xl font-bold text-theme-text-primary mb-6">Application Strategy</h2>
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-2xl">
                                <span className="text-2xl font-black text-theme-text-primary">{commandCenterStats.qualityAnalysis.targeted}</span>
                                <span className="text-xs text-theme-text-disabled font-bold uppercase tracking-widest block mt-1">Targeted</span>
                            </div>
                            <div className="bg-[#121212] border border-[#2a2a2a] p-4 rounded-2xl">
                                <span className="text-2xl font-black text-theme-text-primary">{commandCenterStats.qualityAnalysis.resumeCustomized}</span>
                                <span className="text-xs text-theme-text-disabled font-bold uppercase tracking-widest block mt-1">Resume Customized</span>
                            </div>
                        </div>
                        <p className="text-sm text-theme-text-secondary bg-[#121212] p-4 rounded-xl border border-[#1a1a1a]">
                            <strong className="block text-theme-text-disabled mb-1">Recommendation:</strong>
                            {commandCenterStats.strategy.recommendation}
                        </p>
                    </div>
                    
                    <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 md:p-8">
                        <h2 className="text-xl font-bold text-theme-text-primary mb-6">Search Funnel Drop-off</h2>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-theme-text-muted">Saved → Applied</span>
                                    <span className="font-bold text-theme-text-primary">{commandCenterStats.funnelDrops.savedToApplied}%</span>
                                </div>
                                <div className="w-full bg-[#1a1a1a] h-2 rounded-full overflow-hidden">
                                    <div className="bg-zinc-500 h-full rounded-full" style={{ width: `${commandCenterStats.funnelDrops.savedToApplied}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-theme-text-muted">Applied → Assessment</span>
                                    <span className="font-bold text-theme-text-primary">{commandCenterStats.funnelDrops.appliedToAssessment}%</span>
                                </div>
                                <div className="w-full bg-[#1a1a1a] h-2 rounded-full overflow-hidden">
                                    <div className="bg-orange-500 h-full rounded-full" style={{ width: `${commandCenterStats.funnelDrops.appliedToAssessment}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-theme-text-muted">Assessment → Interview</span>
                                    <span className="font-bold text-theme-text-primary">{commandCenterStats.funnelDrops.assessmentToInterview}%</span>
                                </div>
                                <div className="w-full bg-[#1a1a1a] h-2 rounded-full overflow-hidden">
                                    <div className="bg-green-500 h-full rounded-full" style={{ width: `${commandCenterStats.funnelDrops.assessmentToInterview}%` }}></div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 pt-4 border-t border-[#1a1a1a]">
                            <p className="text-xs text-theme-text-disabled">
                                <span className="font-bold text-orange-400 uppercase tracking-wider block mb-1">Largest Drop</span>
                                {commandCenterStats.funnelDrops.largest}. Review readiness before applying.
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AppCommandCenterDashboard;
