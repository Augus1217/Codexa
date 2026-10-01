import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { motion as Motion } from 'framer-motion';
import { 
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
    Cell, PieChart, Pie, Legend
} from 'recharts';
import { BarChart3, Users, Clock, AlertTriangle, ShieldCheck, PieChart as PieIcon } from 'lucide-react';

const TeamCapacityHeatmap = ({ teamId }) => {
    const [heatmapData, setHeatmapData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'chart'

    useEffect(() => {
        const fetchCapacity = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/teams/${teamId}/capacity-heatmap`, { withCredentials: true });
                setHeatmapData(res.data.heatmapData || []);
            } catch (err) {
                console.error("Failed to fetch capacity heatmap", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCapacity();
    }, [teamId]);

    if (loading) return <div className="animate-pulse bg-theme-bg-primary rounded-xl h-44 border border-theme-border-primary/10"></div>;

    // Prepare chart data
    const chartData = heatmapData.map(item => {
        const devName = item.developer ? `${item.developer.firstName || ''} ${item.developer.lastName?.charAt(0) || ''}.` : 'Dev';
        const committed = Number((item.capacity?.committedHours || 0).toFixed(1));
        const ceiling = item.capacity?.capacityCeiling || 40;
        const available = Math.max(0, Number((ceiling - committed).toFixed(1)));
        const verified = Number((item.capacity?.verifiedHoursTotal || 0).toFixed(1));
        const isOverloaded = committed > ceiling;

        return {
            name: devName,
            fullName: `${item.developer?.firstName || ''} ${item.developer?.lastName || ''}`,
            committed,
            available,
            ceiling,
            verified,
            isOverloaded,
            activeIssues: item.capacity?.activeIssueCount || 0
        };
    });

    // Summary calculations
    const totalCommitted = chartData.reduce((acc, curr) => acc + curr.committed, 0);
    const totalCeiling = chartData.reduce((acc, curr) => acc + curr.ceiling, 0);
    const overloadedCount = chartData.filter(d => d.isOverloaded).length;
    const teamUtilization = totalCeiling > 0 ? Math.round((totalCommitted / totalCeiling) * 100) : 0;

    // Distribution categories for pie chart
    const distributionData = [
        { name: 'Optimal (<75%)', value: chartData.filter(d => (d.committed / d.ceiling) < 0.75 && d.committed > 0).length, color: '#10B981' },
        { name: 'High Load (75-100%)', value: chartData.filter(d => (d.committed / d.ceiling) >= 0.75 && d.committed <= d.ceiling).length, color: '#818CF8' },
        { name: 'Overloaded (>100%)', value: chartData.filter(d => d.isOverloaded).length, color: '#F59E0B' },
        { name: 'Idle (0 hrs)', value: chartData.filter(d => d.committed === 0).length, color: '#52525B' }
    ].filter(d => d.value > 0);

    return (
        <div className="bg-theme-bg-primary rounded-2xl border border-white/[0.08] overflow-hidden shadow-2xl">
            {/* Header with Switcher */}
            <div className="px-6 py-4 border-b border-theme-border-primary/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-zinc-950 via-zinc-900/60 to-zinc-950">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-bold text-theme-text-primary uppercase tracking-wider">Team Capacity & Accountability Ledger</h2>
                            <span className="text-[10px] bg-theme-bg-overlay text-theme-text-secondary font-semibold px-2 py-0.5 rounded-full border border-theme-border-primary/10">
                                {teamUtilization}% Team Utilized
                            </span>
                        </div>
                        <p className="text-[11px] text-theme-text-muted mt-0.5">Live committed developer bandwidth vs 40h ceiling</p>
                    </div>
                </div>

                {/* View switcher and stats */}
                <div className="flex items-center gap-3">
                    {overloadedCount > 0 && (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{overloadedCount} Overloaded</span>
                        </div>
                    )}
                    <div className="flex items-center bg-theme-bg-primary/60 border border-theme-border-primary/10 rounded-xl p-1 gap-1">
                        <button
                            type="button"
                            onClick={() => setViewMode('cards')}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === 'cards' 
                                    ? 'bg-theme-text-primary text-theme-bg-primary shadow-sm font-bold' 
                                    : 'text-theme-text-muted hover:text-theme-text-primary'
                            }`}
                        >
                            <Users className="w-3.5 h-3.5" />
                            <span>Cards</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('chart')}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                                viewMode === 'chart' 
                                    ? 'bg-theme-text-primary text-theme-bg-primary shadow-sm font-bold' 
                                    : 'text-theme-text-muted hover:text-theme-text-primary'
                            }`}
                        >
                            <BarChart3 className="w-3.5 h-3.5" />
                            <span>Capacity Chart</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Visual Chart View */}
            {viewMode === 'chart' && (
                <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
                    {/* Bar Chart */}
                    <div className="lg:col-span-2 bg-theme-bg-primary/40 border border-theme-border-primary/10 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold text-theme-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-indigo-400" /> Committed Hours per Member
                            </span>
                            <span className="text-[11px] text-theme-text-disabled">Benchmark: 40 hrs ceiling</span>
                        </div>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                                    <XAxis 
                                        dataKey="name" 
                                        stroke="#52525b" 
                                        fontSize={11} 
                                        tickLine={false} 
                                        interval={0}
                                        angle={-20}
                                        textAnchor="end"
                                    />
                                    <YAxis 
                                        stroke="#52525b" 
                                        fontSize={11} 
                                        tickLine={false} 
                                        axisLine={false}
                                        unit="h"
                                    />
                                    <Tooltip 
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-[#121214] border border-theme-border-primary/10 p-3 rounded-xl shadow-xl text-xs font-sans">
                                                        <div className="font-bold text-theme-text-primary mb-1.5">{data.fullName}</div>
                                                        <div className="space-y-1 text-[11px]">
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-theme-text-muted">Committed Load:</span>
                                                                <span className={`font-bold ${data.isOverloaded ? 'text-amber-400' : 'text-theme-text-primary'}`}>
                                                                    {data.committed}h / {data.ceiling}h
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-theme-text-muted">Active Tasks:</span>
                                                                <span className="font-semibold text-theme-text-secondary">{data.activeIssues}</span>
                                                            </div>
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-theme-text-muted">Verified Output:</span>
                                                                <span className="font-semibold text-emerald-400">{data.verified}h</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Bar dataKey="committed" radius={[6, 6, 0, 0]}>
                                        {chartData.map((entry, index) => (
                                            <Cell 
                                                key={`cell-${index}`} 
                                                fill={entry.isOverloaded ? '#F59E0B' : entry.committed === 0 ? '#3f3f46' : '#6366F1'} 
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Donut Chart: Workload Distribution */}
                    <div className="bg-theme-bg-primary/40 border border-theme-border-primary/10 rounded-xl p-4 flex flex-col">
                        <span className="text-xs font-bold text-theme-text-secondary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                            <PieIcon className="w-3.5 h-3.5 text-indigo-400" /> Workload Health
                        </span>
                        <div className="h-44 w-full relative flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={distributionData}
                                        innerRadius={45}
                                        outerRadius={65}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {distributionData.map((entry, index) => (
                                            <Cell key={`slice-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-lg font-black text-theme-text-primary">{chartData.length}</span>
                                <span className="text-[10px] text-theme-text-disabled font-medium">Members</span>
                            </div>
                        </div>
                        {/* Legend */}
                        <div className="mt-auto space-y-1.5 pt-3 border-t border-theme-border-primary/10 text-[11px]">
                            {distributionData.map((d, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-theme-text-muted">
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                                        <span>{d.name}</span>
                                    </div>
                                    <span className="font-bold text-theme-text-primary">{d.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            
            {/* Scrollable Cards View */}
            {viewMode === 'cards' && (
                <div className="p-5 overflow-x-auto custom-scrollbar flex gap-4">
                    {heatmapData.length === 0 ? (
                        <div className="text-sm text-theme-text-disabled py-6">No active team members.</div>
                    ) : (
                        heatmapData.map((item, idx) => {
                            const { developer, capacity } = item;
                            if (!developer) return null;
                            
                            const capRatio = capacity.committedHours / (capacity.capacityCeiling || 40);
                            const isOverloaded = capRatio > 1;
                            const isIdle = capRatio === 0;

                            return (
                                <Motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.2, delay: idx * 0.04 }}
                                    key={developer._id}
                                    className={`min-w-[210px] shrink-0 rounded-xl border p-4 flex flex-col transition-all ${
                                        isOverloaded 
                                            ? 'bg-amber-500/[0.04] border-amber-500/30 shadow-lg shadow-amber-500/5' 
                                            : isIdle 
                                            ? 'bg-theme-bg-tertiary border-theme-border-primary/10 opacity-70 hover:opacity-100' 
                                            : 'bg-theme-bg-secondary border-white/[0.08] hover:border-theme-border-primary/10'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-9 h-9 rounded-full bg-theme-bg-overlay flex items-center justify-center overflow-hidden shrink-0 border border-theme-border-primary/10">
                                            {developer.photoUrl?.url && developer.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                <img src={developer.photoUrl.url} alt={developer.firstName} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-xs font-bold text-theme-text-primary">{developer.firstName?.charAt(0)}{developer.lastName?.charAt(0)}</span>
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-sm font-bold text-theme-text-secondary truncate">{developer.firstName} {developer.lastName}</div>
                                            <div className="text-[10px] text-theme-text-disabled flex items-center gap-1.5 mt-0.5">
                                                <span>{capacity.activeIssueCount} active</span>
                                                {isOverloaded && (
                                                    <span className="text-amber-400 font-bold px-1.5 py-0.2 bg-amber-500/10 rounded text-[9px]">
                                                        OVERLOADED
                                                    </span>
                                                )}
                                                {isIdle && (
                                                    <span className="text-theme-text-muted font-medium px-1.5 py-0.2 bg-theme-bg-overlay rounded text-[9px]">
                                                        IDLE
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="mt-auto">
                                        <div className="flex justify-between items-end mb-1.5">
                                            <span className="text-xs text-theme-text-muted">Load</span>
                                            <span className="text-sm font-bold text-theme-text-primary">
                                                {capacity.committedHours.toFixed(1)} <span className="text-theme-text-disabled text-[10px] font-normal">/ {capacity.capacityCeiling}h</span>
                                            </span>
                                        </div>
                                        <div className="w-full h-1.5 bg-theme-bg-elevated rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-300 ${
                                                    isOverloaded ? 'bg-amber-400' : isIdle ? 'bg-white/20' : 'bg-indigo-500'
                                                }`}
                                                style={{ width: `${Math.min(100, capRatio * 100)}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-theme-border-primary/10">
                                            <span className="text-[10px] text-theme-text-disabled flex items-center gap-1">
                                                <ShieldCheck className="w-3 h-3 text-emerald-400" /> Output
                                            </span>
                                            <span className="text-xs font-semibold text-emerald-400">{capacity.verifiedHoursTotal.toFixed(1)}h</span>
                                        </div>
                                    </div>
                                </Motion.div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

export default TeamCapacityHeatmap;
