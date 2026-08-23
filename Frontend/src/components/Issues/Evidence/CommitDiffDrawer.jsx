import { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../Pages/auth/baseURL';

const CommitDiffDrawer = ({ sha, projectId, onClose }) => {
    const [commitDetails, setCommitDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (sha && projectId) {
            fetchDiff();
        }
    }, [sha, projectId]);

    const fetchDiff = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}/projects/${projectId}/github/commits/${sha}`, { withCredentials: true });
            setCommitDetails(res.data.data);
        } catch (error) {
            console.error("Failed to fetch commit diff:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[120] flex justify-end bg-black/40 backdrop-blur-sm font-sans" onClick={onClose}>
            <div 
                className="w-full max-w-2xl bg-[#0a0a0a] border-l border-white/[0.08] h-full shadow-2xl flex flex-col transform transition-transform duration-300"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-5 border-b border-white/[0.06] flex items-center justify-between shrink-0">
                    <div>
                        <h3 className="text-lg font-bold text-white">Commit Details</h3>
                        <p className="text-xs text-zinc-400 font-mono mt-0.5">{sha}</p>
                    </div>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-[#000000]">
                    {loading ? (
                        <div className="space-y-4 animate-pulse">
                            <div className="h-6 bg-white/5 rounded w-3/4"></div>
                            <div className="h-4 bg-white/5 rounded w-1/4 mb-6"></div>
                            <div className="h-32 bg-white/5 rounded-xl border border-white/5"></div>
                            <div className="h-48 bg-white/5 rounded-xl border border-white/5"></div>
                        </div>
                    ) : commitDetails ? (
                        <div className="space-y-6">
                            {/* Meta */}
                            <div>
                                <h2 className="text-xl font-bold text-white mb-2 leading-tight">
                                    {commitDetails.commit?.message || commitDetails.message || 'No message'}
                                </h2>
                                <div className="flex items-center gap-3 text-xs text-zinc-400">
                                    <div className="flex items-center gap-1.5 font-semibold text-zinc-300">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                        {commitDetails.commit?.author?.name || commitDetails.author?.login || 'Unknown'}
                                    </div>
                                    <span>•</span>
                                    <span>{new Date(commitDetails.commit?.author?.date || commitDetails.timestamp).toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl p-3">
                                <div className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                    {commitDetails.files?.length || 0} files changed
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold">
                                    <span className="text-emerald-400">+{commitDetails.stats?.additions || 0}</span>
                                    <span className="text-rose-400">-{commitDetails.stats?.deletions || 0}</span>
                                </div>
                            </div>

                            {/* Diffs */}
                            <div className="space-y-4">
                                {commitDetails.files?.map((file, idx) => (
                                    <div key={idx} className="bg-[#0a0a0a] border border-white/[0.06] rounded-xl overflow-hidden">
                                        <div className="bg-[#000000] border-b border-white/[0.06] px-4 py-2.5 text-xs font-mono text-zinc-300 flex items-center justify-between">
                                            <span>{file.filename}</span>
                                            <span className="text-zinc-500">{file.status}</span>
                                        </div>
                                        {file.patch ? (
                                            <div className="p-4 overflow-x-auto custom-scrollbar">
                                                <pre className="text-[11px] font-mono leading-relaxed">
                                                    {file.patch.split('\n').map((line, i) => {
                                                        let colorClass = "text-zinc-400";
                                                        let bgClass = "bg-transparent";
                                                        if (line.startsWith('+')) {
                                                            colorClass = "text-emerald-300";
                                                            bgClass = "bg-emerald-400/10";
                                                        } else if (line.startsWith('-')) {
                                                            colorClass = "text-rose-300";
                                                            bgClass = "bg-rose-400/10";
                                                        } else if (line.startsWith('@@')) {
                                                            colorClass = "text-blue-400 font-bold";
                                                        }
                                                        
                                                        return (
                                                            <div key={i} className={`${colorClass} ${bgClass} px-2 whitespace-pre`}>
                                                                {line}
                                                            </div>
                                                        );
                                                    })}
                                                </pre>
                                            </div>
                                        ) : (
                                            <div className="p-4 text-xs text-zinc-500 italic text-center">
                                                Binary file or diff not available
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-zinc-500 pt-10">
                            Failed to load commit details.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommitDiffDrawer;
