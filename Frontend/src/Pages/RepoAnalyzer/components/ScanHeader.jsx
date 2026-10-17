import { motion } from "framer-motion";

const ScanHeader = ({
  repo,
  scan,
  scanning,
  onStartScan,
  onCancelScan,
  onShowHistory,
}) => {
  const getStatusBadge = () => {
    if (scanning) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          Scanning...
        </span>
      );
    }

    if (!scan) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-500/10 text-theme-text-muted border border-zinc-500/20">
          Not Scanned
        </span>
      );
    }

    switch (scan.status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Scan Complete
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            Failed
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {scan.status}
          </span>
        );
    }
  };

  const formatDuration = (ms) => {
    if (!ms) return null;
    const seconds = Math.round(ms / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const rem = seconds % 60;
    return `${minutes}m ${rem}s`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 rounded-2xl bg-theme-bg-secondary border border-theme-border-primary/40 shadow-sm mb-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Repo & Scan Info */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-semibold text-theme-text-primary tracking-tight flex items-center gap-2">
              <span>{repo?.name || "Repository"}</span>
              {repo?.isPrivate && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-theme-bg-tertiary text-theme-text-muted border border-theme-border-primary/50">
                  Private
                </span>
              )}
            </h2>
            {getStatusBadge()}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-theme-text-muted">
            {repo?.defaultBranch && (
              <span className="inline-flex items-center gap-1 bg-theme-bg-tertiary/60 px-2 py-0.5 rounded text-theme-text-secondary border border-theme-border-primary/30">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="6" x2="6" y1="3" y2="15" />
                  <circle cx="18" cy="6" r="3" />
                  <circle cx="6" cy="18" r="3" />
                  <path d="M18 9a9 9 0 0 1-9 9" />
                </svg>
                {repo.defaultBranch}
              </span>
            )}

            {scan?.completedAt && (
              <span>Last scanned: {formatDate(scan.completedAt)}</span>
            )}

            {scan?.durationMs && (
              <span>Duration: {formatDuration(scan.durationMs)}</span>
            )}

            {scan?.commitSha && (
              <span className="font-mono bg-theme-bg-tertiary/60 px-1.5 py-0.5 rounded text-theme-text-muted">
                {scan.commitSha.substring(0, 7)}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onShowHistory}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-theme-text-secondary bg-theme-bg-tertiary hover:bg-theme-bg-tertiary/80 hover:text-theme-text-primary border border-theme-border-primary/50 transition-all flex items-center gap-1.5"
            title="View scan history"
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
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 14 14" />
            </svg>
            History
          </button>

          {scanning ? (
            <button
              onClick={onCancelScan}
              className="px-4 py-2 rounded-xl text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all flex items-center gap-1.5"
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
                <line x1="18" x2="6" y1="6" y2="18" />
                <line x1="6" x2="18" y1="6" y2="18" />
              </svg>
              Cancel Scan
            </button>
          ) : (
            <button
              onClick={onStartScan}
              className="px-4 py-2 rounded-xl text-xs font-medium text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/20 active:scale-[0.98] transition-all flex items-center gap-1.5"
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
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Run Scan
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ScanHeader;
