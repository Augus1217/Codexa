import { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../Pages/auth/baseURL';
import CommitReviewModal from './CommitReviewModal';
import CommitDiffDrawer from './CommitDiffDrawer';
import { GitCommit, Search, X, Check, FileDiff } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';


const CommitExplorerModal = ({ isOpen, onClose, issueId, projectId, contractVersion, onSubmissionComplete }) => {
    const [commits, setCommits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);
    
    // Filters
    const [branch, setBranch] = useState('All');
    const [author, setAuthor] = useState('All');
    
    // Selection state
    const [selectedCommits, setSelectedCommits] = useState([]);
    const [isReviewing, setIsReviewing] = useState(false);
    const [diffCommitSha, setDiffCommitSha] = useState(null);

    useEffect(() => {
        if (isOpen) {
            fetchCommits(1);
        }
    }, [isOpen, branch, author]);

    // Simple debounce for search
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (isOpen) fetchCommits(1);
        }, 500);
        return () => clearTimeout(timeout);
    }, [search]);

    const fetchCommits = async (targetPage) => {
        setLoading(true);
        try {
            const params = {
                page: targetPage,
                limit: 30,
                branch: branch !== 'All' ? branch : undefined,
                author: author !== 'All' ? author : undefined,
                search: search || undefined
            };
            const res = await axios.get(`${BASE_URL}/projects/${projectId}/github/commits`, { 
                params,
                withCredentials: true 
            });
            
            if (targetPage === 1) {
                setCommits(res.data.data.commits);
            } else {
                setCommits(prev => [...prev, ...res.data.data.commits]);
            }
            
            setPage(res.data.data.pagination.page);
            setHasNextPage(res.data.data.pagination.hasNextPage);
        } catch (error) {
            console.error("Failed to fetch commits:", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSelection = (commit) => {
        setSelectedCommits(prev => {
            const exists = prev.find(c => c.sha === commit.sha);
            if (exists) {
                return prev.filter(c => c.sha !== commit.sha);
            } else {
                return [...prev, commit];
            }
        });
    };

    if (!isOpen) return null;

    if (isReviewing) {
        return (
            <CommitReviewModal 
                isOpen={true}
                onClose={() => setIsReviewing(false)}
                selectedCommits={selectedCommits}
                issueId={issueId}
                projectId={projectId}
                contractVersion={contractVersion}
                onSubmissionComplete={onSubmissionComplete}
            />
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-theme-bg-primary/60 backdrop-blur-sm p-4 font-sans">
            <div className="bg-[#0a0a0a] border border-white/[0.08] w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-theme-border-primary/5 border border-theme-border-primary/10 flex items-center justify-center text-theme-text-primary shrink-0">
                            <GitCommit className="w-4 h-4 text-zinc-200" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-theme-text-primary">Submit Engineering Evidence</h2>
                            <p className="text-xs text-theme-text-muted">Choose commits from the connected repository to verify.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-theme-text-disabled hover:text-theme-text-primary p-1.5 rounded-lg hover:bg-theme-border-primary/5 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Filters */}
                <div className="p-4 bg-[#000000] border-b border-white/[0.04] flex flex-wrap gap-3 items-center">
                    <div className="flex-1 min-w-[200px] relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-disabled" />
                        <input 
                            type="text" 
                            placeholder="Search commits by message or SHA..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-[#0a0a0a] border border-white/[0.06] rounded-xl pl-9 pr-4 py-2 text-sm text-theme-text-primary focus:outline-none focus:border-white/[0.2] transition-colors"
                        />
                    </div>
                    <CustomSelect 
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="bg-[#0a0a0a] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-theme-text-secondary focus:outline-none focus:border-white/[0.2]"
                    >
                        <option value="All">All Authors</option>
                        <option value="Me">Me</option>
                    </CustomSelect>
                </div>

                {/* Commit List */}
                <div className="flex-1 overflow-y-auto scrollbar-none p-2 bg-[#000000] custom-scrollbar">
                    {loading && commits.length === 0 ? (
                        <div className="flex flex-col gap-2 p-4">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="h-20 bg-white/[0.02] border border-white/[0.04] rounded-xl animate-pulse"></div>
                            ))}
                        </div>
                    ) : commits.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-sm text-theme-text-disabled">No commits match your filters.</p>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {commits.map(commit => {
                                const isSelected = selectedCommits.some(c => c.sha === commit.sha);
                                return (
                                    <div 
                                        key={commit.sha} 
                                        onClick={() => toggleSelection(commit)}
                                        className={`group flex flex-col md:flex-row md:items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${isSelected ? 'bg-white/10 border-white/20' : 'hover:bg-white/[0.03] border-transparent'}`}
                                    >
                                        <div className="flex gap-4 items-start md:items-center overflow-hidden">
                                            <div className="mt-1 md:mt-0">
                                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-white border-white text-black' : 'border-zinc-600 group-hover:border-zinc-400'}`}>
                                                    {isSelected && <Check className="w-3 h-3" />}
                                                </div>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                    <span className="text-sm font-bold text-theme-text-primary truncate max-w-md">{commit.message}</span>
                                                    <span className="font-mono text-[10px] text-theme-text-disabled bg-theme-border-primary/5 px-1.5 py-0.5 rounded">{commit.sha.substring(0, 7)}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-xs text-theme-text-disabled">
                                                    <span className="font-semibold text-theme-text-muted">{commit.author?.name || commit.author?.username}</span>
                                                    <span>•</span>
                                                    <span>{new Date(commit.timestamp).toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-3 md:mt-0 ml-8 md:ml-0 flex items-center gap-3 shrink-0">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); setDiffCommitSha(commit.sha); }}
                                                className="text-[11px] font-bold text-theme-text-muted hover:text-theme-text-primary bg-theme-border-primary/5 hover:bg-white/10 border border-theme-border-primary/10 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1.5"
                                            >
                                                <FileDiff className="w-3.5 h-3.5" />
                                                <span>View Diff</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                            
                            {hasNextPage && (
                                <div className="p-4 text-center">
                                    <button 
                                        onClick={() => fetchCommits(page + 1)}
                                        disabled={loading}
                                        className="text-xs font-bold text-theme-text-muted hover:text-theme-text-primary px-4 py-2 rounded-xl border border-white/[0.06] hover:bg-theme-border-primary/5 transition-colors disabled:opacity-50"
                                    >
                                        {loading ? 'Loading...' : 'Load More Commits'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer sticky summary */}
                {selectedCommits.length > 0 && (
                    <div className="bg-[#0a0a0a] border-t border-white/[0.08] p-4 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.5)] z-10">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/10 text-theme-text-primary flex items-center justify-center font-bold text-sm">
                                {selectedCommits.length}
                            </div>
                            <div>
                                <div className="text-sm font-bold text-theme-text-primary">commits selected</div>
                                <div className="text-[10px] text-theme-text-muted font-mono">Latest: {selectedCommits[0].sha.substring(0, 7)}</div>
                            </div>
                        </div>
                        <button 
                            onClick={() => setIsReviewing(true)}
                            className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-[0_0_15px_rgba(255,255,255,0.15)] active:scale-95"
                        >
                            Review Evidence
                        </button>
                    </div>
                )}
            </div>

            {diffCommitSha && (
                <CommitDiffDrawer 
                    sha={diffCommitSha} 
                    projectId={projectId}
                    onClose={() => setDiffCommitSha(null)} 
                />
            )}
        </div>
    );
};

export default CommitExplorerModal;
