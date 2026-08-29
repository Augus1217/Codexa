import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
    GitCommit, 
    GitBranch,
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
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    Tooltip as RechartsTooltip, 
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from 'recharts';

import BASE_URL from '../../auth/baseURL';
import CommitModal from './CommitModal';
import { getVanityIssueUrl } from '../../../utils/vanityUrls';
import { setProjectIssues } from '../../../utils/projectSlice';

// Helper to format dates to MMM DD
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

export default function ProjectDashboard({ teamId, projectId, repository, setActiveTab, projectTitle, teamName }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Commit state
    const [commits, setCommits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ hasNextPage: false, hasPreviousPage: false, total: 0 });
    const [selectedCommit, setSelectedCommit] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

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

        const fetchCommits = async () => {
            setLoading(true);
            setError(null);
            try {
                const query = new URLSearchParams({
                    page: page,
                    limit: 30 // Bump limit for better analytics data
                });
                
                if (searchQuery.trim()) {
                    query.append('search', searchQuery.trim());
                }

                const res = await axios.get(`${BASE_URL}/projects/${projectId}/github/commits?${query.toString()}`, { 
                    withCredentials: true 
                });
                
                if (res.data.success) {
                    setCommits(res.data.data.commits || []);
                    setPagination(res.data.data.pagination || { hasNextPage: false, hasPreviousPage: false, total: 0 });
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
    }, [projectId, repository, page, searchQuery]);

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
    const timelineData = useMemo(() => {
        if (!commits || commits.length === 0) return [];
        const countsByDate = {};
        
        // Reverse so chronological order is maintained (oldest to newest for timeline)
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
            // Normalize: lower case and remove spaces to group "Vineet Chandel", "VINEETCHANDEL" together
            const normalizedKey = rawName.toLowerCase().replace(/\s+/g, '');
            
            // Store a readable display name (prefer one with spaces if available)
            if (!originalNames[normalizedKey] || (rawName.includes(' ') && !originalNames[normalizedKey].includes(' '))) {
                originalNames[normalizedKey] = rawName;
            }

            countsByAuthor[normalizedKey] = (countsByAuthor[normalizedKey] || 0) + 1;
        });

        return Object.keys(countsByAuthor)
            .map(key => ({ author: originalNames[key], pushes: countsByAuthor[key] }))
            .sort((a, b) => b.pushes - a.pushes) // highest first
            .slice(0, 5); // top 5 contributors
    }, [commits]);

    const colors = ['#34d399', '#60a5fa', '#fbbf24', '#f87171', '#a78bfa'];

    if (!repository) {
        return (
            <div className="flex flex-col items-center justify-center w-full min-h-[400px] text-center px-4 animate-in fade-in duration-500">
                <div className="w-16 h-16 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center mb-6 shadow-inner">
                    <Github className="w-8 h-8 text-zinc-400" />
                </div>
                <h3 className="text-xl font-semibold text-white tracking-tight mb-2">Connect a repository to unlock your project dashboard</h3>
                <p className="text-sm text-zinc-400 max-w-md mx-auto mb-8 leading-relaxed font-normal">
                    Link this project to a GitHub repository to see commit activity, development progress, and recent changes directly in your workspace.
                </p>
                <button 
                    onClick={() => setActiveTab('settings')}
                    className="flex items-center gap-2 px-4 md:px-6 py-2.5 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-colors shadow-lg active:scale-95"
                >
                    <Link2 className="w-4 h-4" />
                    Link Repository
                </button>
            </div>
        );
    }

    return (
        <div className="w-full flex flex-col space-y-8 font-sans">
            
            {/* Header / Summary Cards */}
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
                        <span className="text-3xl font-black text-white">{issuesLoading ? '-' : activeIssues.length}</span>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col min-h-[340px]">
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-white tracking-tight">Commit Creation Activity</h4>
                        <p className="text-xs text-zinc-500">Commits grouped by date for this period.</p>
                    </div>
                    <div className="flex-1 min-h-[220px] relative">
                        {loading && commits.length === 0 ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Loader2 className="w-6 h-6 text-zinc-500 animate-spin" />
                            </div>
                        ) : timelineData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={timelineData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis 
                                        dataKey="date" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#71717a', fontSize: 11 }}
                                        dy={10}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#71717a', fontSize: 11 }}
                                        allowDecimals={false}
                                    />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Area 
                                        type="monotone" 
                                        dataKey="commits" 
                                        name="Commits"
                                        stroke="#34d399" 
                                        strokeWidth={2}
                                        fillOpacity={1} 
                                        fill="url(#colorCommits)" 
                                        activeDot={{ r: 4, fill: '#34d399', strokeWidth: 0 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-xs text-zinc-500">
                                No commit activity in this period.
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm flex flex-col min-h-[340px]">
                    <div className="mb-6">
                        <h4 className="text-sm font-bold text-white tracking-tight">Top Contributors</h4>
                        <p className="text-xs text-zinc-500">By number of commits created.</p>
                    </div>
                    <div className="flex-1 min-h-[220px] relative">
                        {loading && commits.length === 0 ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Loader2 className="w-6 h-6 text-zinc-500 animate-spin" />
                            </div>
                        ) : contributorData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={contributorData} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                    <XAxis type="number" hide />
                                    <YAxis 
                                        dataKey="author" 
                                        type="category" 
                                        axisLine={false} 
                                        tickLine={false}
                                        tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 600 }}
                                        width={100}
                                    />
                                    <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }} />
                                    <Bar dataKey="pushes" name="Commits" radius={[0, 4, 4, 0]} barSize={24}>
                                        {contributorData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-xs text-zinc-500">
                                No contributors found.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Active Issues Queue */}
            <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                            Active Issues
                            <span className="text-[10px] bg-white/[0.08] text-white px-2 py-0.5 rounded-full">
                                {activeIssues.length}
                            </span>
                        </h4>
                        <p className="text-xs text-zinc-500 mt-1">Unresolved tasks requiring attention.</p>
                    </div>
                    <button 
                        onClick={() => setActiveTab('issues')}
                        className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition-colors font-semibold"
                    >
                        View all <ArrowRight className="w-3 h-3" />
                    </button>
                </div>

                <div className="relative min-h-[100px]">
                    {issuesLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-16 bg-white/[0.02] border border-white/[0.04] rounded-xl animate-pulse" />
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
                                        className="group bg-white/[0.01] hover:bg-white/[0.03] border border-white/[0.05] hover:border-white/[0.1] rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors"
                                    >
                                        <div className="flex flex-col gap-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-mono text-zinc-500">#{issue._id.substring(issue._id.length - 4)}</span>
                                                <h5 className="text-sm font-bold text-zinc-200 group-hover:text-white truncate transition-colors">
                                                    {issue.title}
                                                </h5>
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-zinc-500">
                                                <span className={`px-1.5 py-0.5 rounded uppercase font-bold text-[9px] tracking-wider
                                                    ${issue.status === 'open' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                                                    issue.status === 'in_progress' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                                                    'bg-white/[0.05] text-zinc-400 border border-white/[0.1]'}`}
                                                >
                                                    {issue.status.replace('_', ' ')}
                                                </span>
                                                <span>Created {getRelativeTime(issue.createdAt)}</span>
                                            </div>
                                        </div>
                                        <div className="shrink-0 pl-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ExternalLink className="w-4 h-4 text-zinc-500" />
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
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t border-white/[0.06]">
                <div>
                    <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                        <Github className="w-5 h-5 text-zinc-400" />
                        Repository Feed
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-zinc-400">Targeting:</span>
                        <a href={`https://github.com/${repository.owner}/${repository.name}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-1 transition-colors">
                            {repository.owner}/{repository.name}
                            <ExternalLink className="w-3 h-3 text-zinc-500" />
                        </a>
                    </div>
                </div>

                <div className="relative max-w-xs w-full">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-zinc-500" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search commits..."
                        value={searchQuery}
                        onChange={handleSearch}
                        className="block w-full pl-10 pr-10 py-2 border border-white/[0.08] rounded-xl leading-5 bg-[#000000] text-zinc-300 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/[0.2] focus:border-white/[0.2] sm:text-sm transition-colors"
                    />
                    {loading && (
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Loader2 className="h-4 w-4 text-zinc-400 animate-spin" />
                        </div>
                    )}
                </div>
            </div>

            {error ? (
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-4 md:p-8 flex flex-col items-center justify-center text-center">
                    <AlertCircle className="w-8 h-8 text-zinc-500 mb-4" />
                    <h4 className="text-sm font-semibold text-zinc-200 mb-2">Unable to load commit activity</h4>
                    <p className="text-xs text-zinc-400 mb-6">{error}</p>
                    <button 
                        onClick={() => { setPage(1); setSearchQuery(''); setIsSearching(true); }}
                        className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] rounded-lg text-sm font-medium text-zinc-300 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            ) : loading && !isSearching && commits.length === 0 ? (
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-white/[0.04] bg-white/[0.01] animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-white/[0.05]" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-white/[0.05] rounded w-1/3" />
                                <div className="h-3 bg-white/[0.05] rounded w-1/4" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : commits.length === 0 ? (
                <div className="bg-[#000000] border border-white/[0.06] rounded-2xl p-6 md:p-12 flex flex-col items-center justify-center text-center">
                    <GitCommit className="w-8 h-8 text-zinc-600 mb-4" />
                    <h4 className="text-sm font-semibold text-zinc-200 mb-2">No commit activity yet</h4>
                    <p className="text-xs text-zinc-500 max-w-sm">
                        {searchQuery 
                            ? "No commits match your search query." 
                            : "Once development activity is recorded in the connected repository, it will appear here."}
                    </p>
                </div>
            ) : (
                <div className="flex flex-col space-y-4">
                    <div className="bg-[#000000] border border-white/[0.06] rounded-2xl overflow-hidden shadow-sm">
                        <div className="divide-y divide-white/[0.04]">
                            {commits.map((commit, idx) => (
                                <motion.div 
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                                    key={commit.sha}
                                    onClick={() => setSelectedCommit(commit)}
                                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-white/[0.02] cursor-pointer transition-colors"
                                >
                                    <div className="flex items-start gap-4 min-w-0">
                                        <div className="mt-1 shrink-0 p-1.5 rounded-lg bg-white/[0.03] border border-white/[0.05] text-zinc-500 group-hover:text-zinc-300 group-hover:bg-white/[0.05] transition-all">
                                            <GitCommit className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h4 className="text-[14px] font-semibold text-zinc-200 group-hover:text-white truncate pr-4 transition-colors">
                                                {commit.message.split('\n')[0]}
                                            </h4>
                                            <div className="flex items-center gap-2 mt-1.5 text-xs text-zinc-500">
                                                <span className="font-medium text-zinc-400">{commit.author?.name || 'Developer'}</span>
                                                <span className="w-1 h-1 rounded-full bg-white/[0.15]"></span>
                                                <span className="font-mono text-[10px] text-zinc-500 bg-white/[0.05] px-1.5 py-0.5 rounded uppercase tracking-wider">
                                                    {commit.sha.substring(0, 7)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="shrink-0 sm:text-right pl-12 sm:pl-0">
                                        <span className="text-xs text-zinc-500 whitespace-nowrap">
                                            {getRelativeTime(commit.timestamp)}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-zinc-500 font-medium">
                            {pagination.total > 0 ? `Showing page ${pagination.page}` : ''}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={!pagination.hasPreviousPage || loading}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30 disabled:hover:bg-transparent transition-colors flex items-center gap-1 text-xs font-semibold"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Previous
                            </button>
                            <button
                                onClick={() => setPage(p => p + 1)}
                                disabled={!pagination.hasNextPage || loading}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-30 disabled:hover:bg-transparent transition-colors flex items-center gap-1 text-xs font-semibold"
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
                    <CommitModal 
                        commit={selectedCommit} 
                        projectId={projectId}
                        repository={repository}
                        onClose={() => setSelectedCommit(null)} 
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
