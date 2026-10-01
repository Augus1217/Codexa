import React, { useState, useEffect } from 'react';
import PublicIssueDetailPanel from './PublicIssueDetailPanel';
import CustomSelect from '@/components/ui/CustomSelect';


const getDeadlineSlang = (deadline, status) => {
    if (!deadline) return { text: "No rush... for now 👀", color: "text-theme-text-disabled bg-zinc-500/10 border-zinc-500/20" };
    if (status === 'done') return { text: "Done & dusted! ✅", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" };

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(deadline);
    target.setHours(0, 0, 0, 0);

    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        const slangs = ["Deadline crossed! 💀", "Overdue! Rip ⚰️", "Code rotting... 🫠", "Too slow! 🐌", "This died! 👻", "Missed it, big oof! 💀"];
        const idx = Math.abs(target.getTime()) % slangs.length;
        return { text: slangs[idx], color: "text-rose-500 bg-rose-500/10 border-rose-500/20 font-bold animate-pulse" };
    }

    if (diffDays === 0) {
        const slangs = ["TODAY IS THE DAY! 🚨", "Last chance! ⏳", "Sweating yet? 🥵", "Tick tock! ⏰"];
        const idx = Math.abs(target.getTime()) % slangs.length;
        return { text: slangs[idx], color: "text-amber-500 bg-amber-500/10 border-amber-500/20 font-bold" };
    }

    if (diffDays === 1) {
        const slangs = ["One day left !! 🔥", "Tomorrow! Wake up! ⏰", "Panic mode: active! 😱"];
        const idx = Math.abs(target.getTime()) % slangs.length;
        return { text: slangs[idx], color: "text-orange-400 bg-orange-400/10 border-orange-400/20 font-semibold" };
    }

    if (diffDays <= 3) {
        return { text: `${diffDays} days left! Hurry! 🏃‍♂️`, color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20 font-medium" };
    }

    return { text: `${diffDays} days left. Cool 😎`, color: "text-theme-text-muted bg-zinc-400/10 border-zinc-400/20" };
};

const PublicIssueListView = ({ allIssues = [] }) => {
    const [issues, setIssues] = useState(allIssues);
    const [selectedIssueId, setSelectedIssueId] = useState(null);

    // Filters
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');

    useEffect(() => {
        if (!typeFilter && !statusFilter && !priorityFilter) {
            setIssues(allIssues);
        } else {
            let filtered = allIssues;
            if (typeFilter) filtered = filtered.filter(i => i.type === typeFilter);
            if (statusFilter) filtered = filtered.filter(i => i.status === statusFilter);
            if (priorityFilter) filtered = filtered.filter(i => i.priority === priorityFilter);
            setIssues(filtered);
        }
    }, [allIssues, typeFilter, statusFilter, priorityFilter]);

    const getTypeIcon = (type) => {
        switch (type) {
            case 'feature': return <svg className="text-emerald-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
            case 'problem': return <svg className="text-rose-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
            default: return <svg className="text-blue-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'open': return 'bg-[#000000] text-theme-text-secondary border-white/[0.08]';
            case 'in_progress': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 'done': return 'bg-white/[0.08] text-theme-text-primary border-white/[0.12]';
            default: return 'bg-[#000000] text-theme-text-muted border-white/[0.06]';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 'high': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
            case 'medium': return 'bg-white/[0.06] text-theme-text-secondary border-white/[0.08]';
            case 'low': return 'bg-[#000000] text-theme-text-muted border-white/[0.06]';
            default: return 'bg-[#000000] text-theme-text-muted border-white/[0.06]';
        }
    };

    if (selectedIssueId) {
        const issue = allIssues.find(i => i._id === selectedIssueId);
        return (
            <PublicIssueDetailPanel
                issue={issue}
                onBack={() => setSelectedIssueId(null)}
            />
        );
    }

    return (
        <div className="space-y-6 mt-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-wrap gap-2">
                    <CustomSelect
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/[0.06] text-sm font-semibold text-theme-text-secondary rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Types</option>
                        <option value="issue">Issue</option>
                        <option value="feature">Feature</option>
                        <option value="problem">Problem</option>
                    </CustomSelect>
                    <CustomSelect
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/[0.06] text-sm font-semibold text-theme-text-secondary rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Statuses</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                    </CustomSelect>
                    <CustomSelect
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/[0.06] text-sm font-semibold text-theme-text-secondary rounded-xl px-3.5 py-2 focus:outline-none focus:border-white/[0.2] transition-colors cursor-pointer"
                    >
                        <option value="">All Priorities</option>
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </CustomSelect>
                </div>
            </div>

            {issues.length === 0 ? (
                <div className="text-center py-12 bg-[#0a0a0a] border border-white/[0.05] rounded-2xl">
                    <p className="text-theme-text-muted font-medium">No issues found.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {issues.map(issue => (
                        <div
                            key={issue._id}
                            onClick={() => setSelectedIssueId(issue._id)}
                            className="bg-[#0a0a0a] hover:bg-[#111111] border border-white/[0.05] hover:border-white/[0.12] rounded-xl p-4 cursor-pointer transition-all duration-300 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between group w-full overflow-hidden"
                        >
                            <div className="flex items-start gap-4 flex-1 min-w-0 w-full">
                                <div className="mt-1 shrink-0" title={issue.type}>{getTypeIcon(issue.type)}</div>
                                <div className="min-w-0 flex-1 w-full">
                                    <h4 className="text-theme-text-primary font-bold truncate group-hover:text-zinc-200 transition-colors block w-full">{issue.title}</h4>
                                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-theme-text-disabled">
                                        {issue.assignedTo ? (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="w-5 h-5 rounded-full bg-theme-bg-overlay flex items-center justify-center overflow-hidden">
                                                    {issue.assignedTo.photoUrl?.url && issue.assignedTo.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                                        <img src={issue.assignedTo.photoUrl.url} alt={issue.assignedTo.firstName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-[9px] font-bold text-theme-text-primary">{issue.assignedTo.firstName?.charAt(0).toUpperCase()}{issue.assignedTo.lastName?.charAt(0).toUpperCase()}</span>
                                                    )}
                                                </div>
                                                <span className="text-theme-text-secondary">{issue.assignedTo.firstName} {issue.assignedTo.lastName}</span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="w-5 h-5 rounded-full border border-dashed border-zinc-600 flex items-center justify-center shrink-0">
                                                    <span className="text-[9px] text-theme-text-disabled">?</span>
                                                </div>
                                                <span>Unassigned</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                                <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-lg border ${getStatusColor(issue.status)}`}>
                                    {issue.status.replace('_', ' ')}
                                </span>
                                <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-lg border ${getPriorityColor(issue.priority)}`}>
                                    {issue.priority}
                                </span>
                                <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-lg border ${getDeadlineSlang(issue.deadline, issue.status).color}`}>
                                    {getDeadlineSlang(issue.deadline, issue.status).text}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PublicIssueListView;
