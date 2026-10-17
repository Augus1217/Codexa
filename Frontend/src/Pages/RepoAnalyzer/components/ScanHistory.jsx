import { motion } from "framer-motion";

const ScanHistory = ({ scans = [], onClose, onSelectScan }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDuration = (ms) => {
    if (!ms) return "-";
    const seconds = Math.round(ms / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const rem = seconds % 60;
    return `${minutes}m ${rem}s`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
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
        className="relative w-full max-w-xl bg-theme-bg-primary border-l border-theme-border-primary/50 shadow-2xl flex flex-col h-full z-10"
      >
        {/* Header */}
        <div className="p-5 border-b border-theme-border-primary/40 flex items-center justify-between bg-theme-bg-secondary/40">
          <div>
            <h3 className="text-base font-semibold text-theme-text-primary">
              Scan History
            </h3>
            <p className="text-xs text-theme-text-muted">
              Past vulnerability scans for this repository
            </p>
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

        {/* Scans list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {scans.length === 0 ? (
            <div className="text-center py-12 text-theme-text-muted text-xs">
              No previous scans recorded for this repository.
            </div>
          ) : (
            scans.map((scan) => {
              const summary = scan.summary || {};
              const isCompleted = scan.status === "completed";

              return (
                <div
                  key={scan._id}
                  onClick={() => onSelectScan(scan)}
                  className="p-4 rounded-xl bg-theme-bg-secondary border border-theme-border-primary/40 hover:border-orange-500/40 hover:shadow-sm transition-all cursor-pointer space-y-2.5 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          scan.status === "completed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : scan.status === "failed"
                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                            : "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20"
                        }`}
                      >
                        {scan.status}
                      </span>

                      {scan.branch && (
                        <span className="text-xs font-mono text-theme-text-secondary">
                          {scan.branch}
                        </span>
                      )}

                      {scan.commitSha && (
                        <span className="text-[11px] font-mono text-theme-text-muted">
                          {scan.commitSha.substring(0, 7)}
                        </span>
                      )}
                    </div>

                    <span className="text-xs text-theme-text-muted">
                      {formatDuration(scan.durationMs)}
                    </span>
                  </div>

                  {/* Findings breakdown */}
                  {isCompleted && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-theme-text-muted">Findings:</span>
                      <span className="font-semibold text-theme-text-primary">
                        {summary.total || 0}
                      </span>
                      {summary.critical > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 text-[10px] font-semibold">
                          {summary.critical} crit
                        </span>
                      )}
                      {summary.high > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 text-[10px] font-semibold">
                          {summary.high} high
                        </span>
                      )}
                      {summary.medium > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-semibold">
                          {summary.medium} med
                        </span>
                      )}
                    </div>
                  )}

                  {/* Date & CTA */}
                  <div className="flex items-center justify-between text-[11px] text-theme-text-muted pt-1 border-t border-theme-border-primary/20">
                    <span>{formatDate(scan.createdAt || scan.startedAt)}</span>
                    <span className="text-orange-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 font-medium">
                      Inspect
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-theme-border-primary/40 bg-theme-bg-secondary/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium text-theme-text-secondary bg-theme-bg-secondary hover:bg-theme-bg-tertiary border border-theme-border-primary/50 transition-all"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ScanHistory;
