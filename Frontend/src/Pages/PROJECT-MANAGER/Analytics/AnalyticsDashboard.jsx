import CompletionRateChart from './CompletionRateChart';
import AssignmentSplitChart from './AssignmentSplitChart';
import IdleMembersList from './IdleMembersList';
import ProjectBreakdownCharts from './ProjectBreakdownCharts';
import VerificationActivity from './VerificationActivity';

const AnalyticsDashboard = ({ teamId }) => {
    if (!teamId) return null;

    return (
        <div className="w-full pb-16 space-y-6 animate-in fade-in duration-300">
            <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-2xl p-4 md:p-6 bg-gradient-to-r from-[#ffffff]/10 via-transparent to-transparent">
                <h2 className="text-xl font-extrabold text-theme-text-primary tracking-tight flex items-center gap-2.5">
                    <svg className="w-6 h-6 text-[#e4e4e7]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                    Team Contribution & Activity Intelligence
                </h2>
                <p className="text-xs text-theme-text-muted mt-1 max-w-2xl">
                    Real-time aggregation of elapsed working time, task follow-through rates, assignment initiative, and idle member identification. All metrics are team-scoped and transparent to active members.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* View 3 & View 4: Output & Initiative Intelligence */}
                <CompletionRateChart teamId={teamId} />
                <AssignmentSplitChart teamId={teamId} />

                {/* View 5 & View 6: Engagement & Portfolio Health */}
                <IdleMembersList teamId={teamId} />
                <ProjectBreakdownCharts teamId={teamId} />

                {/* View 7: Verification Activity (Phase 2 Addendum) */}
                <VerificationActivity teamId={teamId} />
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
