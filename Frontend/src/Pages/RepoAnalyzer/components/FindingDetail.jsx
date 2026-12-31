import { useState } from "react";
import { motion } from "framer-motion";
import { WritingBenchContent } from "../../../components/WritingBench";

const SEVERITY_CONFIG = {
  critical: {
    label: "Critical",
    badge: "bg-red-500/10 text-red-400 border-red-500/25",
    dot: "bg-red-500",
  },
  high: {
    label: "High",
    badge: "bg-orange-500/10 text-orange-400 border-orange-500/25",
    dot: "bg-orange-500",
  },
  medium: {
    label: "Medium",
    badge: "bg-amber-500/10 text-amber-400 border-amber-500/25",
    dot: "bg-amber-500",
  },
  low: {
    label: "Low",
    badge: "bg-blue-500/10 text-blue-400 border-blue-500/25",
    dot: "bg-blue-500",
  },
  info: {
    label: "Info",
    badge: "bg-zinc-500/10 text-zinc-400 border-zinc-500/25",
    dot: "bg-zinc-500",
  },
};

const FindingDetail = ({ finding, onClose, onUpdate }) => {
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [dismissReason, setDismissReason] = useState("false_positive");
  const [dismissNotes, setDismissNotes] = useState("");

  if (!finding) return null;

  const sevCfg = SEVERITY_CONFIG[finding.severity] || SEVERITY_CONFIG.info;
  const isDismissed = finding.status !== "open";

  const handleDismissSubmit = () => {
    onUpdate(finding._id, {
      status: dismissReason === "false_positive" ? "false_positive" : "dismissed",
      dismissReason: dismissNotes || dismissReason,
    });
    setShowDismissModal(false);
  };

  const handleReopen = () => {
    onUpdate(finding._id, {
      status: "open",
      dismissReason: "",
    });
  };

  const handleResolve = () => {
    onUpdate(finding._id, {
      status: "resolved",
      dismissReason: "Marked resolved by developer",
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Dimmed Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-over Drawer */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 220 }}
        className="relative w-full max-w-2xl bg-theme-bg-primary border-l border-theme-border-primary/50 shadow-2xl flex flex-col h-full z-10"
      >
        {/* Header */}
        <div className="p-5 border-b border-theme-border-primary/40 flex items-start justify-between gap-4 bg-theme-bg-secondary/40">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${sevCfg.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${sevCfg.dot}`} />
                {sevCfg.label}
              </span>

              <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-theme-bg-tertiary text-theme-text-secondary border border-theme-border-primary/40">
                {finding.scanner}
              </span>

              {finding.cvssScore && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/20">
                  CVSS: {finding.cvssScore}
                </span>
              )}

              {isDismissed && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-zinc-500/15 text-zinc-400 border border-zinc-500/30">
                  Status: {finding.status}
                </span>
              )}
            </div>

            <h3 className="text-base font-semibold text-theme-text-primary leading-snug">
              {finding.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-tertiary transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* File location card */}
          {finding.filePath && (
            <div className="p-3.5 rounded-xl bg-theme-bg-secondary border border-theme-border-primary/40 text-xs">
              <span className="text-theme-text-muted font-medium uppercase tracking-wider text-[10px] block mb-1">
                Location
              </span>
              <div className="font-mono text-theme-text-primary flex items-center gap-2 select-all break-all">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="shrink-0 text-orange-400"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <span>
                  {finding.filePath}
                  {finding.startLine && (
                    <span className="text-orange-400 font-semibold">
                      :{finding.startLine}
                      {finding.endLine && finding.endLine !== finding.startLine
                        ? `-${finding.endLine}`
                        : ""}
                    </span>
                  )}
                </span>
              </div>
            </div>
          )}

          {/* Code Snippet viewer */}
          {finding.codeSnippet && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider text-[10px]">
                Offending Code
              </span>
              <div className="rounded-xl overflow-hidden border border-theme-border-primary/50 bg-[#0d1117] text-zinc-100 font-mono text-xs shadow-inner">
                <div className="px-3.5 py-1.5 bg-[#161b22] border-b border-white/5 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Lines {finding.startLine || 1} - {finding.endLine || finding.startLine || 1}</span>
                  <span className="text-zinc-500">{finding.scanner}</span>
                </div>
                <div className="p-4 overflow-x-auto leading-relaxed">
                  <pre className="text-red-300">
                    <code>{finding.codeSnippet}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          {finding.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider text-[10px]">
                Description & Vulnerability Details
              </h4>
              <div className="bg-[#15161a] p-4 rounded-xl">
                <WritingBenchContent
                  value={finding.description}
                  fallbackMode="markdown"
                  className="wb-inline-compact"
                />
              </div>
            </div>
          )}

          {/* AI Triage Card (if enabled / generated) */}
          {finding.aiTriage?.assessment && (
            <div className="p-4 rounded-xl bg-white/5 border border-white/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-md bg-white/20 text-zinc-300 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                    </svg>
                  </div>
                  <span className="text-xs font-semibold text-zinc-300">
                    AI Triage Analysis
                  </span>
                </div>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 border border-white/20">
                  Assessment: {finding.aiTriage.assessment.toUpperCase()}
                </span>
              </div>

              {finding.aiTriage.reasoning && (
                <p className="text-xs text-theme-text-secondary leading-relaxed">
                  {finding.aiTriage.reasoning}
                </p>
              )}

              {finding.aiTriage.suggestedFix && (
                <div className="space-y-1.5 pt-2">
                  <span className="text-[11px] font-semibold text-zinc-300">
                    Suggested Code Fix:
                  </span>
                  <div className="p-3 rounded-lg bg-[#0d1117] font-mono text-xs text-emerald-300 border border-white/20 overflow-x-auto">
                    <pre>
                      <code>{finding.aiTriage.suggestedFix}</code>
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Remediation Guide */}
          {finding.remediation && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider text-[10px]">
                Recommended Remediation
              </h4>
              <div className="text-xs text-theme-text-primary bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-xl leading-relaxed whitespace-pre-wrap">
                {finding.remediation}
              </div>
            </div>
          )}

          {/* Security Standards & Classification */}
          {((finding.cwe && finding.cwe.length > 0) ||
            (finding.owasp && finding.owasp.length > 0) ||
            finding.ruleId) && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-theme-text-secondary uppercase tracking-wider text-[10px]">
                Security Classifications
              </span>
              <div className="flex flex-wrap gap-2 text-xs">
                {finding.cwe?.map((cwe) => (
                  <span
                    key={cwe}
                    className="px-2.5 py-1 rounded-lg bg-theme-bg-secondary text-theme-text-secondary border border-theme-border-primary/40 font-mono text-[11px]"
                  >
                    {cwe}
                  </span>
                ))}
                {finding.owasp?.map((ow) => (
                  <span
                    key={ow}
                    className="px-2.5 py-1 rounded-lg bg-theme-bg-secondary text-theme-text-secondary border border-theme-border-primary/40 text-[11px]"
                  >
                    {ow}
                  </span>
                ))}
                {finding.ruleId && (
                  <span className="px-2.5 py-1 rounded-lg bg-theme-bg-secondary text-theme-text-muted border border-theme-border-primary/40 font-mono text-[11px]">
                    Rule: {finding.ruleId}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-theme-border-primary/40 bg-theme-bg-secondary/40 flex flex-wrap items-center justify-between gap-3">
          {isDismissed ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-theme-text-muted">
                Status: <strong className="text-theme-text-secondary">{finding.status}</strong>
              </span>
              <button
                onClick={handleReopen}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 transition-all"
              >
                Reopen Finding
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleResolve}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all flex items-center gap-1.5"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Mark Resolved
              </button>

              <button
                onClick={() => setShowDismissModal(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-theme-text-muted hover:text-theme-text-primary bg-theme-bg-tertiary hover:bg-theme-bg-tertiary/80 border border-theme-border-primary/40 transition-all"
              >
                Dismiss...
              </button>
            </div>
          )}

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium text-theme-text-secondary bg-theme-bg-secondary hover:bg-theme-bg-tertiary border border-theme-border-primary/50 transition-all"
          >
            Close
          </button>
        </div>

        {/* Dismiss Sub-Modal */}
        {showDismissModal && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-6 z-20">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-theme-bg-primary border border-theme-border-primary rounded-2xl p-5 w-full max-w-sm space-y-4 shadow-xl"
            >
              <h4 className="text-sm font-semibold text-theme-text-primary">
                Dismiss Finding
              </h4>
              <p className="text-xs text-theme-text-muted">
                Choose a reason to suppress this finding from active alerts:
              </p>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 text-theme-text-secondary cursor-pointer">
                  <input
                    type="radio"
                    name="reason"
                    value="false_positive"
                    checked={dismissReason === "false_positive"}
                    onChange={(e) => setDismissReason(e.target.value)}
                    className="radio radio-xs radio-warning"
                  />
                  <span>False Positive (not a real risk)</span>
                </label>
                <label className="flex items-center gap-2 text-theme-text-secondary cursor-pointer">
                  <input
                    type="radio"
                    name="reason"
                    value="acceptable_risk"
                    checked={dismissReason === "acceptable_risk"}
                    onChange={(e) => setDismissReason(e.target.value)}
                    className="radio radio-xs radio-warning"
                  />
                  <span>Acceptable Risk / Won't Fix</span>
                </label>
              </div>

              <textarea
                placeholder="Optional notes or rationale..."
                value={dismissNotes}
                onChange={(e) => setDismissNotes(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg bg-theme-bg-secondary border border-theme-border-primary/50 text-theme-text-primary focus:outline-none focus:border-orange-500/60"
                rows="2"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowDismissModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-theme-text-muted hover:text-theme-text-primary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDismissSubmit}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 shadow-sm"
                >
                  Confirm Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FindingDetail;
