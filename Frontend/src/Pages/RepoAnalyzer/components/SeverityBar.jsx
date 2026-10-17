import { motion } from "framer-motion";

const SEVERITY_CONFIG = {
  critical: {
    label: "Critical",
    color: "bg-red-500",
    textColor: "text-red-400",
    badgeBg: "bg-red-500/10",
    border: "border-red-500/25",
    hoverBorder: "hover:border-red-500/40",
  },
  high: {
    label: "High",
    color: "bg-orange-500",
    textColor: "text-orange-400",
    badgeBg: "bg-orange-500/10",
    border: "border-orange-500/25",
    hoverBorder: "hover:border-orange-500/40",
  },
  medium: {
    label: "Medium",
    color: "bg-amber-500",
    textColor: "text-amber-400",
    badgeBg: "bg-amber-500/10",
    border: "border-amber-500/25",
    hoverBorder: "hover:border-amber-500/40",
  },
  low: {
    label: "Low",
    color: "bg-blue-500",
    textColor: "text-blue-400",
    badgeBg: "bg-blue-500/10",
    border: "border-blue-500/25",
    hoverBorder: "hover:border-blue-500/40",
  },
  info: {
    label: "Info",
    color: "bg-zinc-500",
    textColor: "text-zinc-400",
    badgeBg: "bg-zinc-500/10",
    border: "border-zinc-500/25",
    hoverBorder: "hover:border-zinc-500/40",
  },
};

const TOOL_LABELS = {
  semgrep: "Semgrep SAST",
  gitleaks: "Gitleaks Secrets",
  eslint: "ESLint Security",
  "osv-scanner": "OSV Dependencies",
};

const SeverityBar = ({
  summary = {},
  activeFilters = { severity: null, scanner: null },
  onFilterChange,
  toolResults = [],
}) => {
  const total = summary?.total || 0;

  const handleSeverityClick = (sev) => {
    onFilterChange({
      ...activeFilters,
      severity: activeFilters.severity === sev ? null : sev,
    });
  };

  const handleScannerClick = (scanner) => {
    onFilterChange({
      ...activeFilters,
      scanner: activeFilters.scanner === scanner ? null : scanner,
    });
  };

  const handleClearFilters = () => {
    onFilterChange({ severity: null, scanner: null });
  };

  const hasActiveFilters = activeFilters.severity || activeFilters.scanner;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 rounded-2xl bg-theme-bg-secondary border border-theme-border-primary/40 shadow-sm mb-6 space-y-4"
    >
      {/* Top row: Summary counts + Clear Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-theme-text-primary">
            Findings Overview
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-theme-bg-tertiary text-theme-text-secondary border border-theme-border-primary/40">
            {total} total
          </span>
        </div>

        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="text-xs text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1 transition-colors"
          >
            <span>Reset filters</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Visual Proportional Progress Bar */}
      {total > 0 && (
        <div className="h-2.5 w-full bg-theme-bg-tertiary rounded-full overflow-hidden flex gap-0.5 p-0.5">
          {["critical", "high", "medium", "low", "info"].map((sev) => {
            const count = summary[sev] || 0;
            if (count === 0) return null;
            const pct = Math.max((count / total) * 100, 2);
            return (
              <div
                key={sev}
                style={{ width: `${pct}%` }}
                className={`${SEVERITY_CONFIG[sev].color} rounded-sm transition-all duration-300`}
                title={`${SEVERITY_CONFIG[sev].label}: ${count}`}
              />
            );
          })}
        </div>
      )}

      {/* Severity Filter Badges */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          onClick={() => handleSeverityClick(null)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
            !activeFilters.severity
              ? "bg-theme-bg-tertiary text-theme-text-primary border-theme-border-primary shadow-sm"
              : "bg-transparent text-theme-text-muted border-theme-border-primary/30 hover:text-theme-text-secondary hover:border-theme-border-primary/60"
          }`}
        >
          All Severities ({total})
        </button>

        {Object.entries(SEVERITY_CONFIG).map(([sev, cfg]) => {
          const count = summary[sev] || 0;
          const isSelected = activeFilters.severity === sev;

          return (
            <button
              key={sev}
              onClick={() => handleSeverityClick(sev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                isSelected
                  ? `${cfg.badgeBg} ${cfg.textColor} ${cfg.border} ring-1 ring-${sev === "critical" ? "red" : sev === "high" ? "orange" : sev === "medium" ? "amber" : "blue"}-500/30`
                  : `bg-theme-bg-tertiary/40 text-theme-text-secondary border-theme-border-primary/30 hover:border-theme-border-primary/70`
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${cfg.color}`} />
              <span>{cfg.label}</span>
              <span className="opacity-70 font-mono">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Scanner Tool breakdown pills */}
      {toolResults && toolResults.length > 0 && (
        <div className="pt-2 border-t border-theme-border-primary/20 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-theme-text-muted mr-1 font-medium text-[11px] uppercase tracking-wider">
            Scanners:
          </span>
          {toolResults.map((t) => {
            const isSelected = activeFilters.scanner === t.tool;
            const label = TOOL_LABELS[t.tool] || t.tool;

            return (
              <button
                key={t.tool}
                onClick={() => handleScannerClick(t.tool)}
                className={`px-2.5 py-1 rounded-lg border text-xs flex items-center gap-1.5 transition-all ${
                  isSelected
                    ? "bg-orange-500/10 text-orange-400 border-orange-500/30 ring-1 ring-orange-500/20 font-medium"
                    : "bg-theme-bg-tertiary/50 text-theme-text-secondary border-theme-border-primary/30 hover:border-theme-border-primary/60"
                }`}
              >
                {t.status === "completed" ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                ) : t.status === "failed" ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                )}
                <span>{label}</span>
                <span className="opacity-60 font-mono">
                  ({t.findingCount ?? 0})
                </span>
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default SeverityBar;
