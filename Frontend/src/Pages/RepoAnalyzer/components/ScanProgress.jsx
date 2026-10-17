import { motion } from "framer-motion";

const STAGES = [
  { key: "preparing", label: "Repository Fetch", desc: "Downloading archive via GitHub API" },
  { key: "detecting", label: "Tech Detection", desc: "Identifying languages & frameworks" },
  { key: "scanning", label: "Static Analysis", desc: "Running deterministic security scanners" },
  { key: "normalizing", label: "Normalization", desc: "Deduplicating findings across tools" },
  { key: "triaging", label: "AI Triage", desc: "Contextual assessment of findings" },
  { key: "persisting", label: "Persisting", desc: "Finalizing and indexing report" },
];

const TOOL_NAMES = {
  semgrep: "Semgrep SAST",
  gitleaks: "Gitleaks Secrets",
  eslint: "ESLint Security",
  "osv-scanner": "OSV Dependencies",
};

const ScanProgress = ({ progress, onCancel }) => {
  if (!progress) return null;

  const getStageStatus = (stageKey) => {
    const stage = progress.stages?.find((s) => s.name === stageKey);
    if (!stage) return "pending";
    return stage.status;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="p-6 rounded-2xl bg-theme-bg-secondary border border-orange-500/30 shadow-lg mb-6 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
            <svg
              className="animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-theme-text-primary">
              Security Scan in Progress...
            </h3>
            <p className="text-xs text-theme-text-muted">
              Analyzing repository for vulnerabilities and sensitive secrets
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            onClick={onCancel}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all flex items-center gap-1.5"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Cancel
          </button>
        )}
      </div>

      {/* 6 Stage Timeline Steps */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {STAGES.map((step, idx) => {
          const status = getStageStatus(step.key);
          const isDone = status === "completed";
          const isRunning = status === "in_progress";
          const isFailed = status === "failed";

          return (
            <div
              key={step.key}
              className={`p-3 rounded-xl border transition-all text-xs space-y-1.5 ${
                isRunning
                  ? "bg-orange-500/10 border-orange-500/40 ring-1 ring-orange-500/20"
                  : isDone
                  ? "bg-theme-bg-tertiary/40 border-emerald-500/30 text-theme-text-secondary"
                  : isFailed
                  ? "bg-red-500/10 border-red-500/40 text-red-400"
                  : "bg-theme-bg-tertiary/20 border-theme-border-primary/20 text-theme-text-muted opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-theme-text-muted">
                  0{idx + 1}
                </span>
                {isDone ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-emerald-400"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : isRunning ? (
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping" />
                ) : isFailed ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-red-400"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-theme-border-primary" />
                )}
              </div>

              <div className="font-semibold text-theme-text-primary truncate">
                {step.label}
              </div>
              <p className="text-[10px] text-theme-text-muted line-clamp-2 leading-tight">
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tool Progress / Active Scanner status */}
      {progress.toolResults && progress.toolResults.length > 0 && (
        <div className="pt-2 border-t border-theme-border-primary/20">
          <span className="text-[11px] font-semibold text-theme-text-secondary uppercase tracking-wider block mb-2">
            Tool Status
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {progress.toolResults.map((t) => (
              <div
                key={t.tool}
                className="p-2.5 rounded-lg bg-theme-bg-tertiary/40 border border-theme-border-primary/30 flex items-center justify-between text-xs"
              >
                <span className="font-medium text-theme-text-primary">
                  {TOOL_NAMES[t.tool] || t.tool}
                </span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-md ${
                    t.status === "completed"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : t.status === "running"
                      ? "bg-orange-500/10 text-orange-400 animate-pulse"
                      : t.status === "failed"
                      ? "bg-red-500/10 text-red-400"
                      : "bg-zinc-500/10 text-zinc-400"
                  }`}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detected languages / frameworks if present */}
      {(progress.languages?.length > 0 || progress.frameworks?.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-theme-text-muted text-[11px]">Detected:</span>
          {progress.languages?.map((lang) => (
            <span
              key={lang}
              className="px-2 py-0.5 rounded bg-theme-bg-tertiary text-theme-text-secondary border border-theme-border-primary/40 font-mono text-[11px]"
            >
              {lang}
            </span>
          ))}
          {progress.frameworks?.map((fw) => (
            <span
              key={fw}
              className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 text-[11px]"
            >
              {fw}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default ScanProgress;
