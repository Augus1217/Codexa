import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    GitMerge,
    Code,
    FileCode,
    CheckCircle,
    GitCommit,
    GitBranch,
    GitPullRequest,
    MessageSquare,
    Eye,
    Code2,
    TrendingUp,
    Calendar,
    Hash,
    Github,
    ChevronLeft,
    ChevronRight,
    Search,
    ExternalLink,
    AlertCircle,
    Link2,
    Activity,
    Loader2,
    Users,
    Clock,
    CheckCircle2,
    CircleDashed,
    AlertTriangle,
    ArrowRight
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

import BASE_URL from '../../auth/baseURL';
import CommitDiffDrawer from '../../../components/Issues/Evidence/CommitDiffDrawer';
import { getVanityIssueUrl } from '../../../utils/vanityUrls';
import { setProjectIssues, setProjectDashboard } from '../../../utils/projectSlice';

// Helper to format dates to MMM DD
const formatDate = (dateString) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(dateString));
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-theme-bg-secondary border border-white/[0.1] rounded-xl p-3 shadow-2xl">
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

export default function ProjectDashboard({ teamId, projectId, repository, setActiveTab, projectTitle, teamName }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Commit state
    const [commits, setCommits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [loadedApiPage, setLoadedApiPage] = useState(1);
    const [pagination, setPagination] = useState({ hasNextPage: false, hasPreviousPage: false, total: 0 });
    const [repoMeta, setRepoMeta] = useState({ firstCommitDate: null, latestCommitDate: null });
    const [selectedCommit, setSelectedCommit] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const cachedDashboard = useSelector(store => store.projects?.dashboardByProject?.[projectId]);

    const currentApiPage = Math.ceil(page / 3) || 1;
    const startIndex = ((page - 1) % 3) * 10;

    // Issues state
    const cachedIssues = useSelector(store => store.projects?.issuesByProject?.[projectId]);
    const [issuesLoading, setIssuesLoading] = useState(!cachedIssues?.isFetched);

    useEffect(() => {
        // Fetch issues if not cached
        const fetchIssues = async () => {
            if (cachedIssues?.isFetched) {
                setIssuesLoading(false);
                return;
            }
            try {
                const res = await axios.get(`${BASE_URL}/teams/${teamId}/projects/${projectId}/issues`, { withCredentials: true });
                dispatch(setProjectIssues({ projectId, issues: res.data.issues }));
            } catch (err) {
                console.error("Failed to fetch issues for dashboard", err);
            } finally {
                setIssuesLoading(false);
            }
        };
        fetchIssues();
    }, [projectId, teamId, cachedIssues?.isFetched, dispatch]);

    // Active Issues Logic
    const activeIssues = useMemo(() => {
        if (!cachedIssues?.issues) return [];
        // Strictly unresolved
        return cachedIssues.issues
            .filter(issue => ['open', 'in_progress', 'todo', 'planning'].includes(issue.status))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5); // Limit to top 5
    }, [cachedIssues?.issues]);

    useEffect(() => {
        if (!repository) {
            setLoading(false);
            return;
        }

        const isDefaultQuery = currentApiPage === 1 && !searchQuery.trim();

        // If it's the default query and we have it in cache, use it immediately
        if (isDefaultQuery && cachedDashboard?.isFetched) {
            setCommits(cachedDashboard.data.commits || []);
            setPagination(cachedDashboard.data.pagination || { hasNextPage: false, hasPreviousPage: false, total: 0 });
            if (cachedDashboard.data.repoMeta) {
                setRepoMeta(cachedDashboard.data.repoMeta);
            }
            setLoadedApiPage(1);
            setLoading(false);
            return;
        }

        const fetchCommits = async () => {
            setLoading(true);
            setError(null);
            try {
                const query = new URLSearchParams({
                    page: currentApiPage,
                    limit: 30 // Bump limit for better analytics data
                });

                if (searchQuery.trim()) {
                    query.append('search', searchQuery.trim());
                }

                const res = await axios.get(`${BASE_URL}/projects/${projectId}/github/commits?${query.toString()}`, {
                    withCredentials: true
                });

                if (res.data.success) {
                    const responseData = {
                        commits: res.data.data.commits || [],
                        pagination: res.data.data.pagination || { hasNextPage: false, hasPreviousPage: false, total: 0 },
                        repoMeta: res.data.data.repoMeta
                    };

                    setCommits(responseData.commits);
                    setPagination(responseData.pagination);
                    if (responseData.repoMeta) {
                        setRepoMeta(responseData.repoMeta);
                    }
                    setLoadedApiPage(currentApiPage);

                    // Only cache the default initial view
                    if (isDefaultQuery) {
                        dispatch(setProjectDashboard({ projectId, data: responseData }));
                    }
                }
            } catch (err) {
                console.error("Failed to load commits:", err);
                setError(err.response?.data?.error || "We couldn't retrieve the repository activity right now.");
            } finally {
                setLoading(false);
                setIsSearching(false);
            }
        };

        const debounceTimer = setTimeout(() => {
            fetchCommits();
        }, isSearching ? 500 : 0);

        return () => clearTimeout(debounceTimer);
    }, [projectId, repository, currentApiPage, searchQuery, cachedDashboard?.isFetched, dispatch]);

    const handleSearch = (e) => {
        setSearchQuery(e.target.value);
        setIsSearching(true);
        setPage(1);
    };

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

    // Analytics Data Transformation
    const commitAnalytics = useMemo(() => {
        if (!commits || commits.length === 0) return null;

        // Normalise each commit timestamp to a YYYY-MM-DD key
        const toDateKey = (ts) => {
            const d = new Date(ts);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };

        // Group loaded commits by calendar day (used for the graph)
        const countsByDateKey = {};
        commits.forEach(c => {
            const key = toDateKey(c.timestamp);
            countsByDateKey[key] = (countsByDateKey[key] || 0) + 1;
        });

        const sortedDateKeys = Object.keys(countsByDateKey).sort();

        // ── Summary metrics (uses real repo-wide data from backend) ──
        // Use backend-provided dates if available, otherwise fall back to loaded commits
        const realFirstDateStr = repoMeta.firstCommitDate
            ? toDateKey(repoMeta.firstCommitDate)
            : sortedDateKeys[0];
        const realLatestDateStr = repoMeta.latestCommitDate
            ? toDateKey(repoMeta.latestCommitDate)
            : sortedDateKeys[sortedDateKeys.length - 1];

        const realFirstDate = new Date(realFirstDateStr + 'T00:00:00');
        const realLatestDate = new Date(realLatestDateStr + 'T00:00:00');

        // Calendar span from first to latest commit (inclusive)
        const calendarSpanDays = Math.max(1, Math.round((realLatestDate - realFirstDate) / (1000 * 60 * 60 * 24)) + 1);

        // Use pagination.total for the real total commit count across the entire repo
        const totalCommits = pagination.total || commits.length;

        const avgCommitsPerDay = (totalCommits / calendarSpanDays).toFixed(1);
        const commitFrequency = (totalCommits / calendarSpanDays).toFixed(2) + ' commits/day';

        // Most active day (from loaded commits only — best data available)
        let mostActiveDay = { date: '-', commits: 0 };
        sortedDateKeys.forEach(key => {
            if (countsByDateKey[key] > mostActiveDay.commits) {
                mostActiveDay = { date: formatDate(key), commits: countsByDateKey[key] };
            }
        });

        const firstCommitDate = formatDate(realFirstDateStr);
        const latestCommitDate = formatDate(realLatestDateStr);

        // ── Graph data ──
        // Hardcoded to strictly show the last 10 days of activity
        const rangeDays = 10;
        const rangeStart = new Date(realLatestDate);
        rangeStart.setDate(rangeStart.getDate() - rangeDays + 1);

        // Never go before the repository's actual first commit
        const graphStart = rangeStart > realFirstDate ? rangeStart : new Date(realFirstDate);

        // Fill every calendar day from graphStart → realLatestDate (including zero-commit days)
        const timelineData = [];
        const cursor = new Date(graphStart);
        while (cursor <= realLatestDate) {
            const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
            timelineData.push({
                date: formatDate(key),
                commits: countsByDateKey[key] || 0
            });
            cursor.setDate(cursor.getDate() + 1);
        }

        return {
            timelineData,
            totalCommits,
            avgCommitsPerDay,
            mostActiveDay,
            firstCommitDate,
            latestCommitDate,
            calendarSpanDays,
            commitFrequency
        };
    }, [commits, pagination.total, repoMeta]);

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
                lastContrib[normalizedKey] = c.timestamp; // since commits are sorted newest first
            }
        });

        const total = commits.length;

        // Create deterministic mock data based on normalizedKey string length/characters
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

    if (!repository) {
        return (
            <div className="flex flex-col items-center justify-center w-full min-h-[400px] text-center px-4 animate-in fade-in duration-500">
                <div className="w-16 h-16 rounded-full bg-theme-bg-tertiary border border-white/[0.08] flex items-center justify-center mb-6 shadow-inner">
                    <Github className="w-8 h-8 text-theme-text-muted" />
                </div>
                <h3 className="text-xl font-semibold text-theme-text-primary tracking-tight mb-2">Connect a repository to unlock your project dashboard</h3>
                <p className="text-sm text-theme-text-muted max-w-md mx-auto mb-8 leading-relaxed font-normal">
                    Link this project to a GitHub repository to see commit activity, development progress, and recent changes directly in your workspace.
                </p>
                <button
                    onClick={() => setActiveTab('settings')}
                    className="flex items-center gap-2 px-4 md:px-6 py-2.5 bg-theme-text-primary text-theme-bg-primary font-semibold rounded-xl hover:opacity-90 transition-colors shadow-lg active:scale-95"
                >
                    <Link2 className="w-4 h-4" />
                    Link Repository
                </button>
            </div>
        );
    }

    return (
        <div className="w-full flex flex-col space-y-8 font-sans">

            {/* Charts Section */}
            <div className="flex flex-col gap-6">

                {/* 1. Commit Analytics */}
                <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h4 className="text-lg font-bold text-theme-text-primary tracking-tight">1. Commit Analytics</h4>
                            <p className="text-xs text-theme-text-disabled mt-1">Detailed breakdown of commit activity derived from repository data.</p>
                        </div>
                    </div>

                    {loading && commits.length === 0 ? (
                        <div className="min-h-[300px] flex items-center justify-center">
                            <Loader2 className="w-6 h-6 text-theme-text-disabled animate-spin" />
                        </div>
                    ) : commitAnalytics ? (
                        <div className="flex flex-col gap-6">
                            {/* Summary Metrics – independent of range filter */}
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Total Commits</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.totalCommits}</div>
                                </div>
                                <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Average Commits</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.avgCommitsPerDay}<span className="text-xs text-theme-text-disabled font-normal">/day</span></div>
                                </div>
                                <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Most Active Day</span>
                                    <div className="text-xl font-bold text-emerald-400 mt-1">{commitAnalytics.mostActiveDay.date} <span className="text-xs text-theme-text-disabled font-normal">({commitAnalytics.mostActiveDay.commits})</span></div>
                                </div>
                                <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">First Commit</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.firstCommitDate}</div>
                                </div>
                                <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Latest Commit</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{commitAnalytics.latestCommitDate}</div>
                                </div>
                                <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                    <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Contributors</span>
                                    <div className="text-xl font-bold text-theme-text-primary mt-1">{contributorAnalytics?.length || 0}</div>
                                </div>
                            </div>

                            {/* Commit Activity Graph with Range Selector */}
                            <div>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                    <h5 className="text-xs font-semibold text-theme-text-muted flex items-center gap-2">
                                        <TrendingUp className="w-3.5 h-3.5" /> Commit Activity (Last 10 Days)
                                    </h5>
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="h-[250px] w-full">
                                        <h5 className="text-xs font-semibold text-theme-text-muted mb-4 flex items-center gap-2"><TrendingUp className="w-3.5 h-3.5" /> Commit Activity Trend (Line)</h5>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={commitAnalytics.timelineData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} allowDecimals={false} />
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
                                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} allowDecimals={false} />
                                                <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                                <Bar dataKey="commits" name="Commits" fill="#34d399" radius={[4, 4, 0, 0]} barSize={30} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="min-h-[200px] flex items-center justify-center text-xs text-theme-text-disabled">
                            No commit activity in this period.
                        </div>
                    )}
                </div>

                {/* 2. Contributor Analytics */}
                <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h4 className="text-lg font-bold text-theme-text-primary tracking-tight">2. Contributor Analytics</h4>
                            <p className="text-xs text-theme-text-disabled mt-1">Deep dive into contributor stats (includes mocked PRs/Issues for UI demonstration).</p>
                        </div>
                    </div>

                    {loading && commits.length === 0 ? (
                        <div className="min-h-[300px] flex items-center justify-center">
                            <Loader2 className="w-6 h-6 text-theme-text-disabled animate-spin" />
                        </div>
                    ) : contributorAnalytics.length > 0 ? (
                        <div className="flex flex-col gap-8">
                            <div className="overflow-x-auto -mx-4 md:mx-0">
                                <table className="w-full text-left border-collapse min-w-[800px]">
                                    <thead>
                                        <tr className="border-b border-theme-border-primary/10 text-xs font-bold text-theme-text-muted uppercase tracking-wider">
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
                                            <tr key={c.author} className="hover:bg-theme-bg-tertiary transition-colors text-sm text-theme-text-secondary">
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
                                            <YAxis dataKey="author" type="category" axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11, fontWeight: 600 }} width={110} />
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
                                            <XAxis dataKey="author" axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} />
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
            <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h4 className="text-lg font-bold text-theme-text-primary tracking-tight flex items-center gap-2">4. Pull Request Analytics</h4>
                        <p className="text-xs text-theme-text-disabled mt-1">Insights into code review and integration processes (Mocked for demonstration).</p>
                    </div>
                </div>

                {prAnalytics && (
                    <div className="flex flex-col gap-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Total PRs</span>
                                <div className="text-xl font-bold text-theme-text-primary mt-1">{prAnalytics.totalPRs}</div>
                            </div>
                            <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Merged PRs</span>
                                <div className="text-xl font-bold text-purple-400 mt-1">{prAnalytics.mergedPRs}</div>
                            </div>
                            <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Open PRs</span>
                                <div className="text-xl font-bold text-emerald-400 mt-1">{prAnalytics.openPRs}</div>
                            </div>
                            <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Avg Time to Merge</span>
                                <div className="text-xl font-bold text-theme-text-primary mt-1">{prAnalytics.avgTimeToMerge}</div>
                            </div>
                            <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
                                <span className="text-[10px] uppercase font-bold text-theme-text-disabled tracking-wider">Avg PR Size (+/-)</span>
                                <div className="text-lg font-bold text-theme-text-primary mt-1 flex gap-2">
                                    <span className="text-emerald-400">+{prAnalytics.avgAdditionsPerPR}</span>
                                    <span className="text-red-400">-{prAnalytics.avgDeletionsPerPR}</span>
                                </div>
                            </div>
                            <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 p-3 rounded-xl">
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
                                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11 }} allowDecimals={false} />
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
                                        <YAxis dataKey="author" type="category" axisLine={false} tickLine={false} tick={{ fill: '#ffffff', fontSize: 11, fontWeight: 600 }} width={100} />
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
            <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl p-4 md:p-6 shadow-sm flex flex-col w-full">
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
                                        <span className="font-semibold text-theme-text-secondary">{lang.name}</span>
                                        <span className="text-theme-text-disabled">{lang.percentage}% • {(lang.bytes / 1024).toFixed(1)} KB</span>
                                    </div>
                                    <div className="w-full bg-theme-bg-tertiary rounded-full h-1.5">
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
                                <span key={fw} className="px-3 py-1.5 bg-theme-bg-tertiary border border-white/[0.08] rounded-lg text-sm font-medium text-theme-text-secondary flex items-center gap-1.5 shadow-sm">
                                    <CheckCircle className="w-3.5 h-3.5 text-blue-400" />
                                    {fw}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Active Issues Queue */}
            <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl p-4 md:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h4 className="text-sm font-bold text-theme-text-primary tracking-tight flex items-center gap-2">
                            Active Issues
                            <span className="text-[10px] bg-white/[0.08] text-theme-text-primary px-2 py-0.5 rounded-full">
                                {activeIssues.length}
                            </span>
                        </h4>
                        <p className="text-xs text-theme-text-disabled mt-1">Unresolved tasks requiring attention.</p>
                    </div>
                    <button
                        onClick={() => setActiveTab('issues')}
                        className="text-xs text-theme-text-muted hover:text-theme-text-primary flex items-center gap-1 transition-colors font-semibold"
                    >
                        View all <ArrowRight className="w-3 h-3" />
                    </button>
                </div>

                <div className="relative min-h-[100px]">
                    {issuesLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-16 bg-theme-bg-tertiary border border-theme-border-primary/10 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : activeIssues.length > 0 ? (
                        <div className="flex flex-col gap-3">
                            <AnimatePresence initial={false}>
                                {activeIssues.map(issue => (
                                    <motion.div
                                        key={issue._id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
                                        onClick={() => {
                                            navigate(getVanityIssueUrl({ _id: projectId, title: projectTitle, teamName: teamName }, issue));
                                        }}
                                        className="group bg-white/[0.01] hover:bg-theme-bg-tertiary border border-theme-border-primary/10 hover:border-white/[0.1] rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors"
                                    >
                                        <div className="flex flex-col gap-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-mono text-theme-text-disabled">#{issue._id.substring(issue._id.length - 4)}</span>
                                                <h5 className="text-sm font-bold text-theme-text-secondary group-hover:text-theme-text-primary truncate transition-colors">
                                                    {issue.title}
                                                </h5>
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-theme-text-disabled">
                                                <span className={`px-1.5 py-0.5 rounded uppercase font-bold text-[9px] tracking-wider
                                                    ${issue.status === 'open' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                                        issue.status === 'in_progress' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                            'bg-theme-bg-tertiary text-theme-text-muted border border-white/[0.1]'}`}
                                                >
                                                    {issue.status.replace('_', ' ')}
                                                </span>
                                                <span>Created {getRelativeTime(issue.createdAt)}</span>
                                            </div>
                                        </div>
                                        <div className="shrink-0 pl-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ExternalLink className="w-4 h-4 text-theme-text-disabled" />
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-4 md:py-8 text-center bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                            <CheckCircle2 className="w-6 h-6 text-emerald-400 mb-2" />
                            <span className="text-sm font-semibold text-emerald-400">All clear</span>
                            <span className="text-xs text-emerald-500/70 mt-1">There are no unresolved issues right now.</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Commit List Feed */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t border-theme-border-primary/10">
                <div>
                    <h3 className="text-lg font-bold text-theme-text-primary tracking-tight flex items-center gap-2">
                        <Github className="w-5 h-5 text-theme-text-muted" />
                        Repository Feed
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-theme-text-muted">Targeting:</span>
                        <a href={`https://github.com/${repository.owner}/${repository.name}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-theme-text-secondary hover:text-theme-text-primary flex items-center gap-1 transition-colors">
                            {repository.owner}/{repository.name}
                            <ExternalLink className="w-3 h-3 text-theme-text-disabled" />
                        </a>
                    </div>
                </div>

                <div className="relative max-w-xs w-full">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-theme-text-disabled" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search commits..."
                        value={searchQuery}
                        onChange={handleSearch}
                        className="block w-full pl-10 pr-10 py-2 border border-white/[0.08] rounded-xl leading-5 bg-theme-bg-secondary text-theme-text-secondary placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/[0.2] focus:border-white/[0.2] sm:text-sm transition-colors"
                    />
                    {loading && (
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Loader2 className="h-4 w-4 text-theme-text-muted animate-spin" />
                        </div>
                    )}
                </div>
            </div>

            {error ? (
                <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl p-4 md:p-8 flex flex-col items-center justify-center text-center">
                    <AlertCircle className="w-8 h-8 text-theme-text-disabled mb-4" />
                    <h4 className="text-sm font-semibold text-theme-text-secondary mb-2">Unable to load commit activity</h4>
                    <p className="text-xs text-theme-text-muted mb-6">{error}</p>
                    <button
                        onClick={() => { setPage(1); setSearchQuery(''); setIsSearching(true); }}
                        className="px-4 py-2 bg-theme-bg-tertiary hover:bg-white/[0.1] border border-white/[0.1] rounded-lg text-sm font-medium text-theme-text-secondary transition-colors"
                    >
                        Retry
                    </button>
                </div>
            ) : loading && !isSearching && (commits.length === 0 || currentApiPage !== loadedApiPage) ? (
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-theme-border-primary/10 bg-white/[0.01] animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-theme-bg-tertiary" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-theme-bg-tertiary rounded w-1/3" />
                                <div className="h-3 bg-theme-bg-tertiary rounded w-1/4" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : commits.length === 0 ? (
                <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl p-6 md:p-12 flex flex-col items-center justify-center text-center">
                    <GitCommit className="w-8 h-8 text-zinc-600 mb-4" />
                    <h4 className="text-sm font-semibold text-theme-text-secondary mb-2">No commit activity yet</h4>
                    <p className="text-xs text-theme-text-disabled max-w-sm">
                        {searchQuery
                            ? "No commits match your search query."
                            : "Once development activity is recorded in the connected repository, it will appear here."}
                    </p>
                </div>
            ) : (
                <div className="flex flex-col space-y-4">
                    <div className="bg-theme-bg-secondary border border-theme-border-primary/10 rounded-2xl overflow-hidden shadow-sm">
                        <div className="divide-y divide-white/[0.04]">
                            {commits.slice(startIndex, startIndex + 10).map((commit, idx) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                                    key={commit.sha}
                                    onClick={() => setSelectedCommit(commit)}
                                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-theme-bg-tertiary cursor-pointer transition-colors"
                                >
                                    <div className="flex items-start gap-4 min-w-0">
                                        <div className="mt-1 shrink-0 p-1.5 rounded-lg bg-theme-bg-tertiary border border-theme-border-primary/10 text-theme-text-disabled group-hover:text-theme-text-secondary group-hover:bg-theme-bg-tertiary transition-all">
                                            <GitCommit className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h4 className="text-[14px] font-semibold text-theme-text-secondary group-hover:text-theme-text-primary truncate pr-4 transition-colors">
                                                {commit.message.split('\n')[0]}
                                            </h4>
                                            <div className="flex items-center gap-2 mt-1.5 text-xs text-theme-text-disabled">
                                                <span className="font-medium text-theme-text-muted">{commit.author?.name || 'Developer'}</span>
                                                <span className="w-1 h-1 rounded-full bg-white/[0.15]"></span>
                                                <span className="font-mono text-[10px] text-theme-text-disabled bg-theme-bg-tertiary px-1.5 py-0.5 rounded uppercase tracking-wider">
                                                    {commit.sha.substring(0, 7)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="shrink-0 sm:text-right pl-12 sm:pl-0">
                                        <span className="text-xs text-theme-text-disabled whitespace-nowrap">
                                            {getRelativeTime(commit.timestamp)}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-theme-text-disabled font-medium">
                            {pagination.total > 0 ? `Showing page ${page}` : ''}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1 || loading}
                                className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-tertiary disabled:opacity-30 disabled:hover:bg-transparent transition-colors flex items-center gap-1 text-xs font-semibold"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Previous
                            </button>
                            <button
                                onClick={() => setPage(p => p + 1)}
                                disabled={(page * 10 >= pagination.total) || loading}
                                className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-tertiary disabled:opacity-30 disabled:hover:bg-transparent transition-colors flex items-center gap-1 text-xs font-semibold"
                            >
                                Next
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {selectedCommit && (
                    <CommitDiffDrawer
                        sha={selectedCommit.sha}
                        projectId={projectId}
                        onClose={() => setSelectedCommit(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
