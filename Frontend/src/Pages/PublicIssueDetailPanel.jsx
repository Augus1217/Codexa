import React from 'react';
import { ChevronLeft } from 'lucide-react';
import ProjectMarkdownRenderer from '../components/ProjectMarkdown/ProjectMarkdownRenderer';

const getStatusColor = (status) => {
    switch (status) {
        case 'open': return 'bg-[#000000] text-zinc-300 border-white/[0.08]';
        case 'in_progress': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        case 'done': return 'bg-white/[0.08] text-white border-white/[0.12]';
        default: return 'bg-[#000000] text-zinc-400 border-white/[0.06]';
    }
};

const getPriorityColor = (priority) => {
    switch (priority) {
        case 'urgent': return 'bg-red-500/10 text-red-400 border-red-500/20';
        case 'high': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
        case 'medium': return 'bg-white/[0.06] text-zinc-300 border-white/[0.08]';
        case 'low': return 'bg-[#000000] text-zinc-400 border-white/[0.06]';
        default: return 'bg-[#000000] text-zinc-400 border-white/[0.06]';
    }
};

const PublicIssueDetailPanel = ({ issue, onBack }) => {
    if (!issue) return null;

    return (
        <div className="bg-[#050505] rounded-2xl border border-white/[0.05] flex flex-col mt-8">
            {/* Header */}
            <div className="p-4 md:p-6 border-b border-white/[0.05] bg-white/[0.02]">
                <div className="flex items-center justify-between mb-4">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-white transition-colors group px-3 py-1.5 -ml-3 rounded-lg hover:bg-white/[0.05]"
                    >
                        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Back to issues
                    </button>
                    
                    <div className="flex items-center gap-2">
                        <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-lg border ${getStatusColor(issue.status)}`}>
                            {issue.status.replace('_', ' ')}
                        </span>
                        <span className={`text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-lg border ${getPriorityColor(issue.priority)}`}>
                            {issue.priority}
                        </span>
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">{issue.title}</h2>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
                        <div className="flex items-center gap-2">
                            <span className="text-zinc-500">Created by:</span>
                            <div className="flex items-center gap-2 bg-black border border-white/[0.05] px-2 py-1 rounded-full">
                                {issue.createdBy?.photoUrl?.url ? (
                                    <img src={issue.createdBy.photoUrl.url} className="w-5 h-5 rounded-full object-cover" alt="Avatar" />
                                ) : (
                                    <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[9px] text-white">
                                        {issue.createdBy?.firstName?.charAt(0)}
                                    </div>
                                )}
                                <span className="text-zinc-300 pr-1">{issue.createdBy?.firstName}</span>
                            </div>
                        </div>
                        
                        {issue.assignedTo && (
                            <div className="flex items-center gap-2">
                                <span className="text-zinc-500">Assigned to:</span>
                                <div className="flex items-center gap-2 bg-black border border-white/[0.05] px-2 py-1 rounded-full">
                                    {issue.assignedTo.photoUrl?.url ? (
                                        <img src={issue.assignedTo.photoUrl.url} className="w-5 h-5 rounded-full object-cover" alt="Avatar" />
                                    ) : (
                                        <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[9px] text-white">
                                            {issue.assignedTo.firstName?.charAt(0)}
                                        </div>
                                    )}
                                    <span className="text-zinc-300 pr-1">{issue.assignedTo.firstName}</span>
                                </div>
                            </div>
                        )}
                        
                        <div className="flex items-center gap-2 text-zinc-500">
                            <span>Opened on {new Date(issue.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-4 md:p-6 bg-[#000000] overflow-y-auto">
                <div className="prose prose-invert prose-sm md:prose-base max-w-none">
                    {issue.description ? (
                        <ProjectMarkdownRenderer content={issue.description} />
                    ) : (
                        <p className="text-zinc-500 italic">*No description provided.*</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PublicIssueDetailPanel;
