import { useState } from 'react';
import axios from 'axios';
import BASE_URL from '../../../Pages/auth/baseURL';

const CommitReviewModal = ({ isOpen, onClose, selectedCommits, issueId, contractVersion, onSubmissionComplete }) => {
    const [note, setNote] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        setSubmitting(true);
        setError('');
        try {
            const artifacts = selectedCommits.map(c => ({
                type: 'commit',
                sha: c.sha,
                repositoryId: c.repositoryId // ensure the backend uses the project's repo ID if not passed
            }));

            await axios.post(`${BASE_URL}/issues/${issueId}/evidence`, {
                contractVersion,
                artifacts,
                note
            }, { withCredentials: true });

            onSubmissionComplete();
        } catch (err) {
            console.error("Submission failed", err);
            setError(err.response?.data?.error || "Failed to submit evidence");
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 font-sans">
            <div className="bg-[#0a0a0a] border border-white/[0.08] w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
                    <div>
                        <h2 className="text-lg font-bold text-white">Review Engineering Evidence</h2>
                        <p className="text-xs text-zinc-400">Final check before queuing verification</p>
                    </div>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="p-5 overflow-y-auto space-y-6 custom-scrollbar">
                    {/* Contract Info */}
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex gap-3">
                        <div className="mt-0.5">
                            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-blue-400 mb-1">Contract Version Snapshot</h4>
                            <p className="text-xs text-zinc-300">
                                This evidence will be historically linked to <span className="font-bold text-white">Contract v{contractVersion}</span>. 
                                CodeSarthi will verify the changes exactly as requested in this version.
                            </p>
                        </div>
                    </div>

                    {/* Selected Commits */}
                    <div>
                        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Selected Commits ({selectedCommits.length})</h4>
                        <div className="space-y-2">
                            {selectedCommits.map(commit => (
                                <div key={commit.sha} className="bg-[#000000] border border-white/[0.05] rounded-xl p-3 flex items-center gap-3">
                                    <div className="text-emerald-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-bold text-white truncate">{commit.message}</div>
                                        <div className="text-[10px] text-zinc-500 font-mono mt-0.5">{commit.sha}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Optional Note */}
                    <div>
                        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Human Context (Optional)</h4>
                        <textarea 
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Why are you submitting these commits? (e.g. 'These implement the JWT expiration logic')"
                            rows={3}
                            className="w-full bg-[#000000] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/[0.2] transition-colors resize-none"
                        />
                    </div>

                    {error && (
                        <div className="text-red-400 text-sm bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                            {error}
                        </div>
                    )}
                </div>

                <div className="p-5 border-t border-white/[0.06] flex items-center justify-end gap-3 bg-[#000000] rounded-b-2xl">
                    <button 
                        onClick={onClose}
                        disabled={submitting}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-zinc-300 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-[0_0_15px_rgba(255,255,255,0.15)] active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center gap-2"
                    >
                        {submitting ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                Submitting...
                            </>
                        ) : (
                            'Submit for Verification'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CommitReviewModal;
