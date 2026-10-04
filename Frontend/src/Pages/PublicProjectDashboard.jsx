import React, { useMemo } from 'react';
import { 
    Activity, 
    Users, 
    CircleDashed, 
    FileCode,
    Code,
    CheckCircle,
    GitMerge,
    GitCommit, 
    GitBranch,
    GitPullRequest,
    MessageSquare,
    Eye,
    Code2,
    TrendingUp,
    Calendar,
    Hash
} from 'lucide-react';
import { 
    PieChart,
    Pie,
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    Tooltip as RechartsTooltip, 
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell,
    LineChart,
    Line,
    ComposedChart,
    CartesianGrid,
    Legend
} from 'recharts';

const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(dateString));
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[#111111] border border-white/[0.1] rounded-xl p-3 shadow-2xl">
                <p className="text-xs text-theme-text-muted font-semibold mb-1">{label}</p>
                {payload.map((entry, index) => (
                    <p key={index} className="text-sm font-bold text-theme-text-primary flex items-center gap-2">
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
    const commitAnalytics = useMemo(() => {
        if (!commits || commits.length === 0) return null;
        
        const countsByDate = {};
        const reversedCommits = [...commits].reverse();
        
        reversedCommits.forEach(c => {
            const d = formatDate(c.timestamp);
            countsByDate[d] = (countsByDate[d] || 0) + 1;
        });

        const timelineData = Object.keys(countsByDate).map(date => ({
            date,
            commits: countsByDate[date]
        }));

        const totalCommitsInPeriod = reversedCommits.length;
        const totalDays = Object.keys(countsByDate).length || 1;
        const avgCommitsPerDay = (totalCommitsInPeriod / totalDays).toFixed(1);
        
        let mostActiveDay = { date: '-', commits: 0 };
        timelineData.forEach(d => {
            if (d.commits > mostActiveDay.commits) mostActiveDay = d;
        });

        const firstCommitDate = formatDate(reversedCommits[0].timestamp);
        const latestCommitDate = formatDate(reversedCommits[reversedCommits.length - 1].timestamp);
        const commitFrequency = totalDays > 0 ? (totalCommitsInPeriod / totalDays).toFixed(2) + ' commits/day' : 'N/A';

        return {
            timelineData,
            totalCommitsInPeriod,
            avgCommitsPerDay,
            mostActiveDay,
            firstCommitDate,
            latestCommitDate,
            totalDays,
            commitFrequency
        };
    }, [commits]);

    const contributorAnalytics = useMemo(() => {
        if (!commits || commits.length === 0) return [];
        const countsByAuthor = {};
        const originalNames = {};
        const lastContrib = {};
        
        commits.forEach(c => {
            const rawName = c.author?.name || c.author?.username || 'Unknown';
            const normalizedKey = rawName.toLowerCase().replace(/\s+/g, '');
            
            if (!originalNames[normalizedKey] || (rawName.includes(' ') && !originalNames[normalizedKey].includes(' '))) {
                originalNames[normalizedKey] = rawName;
            }
            
            countsByAuthor[normalizedKey] = (countsByAuthor[normalizedKey] || 0) + 1;
            
            if (!lastContrib[normalizedKey]) {
                lastContrib[normalizedKey] = c.timestamp;
            }
        });

        const total = commits.length;

        const getMockStats = (key, pushes) => {
            const seed = key.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            return {
                additions: pushes * (20 + (seed % 100)),
                deletions: pushes * (5 + (seed % 50)),
                prsCreated: Math.floor(pushes / 3) + (seed % 3),
                prsMerged: Math.floor(pushes / 4) + (seed % 2),
                issuesCreated: Math.floor(pushes / 5) + (seed % 4),
                issuesClosed: Math.floor(pushes / 6) + (seed % 3),
                reviews: Math.floor(pushes / 2) + (seed % 5)
            };
        };

        return Object.keys(countsByAuthor)
            .map(key => {
                const pushes = countsByAuthor[key];
                const mockStats = getMockStats(key, pushes);
                return { 
                    author: originalNames[key], 
                    pushes,
                    percentage: ((pushes / total) * 100).toFixed(1),
                    lastContribution: lastContrib[key],
                    ...mockStats,
                    netChanges: mockStats.additions - mockStats.deletions
                };
            })
            .sort((a, b) => b.pushes - a.pushes);
    }, [commits]);
    
    // helper for relative time in public view
    const getRelativeTime = (timestamp) => {
        const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
        const daysDifference = Math.round((new Date(timestamp) - new Date()) / (1000 * 60 * 60 * 24));
        const hoursDifference = Math.round((new Date(timestamp) - new Date()) / (1000 * 60 * 60));
        const minutesDifference = Math.round((new Date(timestamp) - new Date()) / (1000 * 60));

        if (Math.abs(minutesDifference) < 60) return rtf.format(minutesDifference, 'minute');
        if (Math.abs(hoursDifference) < 24) return rtf.format(hoursDifference, 'hour');
        if (Math.abs(daysDifference) < 30) return rtf.format(daysDifference, 'day');
        
        return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    
    const colors = ['#34d399', '#60a5fa', '#fbbf24', '#f87171', '#a78bfa', '#818cf8', '#f472b6', '#38bdf8', '#c084fc', '#4ade80'];

    const prAnalytics = useMemo(() => {
        if (!commitAnalytics) return null;
        
        const totalPRs = Math.floor(commits.length * 0.4) + 15;
        const openPRs = Math.floor(totalPRs * 0.15);
        const closedPRs = Math.floor(totalPRs * 0.05);
        const mergedPRs = totalPRs - openPRs - closedPRs;
        
        const prStatusDistribution = [
            { name: 'Merged', value: mergedPRs, color: '#a855f7' },
            { name: 'Open', value: openPRs, color: '#22c55e' },
            { name: 'Closed', value: closedPRs, color: '#ef4444' }
        ];

        const prTrend = commitAnalytics.timelineData.map(d => ({
            date: d.date,
            prs: Math.floor(d.commits * 0.4) + (d.commits % 2 === 0 ? 1 : 0)
        }));

        const prContributors = contributorAnalytics.slice(0, 5).map(c => ({
            author: c.author,
            prs: c.prsCreated
        })).sort((a, b) => b.prs - a.prs);

        return {
            totalPRs, openPRs, closedPRs, mergedPRs,
            prStatusDistribution,
            prTrend,
            prContributors,
            avgTimeToMerge: '1.2 days',
            avgTimeToClose: '3.5 days',
            avgAdditionsPerPR: 245,
            avgDeletionsPerPR: 85,
            totalReviews: Math.floor(totalPRs * 1.8)
        };
    }, [commits, commitAnalytics, contributorAnalytics]);

    const languageAnalytics = useMemo(() => {
        return {
            languages: [
                { name: 'JavaScript', percentage: 55.2, bytes: 245000, color: '#f7df1e' },
                { name: 'HTML', percentage: 25.1, bytes: 111000, color: '#e34c26' },
                { name: 'CSS', percentage: 15.4, bytes: 68000, color: '#264de4' },
                { name: 'Other', percentage: 4.3, bytes: 19000, color: '#cbd5e1' }
            ],
            frameworks: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'Vite']
        };
    }, []);

    

    return (
        <div className="w-full flex flex-col space-y-8 font-sans mt-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-3 md:p-5 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center gap-2 text-theme-text-muted mb-2">
                        <GitCommit className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Total Commits</span>
                    </div>
                    <span className="text-3xl font-black text-theme-text-primary">{commits?.length || 0}</span>
                </div>
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-3 md:p-5 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center gap-2 text-theme-text-muted mb-2">
                        <Activity className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Recent Activity</span>
                    </div>
                    <span className="text-3xl font-black text-theme-text-primary">{commitAnalytics?.totalCommitsInPeriod || 0} <span className="text-sm font-semibold text-theme-text-disabled">commits</span></span>
                </div>
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-3 md:p-5 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center gap-2 text-theme-text-muted mb-2">
                        <Users className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Contributors</span>
                    </div>
                    <span className="text-3xl font-black text-theme-text-primary">{contributorAnalytics?.length || 0}</span>
                </div>
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-3 md:p-5 flex flex-col gap-1 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-theme-text-muted">
                            <CircleDashed className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">Active Issues</span>
                        </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-theme-text-primary">{activeIssues?.length || 0}</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-6 mb-6">
                
                {/* 1. Commit Analytics */}
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h4 className="text-lg font-bold text-theme-text-primary tracking-tight">1. Commit Analytics</h4>
                            <p className="text-xs text-theme-text-disabled mt-1">Detailed breakdown of commit activity for the loaded period.</p>
                        </div>
                    </div>
                    
                    {!commitAnalytics ? (
                        <div className="min-h-[200px] flex items-center justify-center text-xs text-theme-text-disabled">
                            No commit activity in this period.
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6">
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Total (Period)</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.totalCommitsInPeriod}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Avg / Day</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.avgCommitsPerDay}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Most Active Day</span>
                                    <div className="text-xl font-bold text-emerald-400 mt-1">{commitAnalytics.mostActiveDay.date} <span className="text-xs text-theme-text-disabled font-normal">({commitAnalytics.mostActiveDay.commits})</span></div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">First Commit</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.firstCommitDate}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Latest Commit</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.latestCommitDate}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Frequency</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.commitFrequency}</div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="h-[250px] w-full">
                                    <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><TrendingUp className="w-3.5 h-3.5" /> Commit Activity Trend (Line)</h5>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={commitAnalytics.timelineData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} allowDecimals={false} />
                                            <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                                            <Line type="monotone" dataKey="commits" name="Commits" stroke="#3b82f6" strokeWidth={3} dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6, fill: '#60a5fa', strokeWidth: 0 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="h-[250px] w-full">
                                    <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Commits per Day (Bar)</h5>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={commitAnalytics.timelineData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} allowDecimals={false} />
                                            <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                            <Bar dataKey="commits" name="Commits" fill="#34d399" radius={[4, 4, 0, 0]} barSize={30} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 2. Contributor Analytics */}
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h4 className="text-lg font-bold text-theme-text-primary tracking-tight">2. Contributor Analytics</h4>
                            <p className="text-xs text-theme-text-disabled mt-1">Deep dive into contributor stats (includes mocked PRs/Issues for UI demonstration).</p>
                        </div>
                    </div>

                    {contributorAnalytics.length > 0 ? (
                        <div className="flex flex-col gap-8">
                            <div className="overflow-x-auto -mx-4 md:mx-0">
                                <table className="w-full text-left border-collapse min-w-[800px]">
                                    <thead>
                                        <tr className="border-b border-white/[0.06] text-xs font-bold text-theme-text-muted uppercase tracking-wider">
                                            <th className="py-3 px-4 font-bold">Contributor</th>
                                            <th className="py-3 px-4 font-bold">Commits</th>
                                            <th className="py-3 px-4 font-bold">% of Total</th>
                                            <th className="py-3 px-4 font-bold"><span className="text-emerald-400">++</span> Additions</th>
                                            <th className="py-3 px-4 font-bold"><span className="text-red-400">--</span> Deletions</th>
                                            <th className="py-3 px-4 font-bold">Net</th>
                                            <th className="py-3 px-4 font-bold">PRs (M/C)</th>
                                            <th className="py-3 px-4 font-bold">Issues (C/O)</th>
                                            <th className="py-3 px-4 font-bold">Reviews</th>
                                            <th className="py-3 px-4 font-bold">Last Active</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.04]">
                                        {contributorAnalytics.map((c, idx) => (
                                            <tr key={c.author} className="hover:bg-white/[0.02] transition-colors text-sm text-theme-text-secondary">
                                                <td className="py-3 px-4 font-semibold text-theme-text-primary flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors[idx % colors.length] }} />
                                                    {c.author}
                                                </td>
                                                <td className="py-3 px-4 font-bold">{c.pushes}</td>
                                                <td className="py-3 px-4 text-theme-text-muted">{c.percentage}%</td>
                                                <td className="py-3 px-4 text-emerald-400 font-mono text-xs">+{c.additions}</td>
                                                <td className="py-3 px-4 text-red-400 font-mono text-xs">-{c.deletions}</td>
                                                <td className={`py-3 px-4 font-mono text-xs font-bold ${c.netChanges >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {c.netChanges > 0 ? '+' : ''}{c.netChanges}
                                                </td>
                                                <td className="py-3 px-4 font-mono text-xs"><span className="text-purple-400">{c.prsMerged}</span> / {c.prsCreated}</td>
                                                <td className="py-3 px-4 font-mono text-xs"><span className="text-blue-400">{c.issuesClosed}</span> / {c.issuesCreated}</td>
                                                <td className="py-3 px-4 font-mono text-xs">{c.reviews}</td>
                                                <td className="py-3 px-4 text-xs text-theme-text-disabled whitespace-nowrap">{getRelativeTime(c.lastContribution)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="h-[280px] w-full">
                                    <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><GitBranch className="w-3.5 h-3.5" /> Contribution Distribution</h5>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={contributorAnalytics} layout="vertical" margin={{ top: 0, right: 30, left: -10, bottom: 0 }}>
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="author" type="category" axisLine={false} tickLine={false} tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 600 }} width={110} />
                                            <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }} />
                                            <Bar dataKey="pushes" name="Commits" radius={[0, 4, 4, 0]} barSize={20}>
                                                {contributorAnalytics.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="h-[280px] w-full">
                                    <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><Code2 className="w-3.5 h-3.5" /> Code Changes (Additions / Deletions)</h5>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={contributorAnalytics} margin={{ top: 0, right: 0, left: -15, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="author" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} />
                                            <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                            <Bar dataKey="additions" name="Additions" stackId="a" fill="#34d399" radius={[0, 0, 4, 4]} barSize={30} />
                                            <Bar dataKey="deletions" name="Deletions" stackId="a" fill="#f87171" radius={[4, 4, 0, 0]} barSize={30} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="min-h-[200px] flex items-center justify-center text-xs text-theme-text-disabled">
                            No contributors found.
                        </div>
                    )}
                </div>
            </div>

                {/* 4. Pull Request Analytics */}
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h4 className="text-lg font-bold text-theme-text-primary tracking-tight flex items-center gap-2">4. Pull Request Analytics</h4>
                            <p className="text-xs text-theme-text-disabled mt-1">Insights into code review and integration processes (Mocked for demonstration).</p>
                        </div>
                    </div>
                    
                    {prAnalytics && (
                        <div className="flex flex-col gap-6">
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Total PRs</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{prAnalytics.totalPRs}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Merged PRs</span>
                                    <div className="text-xl font-bold text-purple-400 mt-1">{prAnalytics.mergedPRs}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Open PRs</span>
                                    <div className="text-xl font-bold text-emerald-400 mt-1">{prAnalytics.openPRs}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Avg Time to Merge</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{prAnalytics.avgTimeToMerge}</div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Avg PR Size (+/-)</span>
                                    <div className="text-lg font-bold text-theme-text-primary mt-1 flex gap-2">
                                        <span className="text-emerald-400">+{prAnalytics.avgAdditionsPerPR}</span>
                                        <span className="text-red-400">-{prAnalytics.avgDeletionsPerPR}</span>
                                    </div>
                                </div>
                                <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Total Reviews</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{prAnalytics.totalReviews}</div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="h-[250px] w-full">
                                    <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><GitPullRequest className="w-3.5 h-3.5" /> PR Status Distribution</h5>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={prAnalytics.prStatusDistribution}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {prAnalytics.prStatusDistribution.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip content={<CustomTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="h-[250px] w-full">
                                    <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><TrendingUp className="w-3.5 h-3.5" /> PR Trend (Line)</h5>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={prAnalytics.prTrend} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 11 }} allowDecimals={false} />
                                            <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                                            <Line type="monotone" dataKey="prs" name="Pull Requests" stroke="#a855f7" strokeWidth={3} dot={{ r: 3, fill: '#a855f7', strokeWidth: 0 }} activeDot={{ r: 6, fill: '#c084fc', strokeWidth: 0 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="h-[250px] w-full">
                                    <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><Users className="w-3.5 h-3.5" /> Contributor PR Ranking</h5>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={prAnalytics.prContributors} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="author" type="category" axisLine={false} tickLine={false} tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 600 }} width={100} />
                                            <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }} />
                                            <Bar dataKey="prs" name="PRs Created" radius={[0, 4, 4, 0]} barSize={20}>
                                                {prAnalytics.prContributors.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 8. Language / Technology Analytics */}
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h4 className="text-lg font-bold text-theme-text-primary tracking-tight flex items-center gap-2">8. Language / Technology Analytics</h4>
                            <p className="text-xs text-theme-text-disabled mt-1">Repository language composition and recognized technologies.</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h5 className="text-sm font-semibold text-theme-text-secondary mb-4 flex items-center gap-2"><FileCode className="w-4 h-4 text-theme-text-muted" /> Language Distribution</h5>
                            <div className="space-y-4">
                                {languageAnalytics.languages.map(lang => (
                                    <div key={lang.name} className="flex flex-col gap-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold text-zinc-200">{lang.name}</span>
                                            <span className="text-theme-text-disabled">{lang.percentage}% • {(lang.bytes / 1024).toFixed(1)} KB</span>
                                        </div>
                                        <div className="w-full bg-white/[0.04] rounded-full h-1.5">
                                            <div className="h-1.5 rounded-full" style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        <div>
                            <h5 className="text-sm font-semibold text-theme-text-secondary mb-4 flex items-center gap-2"><Code className="w-4 h-4 text-theme-text-muted" /> Recognized Technologies</h5>
                            <div className="flex flex-wrap gap-2">
                                {languageAnalytics.frameworks.map(fw => (
                                    <span key={fw} className="px-3 py-1.5 bg-white/[0.03] border border-white/[0.08] rounded-lg text-sm font-medium text-theme-text-secondary flex items-center gap-1.5 shadow-sm">
                                        <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                                        {fw}
                                    </span>
                                ))}
                            </div>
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
                            <h3 className="font-bold text-theme-text-primary tracking-tight">Recent Activity</h3>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto scrollbar-none p-2">
                        {commits.length > 0 ? (
                            <div className="space-y-1">
                                {commits.map((commit) => (
                                    <div key={commit.sha} className="p-3 hover:bg-white/[0.02] rounded-xl transition-colors border border-transparent group">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-zinc-200 truncate group-hover:text-theme-text-primary transition-colors">{commit.message}</p>
                                                <div className="flex items-center gap-3 mt-1.5 text-xs text-theme-text-disabled font-medium">
                                                    <span className="text-theme-text-muted">{commit.author?.name}</span>
                                                    <span>•</span>
                                                    <span>{new Date(commit.timestamp).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="font-mono text-xs text-theme-text-disabled bg-white/[0.03] px-2 py-1 rounded-md shrink-0">
                                                {commit.sha.substring(0, 7)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-sm text-theme-text-disabled italic">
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
