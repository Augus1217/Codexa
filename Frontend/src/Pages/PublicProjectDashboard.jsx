import React, { useMemo } from 'react';
import { Activity, Users, CircleDashed, GitCommit } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(dateString));
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[#111111] border border-white/[0.1] rounded-xl p-3 shadow-2xl">
                <p className="text-xs text-zinc-400 font-semibold mb-1">{label}</p>
                {payload.map((entry, index) => (
                    <p key={index} className="text-sm font-bold text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        {entry.name}: {entry.value}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const PublicProjectDashboard = ({ commits = [], activeIssues = [] }) => {
    const timelineData = useMemo(() => {
        if (!commits || commits.length === 0) return [];
        const countsByDate = {};
        
        [...commits].reverse().forEach(c => {
            const d = formatDate(c.timestamp);
            countsByDate[d] = (countsByDate[d] || 0) + 1;
        });

        return Object.keys(countsByDate).map(date => ({
            date,
            commits: countsByDate[date]
        }));
    }, [commits]);

    const contributorData = useMemo(() => {
        if (!commits || commits.length === 0) return [];
        const countsByAuthor = {};
        const originalNames = {};
        
        commits.forEach(c => {
            const rawName = c.author?.name || c.author?.username || 'Unknown';
            const normalizedKey = rawName.toLowerCase().replace(/\s+/g, '');
            
            if (!originalNames[normalizedKey] || (rawName.includes(' ') && !originalNames[normalizedKey].includes(' '))) {
                originalNames[normalizedKey] = rawName;
            }

            countsByAuthor[normalizedKey] = (countsByAuthor[normalizedKey] || 0) + 1;
        });

        return Object.keys(countsByAuthor)
            .map(key => ({ author: originalNames[key], pushes: countsByAuthor[key] }))
            .sort((a, b) => b.pushes - a.pushes)
            .slice(0, 5);
    }, [commits]);

    const colors = ['#34d399', '#60a5fa', '#fbbf24', '#f87171', '#a78bfa'];

    return (
        <div className="w-full flex flex-col space-y-8 font-sans mt-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-3 md:p-5 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center gap-2 text-zinc-400 mb-2">
                        <Activity className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Recent Activity</span>
                    </div>
                    <span className="text-3xl font-black text-white">{timelineData.reduce((acc, curr) => acc + curr.commits, 0)} <span className="text-sm font-semibold text-zinc-500">commits</span></span>
                </div>
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-3 md:p-5 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center gap-2 text-zinc-400 mb-2">
                        <Users className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Contributors</span>
                    </div>
                    <span className="text-3xl font-black text-white">{contributorData.length}</span>
                </div>
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-3 md:p-5 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-zinc-400">
                            <CircleDashed className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">Active Issues</span>
                        </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white">{activeIssues?.length || 0}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col min-h-[340px]">
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-white tracking-tight">Commit Creation Activity</h4>
                        <p className="text-xs text-zinc-500">Commits grouped by date for this period.</p>
                    </div>
                    <div className="flex-1 min-h-[220px] relative">
                        {timelineData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={timelineData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} />
                                    <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }} />
                                    <Area type="monotone" dataKey="commits" name="Commits" stroke="#34d399" strokeWidth={2} fillOpacity={1} fill="url(#colorCommits)" activeDot={{ r: 6, fill: '#34d399', stroke: '#000', strokeWidth: 2 }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-500 italic">
                                No commit data available
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col min-h-[340px]">
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-white tracking-tight">Top Contributors</h4>
                        <p className="text-xs text-zinc-500">Commit distribution among top authors.</p>
                    </div>
                    <div className="flex-1 min-h-[220px] relative">
                        {contributorData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={contributorData} layout="vertical" margin={{ top: 0, right: 0, left: 10, bottom: 0 }} barSize={24}>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="author" type="category" axisLine={false} tickLine={false} tick={{ fill: '#e4e4e7', fontSize: 12, fontWeight: 600 }} width={120} />
                                    <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                                    <Bar dataKey="pushes" name="Commits" radius={[0, 4, 4, 0]}>
                                        {contributorData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-500 italic">
                                No contributor data
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 pb-12">
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl overflow-hidden shadow-sm flex flex-col h-[500px]">
                    <div className="p-4 md:p-5 border-b border-white/[0.06] bg-white/[0.02] flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                                <GitCommit className="w-4 h-4" />
                            </div>
                            <h3 className="font-bold text-white tracking-tight">Recent Activity</h3>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2">
                        {commits.length > 0 ? (
                            <div className="space-y-1">
                                {commits.map((commit) => (
                                    <div key={commit.sha} className="p-3 hover:bg-white/[0.02] rounded-xl transition-colors border border-transparent group">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-zinc-200 truncate group-hover:text-white transition-colors">{commit.message}</p>
                                                <div className="flex items-center gap-3 mt-1.5 text-xs text-zinc-500 font-medium">
                                                    <span className="text-zinc-400">{commit.author?.name}</span>
                                                    <span>•</span>
                                                    <span>{new Date(commit.timestamp).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="font-mono text-xs text-zinc-500 bg-white/[0.03] px-2 py-1 rounded-md shrink-0">
                                                {commit.sha.substring(0, 7)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-sm text-zinc-500 italic">
                                No recent activity.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublicProjectDashboard;
