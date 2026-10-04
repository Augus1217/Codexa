import { useState, useEffect } from 'react';
import axios from 'axios';

const VerificationActivity = ({ teamId }) => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`http://localhost:3000/api/analytics/${teamId}/verification-activity`, {
                    withCredentials: true
                });
                setActivities(res.data.results || []);
                setError(null);
            } catch (err) {
                console.error("Failed to fetch verification activity:", err);
                setError("Failed to load verification activity data.");
            } finally {
                setLoading(false);
            }
        };

        if (teamId) {
            fetchActivity();
        }
    }, [teamId]);

    if (loading) {
        return (
            <div className="bg-[#18181b] border border-theme-border-primary/10 rounded-2xl p-6 shadow-sm animate-pulse">
                <div className="h-6 bg-theme-bg-overlay rounded w-1/3 mb-6"></div>
                <div className="space-y-4">
                    <div className="h-20 bg-theme-bg-overlay/50 rounded-xl"></div>
                    <div className="h-20 bg-theme-bg-overlay/50 rounded-xl"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-[#18181b] border border-red-500/20 rounded-2xl p-6">
                <p className="text-red-400 text-sm">{error}</p>
            </div>
        );
    }

    // Calculate aggregate metrics
    const totalRuns = activities.length;
    const humanReviewNeeded = activities.filter(a => a.humanReviewRequired && !a.humanReviewDecision).length;
    
    // Average agreement rate
    const runsWithAgreement = activities.filter(a => a.qualityMetrics?.claimant_skeptic_agreement_rate !== undefined);
    const avgAgreement = runsWithAgreement.length > 0 
        ? runsWithAgreement.reduce((acc, a) => acc + (a.qualityMetrics?.claimant_skeptic_agreement_rate || 0), 0) / runsWithAgreement.length
        : null;

    const totalFailures = activities.reduce((acc, a) => acc + (a.qualityMetrics?.agent_failure_count || 0), 0);

    return (
        <div className="bg-[#18181b] border border-theme-border-primary/10 rounded-2xl p-6 shadow-sm lg:col-span-2">
            <h3 className="text-sm font-semibold text-theme-text-primary tracking-wide flex items-center gap-2 mb-6 uppercase">
                <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Adversarial Verification Activity
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-theme-bg-primary rounded-xl p-4 border border-theme-border-primary/10">
                    <p className="text-xs text-theme-text-disabled font-medium mb-1">Total Runs</p>
                    <p className="text-2xl font-bold text-theme-text-primary">{totalRuns}</p>
                </div>
                <div className="bg-theme-bg-primary rounded-xl p-4 border border-theme-border-primary/10">
                    <p className="text-xs text-theme-text-disabled font-medium mb-1">Needs Review</p>
                    <p className={`text-2xl font-bold ${humanReviewNeeded > 0 ? 'text-amber-400' : 'text-theme-text-secondary'}`}>
                        {humanReviewNeeded}
                    </p>
                </div>
                <div className="bg-theme-bg-primary rounded-xl p-4 border border-theme-border-primary/10">
                    <p className="text-xs text-theme-text-disabled font-medium mb-1">Agent Agreement</p>
                    <p className="text-2xl font-bold text-theme-text-primary">
                        {avgAgreement !== null ? `${(avgAgreement * 100).toFixed(0)}%` : 'N/A'}
                    </p>
                </div>
                <div className="bg-theme-bg-primary rounded-xl p-4 border border-theme-border-primary/10">
                    <p className="text-xs text-theme-text-disabled font-medium mb-1">Agent Failures</p>
                    <p className={`text-2xl font-bold ${totalFailures > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {totalFailures}
                    </p>
                </div>
            </div>

            {activities.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-sm text-theme-text-disabled">No verification activity found.</p>
                </div>
            ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto scrollbar-none pr-2 custom-scrollbar">
                    {activities.map((activity) => (
                        <div key={activity._id} className={`p-4 rounded-xl border ${activity.humanReviewRequired && !activity.humanReviewDecision ? 'border-amber-500/30 bg-amber-500/5' : 'border-theme-border-primary/10 bg-theme-bg-primary'} transition-colors group flex flex-col md:flex-row md:items-center justify-between gap-4`}>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                        activity.finalStatus === 'HUMAN_APPROVED' || activity.finalStatus === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400' :
                                        activity.finalStatus === 'HUMAN_REJECTED' || activity.finalStatus === 'NOT_VERIFIED' ? 'bg-red-500/20 text-red-400' :
                                        activity.humanReviewRequired && !activity.humanReviewDecision ? 'bg-amber-500/20 text-amber-400 animate-pulse' :
                                        'bg-zinc-500/20 text-theme-text-muted'
                                    }`}>
                                        {activity.finalStatus || activity.verdict || activity.status}
                                    </span>
                                    <span className="text-xs text-theme-text-disabled font-mono">#{activity.verificationRunId?.substring(0, 8)}</span>
                                </div>
                                <h4 className="text-sm text-theme-text-secondary font-medium line-clamp-1">{activity.issue?.title || 'Unknown Issue'}</h4>
                                <p className="text-xs text-theme-text-disabled line-clamp-1 mt-1">{activity.summary}</p>
                            </div>

                            <div className="flex items-center gap-4 text-xs text-theme-text-disabled md:w-1/3 justify-end whitespace-nowrap">
                                {activity.humanReviewRequired && !activity.humanReviewDecision && (
                                    <span className="flex items-center gap-1.5 text-amber-400">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                        Pending Review
                                    </span>
                                )}
                                <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
                                <span className="font-mono bg-theme-bg-overlay/50 px-2 py-0.5 rounded">{(activity.pipelineDurationMs / 1000).toFixed(1)}s</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default VerificationActivity;
