import { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../Pages/auth/baseURL';
import CommitExplorerModal from './CommitExplorerModal';

const EvidenceSubmissionSection = ({ teamId, issueId, contractVersion, projectId, hasActiveContract, isAssigned }) => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isExplorerOpen, setIsExplorerOpen] = useState(false);

    const isReadyToSubmit = Boolean(hasActiveContract && isAssigned);

    const getButtonText = (isPrimary = true) => {
        if (!hasActiveContract) {
            return isPrimary ? "Awaiting Verification Contract" : "Awaiting Contract";
        }
        if (!isAssigned) {
            return isPrimary ? "Awaiting Issue Assignment" : "Issue Unassigned";
        }
        return isPrimary ? "Submit for Verification" : "Submit New Evidence";
    };

    useEffect(() => {
        fetchSubmissions();
    }, [issueId]);

    const fetchSubmissions = async () => {
        try {
            const res = await axios.get(`${BASE_URL}/issues/${issueId}/evidence`, { withCredentials: true });
            setSubmissions(res.data.submissions || []);
        } catch (error) {
            console.error("Failed to fetch evidence submissions", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusDisplay = (status) => {
        switch (status) {
            case 'QUEUED':
                return <span className="text-blue-400 bg-blue-400/10 border border-blue-400/20 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Verification Queued</span>;
            case 'ANALYZING':
                return <span className="text-purple-400 bg-purple-400/10 border border-purple-400/20 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider animate-pulse">Analyzing Changes...</span>;
            case 'VERIFIED':
                return <span className="text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Verified</span>;
            case 'FAILED':
                return <span className="text-red-400 bg-red-400/10 border border-red-400/20 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Failed</span>;
            default:
                return <span className="text-zinc-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">{status}</span>;
        }
    };

    return (
        <div className="mt-12">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Engineering Evidence
            </h3>
            
            <div className="bg-[#000000] border border-white/[0.05] rounded-xl p-6">
                {submissions.length === 0 ? (
                    <div className="text-center py-6">
                        <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3">
                            <svg className="w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        <h4 className="text-white font-bold mb-1">Claim your implementation</h4>
                        <p className="text-sm text-zinc-400 max-w-md mx-auto mb-5">
                            Select the Git changes that represent your solution. 
                            CodeSarthi will verify them against the active contract.
                        </p>
                        <button 
                            onClick={() => setIsExplorerOpen(true)}
                            disabled={!isReadyToSubmit}
                            className={`font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-[0_0_15px_rgba(255,255,255,0.15)] ${
                                isReadyToSubmit
                                    ? "bg-white hover:bg-zinc-200 text-black active:scale-95 cursor-pointer"
                                    : "bg-white/10 text-zinc-500 cursor-not-allowed shadow-none"
                            }`}
                        >
                            {getButtonText(true)}
                        </button>
                    </div>
                ) : (
                    <div>
                        <div className="flex justify-between items-center mb-6 border-b border-white/[0.06] pb-4">
                            <p className="text-sm text-zinc-400">
                                Previous submissions for this issue
                            </p>
                            <button 
                                onClick={() => setIsExplorerOpen(true)}
                                disabled={!isReadyToSubmit}
                                className={`font-bold px-4 py-2 rounded-xl text-xs transition-all border ${
                                    isReadyToSubmit
                                        ? "bg-white/10 hover:bg-white text-white hover:text-black border-white/20 active:scale-95 cursor-pointer"
                                        : "bg-white/5 text-zinc-600 border-white/10 cursor-not-allowed"
                                }`}
                            >
                                {getButtonText(false)}
                            </button>
                        </div>
                        <div className="space-y-4">
                            {submissions.map(sub => (
                                <div key={sub._id} className="bg-[#0a0a0a] border border-white/[0.06] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            {getStatusDisplay(sub.status)}
                                            <span className="text-xs text-zinc-500 font-semibold">Contract v{sub.contractVersion}</span>
                                        </div>
                                        <div className="text-sm text-white font-semibold flex items-center gap-2">
                                            {sub.artifacts?.length || 0} commit{sub.artifacts?.length !== 1 ? 's' : ''} submitted
                                        </div>
                                        {sub.notes && (
                                            <div className="text-xs text-zinc-400 mt-1 italic max-w-lg line-clamp-1">"{sub.notes}"</div>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-zinc-400 mb-1">
                                            Submitted by {sub.submittedBy?.firstName} {sub.submittedBy?.lastName}
                                        </div>
                                        <div className="text-xs text-zinc-500">
                                            {new Date(sub.createdAt).toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {isExplorerOpen && (
                <CommitExplorerModal 
                    isOpen={isExplorerOpen}
                    onClose={() => setIsExplorerOpen(false)}
                    issueId={issueId}
                    projectId={projectId}
                    contractVersion={contractVersion}
                    onSubmissionComplete={() => {
                        setIsExplorerOpen(false);
                        fetchSubmissions();
                    }}
                />
            )}
        </div>
    );
};

export default EvidenceSubmissionSection;
