import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SEVERITY_BADGES = {
  critical: {
    bg: "bg-red-500/10 text-red-400 border-red-500/25",
    dot: "bg-red-500",
    label: "Critical",
  },
  high: {
    bg: "bg-orange-500/10 text-orange-400 border-orange-500/25",
    dot: "bg-orange-500",
    label: "High",
  },
  medium: {
    bg: "bg-amber-500/10 text-amber-400 border-amber-500/25",
    dot: "bg-amber-500",
    label: "Medium",
  },
  low: {
    bg: "bg-blue-500/10 text-blue-400 border-blue-500/25",
    dot: "bg-blue-500",
    label: "Low",
  },
  info: {
    bg: "bg-zinc-500/10 text-zinc-400 border-zinc-500/25",
    dot: "bg-zinc-500",
    label: "Info",
  },
};

const FindingsList = ({ findings = [], onSelect, selectedId }) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'open' | 'dismissed'

  const filteredFindings = useMemo(() => {
    return findings.filter((f) => {
      // Status filter
      if (statusFilter === "open" && f.status !== "open") return false;
      if (statusFilter === "dismissed" && f.status === "open") return false;

      // Text search
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      const inTitle = f.title?.toLowerCase().includes(q);
      const inPath = f.filePath?.toLowerCase().includes(q);
      const inRule = f.ruleId?.toLowerCase().includes(q);
      const inDesc = f.description?.toLowerCase().includes(q);
      const inCwe = f.cwe?.some((c) => c.toLowerCase().includes(q));
      return inTitle || inPath || inRule || inDesc || inCwe;
    });
  }, [findings, search, statusFilter]);

  if (!findings || findings.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-theme-bg-secondary border border-theme-border-primary/40">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h3 className="text-base font-semibold text-theme-text-primary mb-1">
          No vulnerabilities found!
        </h3>
        <p className="text-xs text-theme-text-muted max-w-sm mx-auto">
          No security issues or critical warnings were discovered in this scan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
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
            className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-muted pointer-events-none"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search findings by title, file path, rule ID, CWE..."
            className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-theme-bg-secondary border border-theme-border-primary/50 text-theme-text-primary placeholder-theme-text-muted focus:outline-none focus:border-orange-500/60 transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-text-muted hover:text-theme-text-primary"
            >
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
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Status Filter Toggle */}
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-theme-bg-secondary border border-theme-border-primary/40 text-xs shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === "all"
                ? "bg-theme-bg-tertiary text-theme-text-primary shadow-xs"
                : "text-theme-text-muted hover:text-theme-text-secondary"
            }`}
          >
            All ({findings.length})
          </button>
          <button
            onClick={() => setStatusFilter("open")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === "open"
                ? "bg-theme-bg-tertiary text-theme-text-primary shadow-xs"
                : "text-theme-text-muted hover:text-theme-text-secondary"
            }`}
          >
            Open
          </button>
          <button
            onClick={() => setStatusFilter("dismissed")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === "dismissed"
                ? "bg-theme-bg-tertiary text-theme-text-primary shadow-xs"
                : "text-theme-text-muted hover:text-theme-text-secondary"
            }`}
          >
            Dismissed
          </button>
        </div>
      </div>

      {/* Findings List */}
      {filteredFindings.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-theme-bg-secondary border border-theme-border-primary/40">
          <p className="text-xs text-theme-text-muted">
            No findings match your search or filter criteria.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredFindings.map((finding) => {
            const sev = finding.severity || "info";
            const badge = SEVERITY_BADGES[sev] || SEVERITY_BADGES.info;
            const isSelected = selectedId === finding._id;
            const isDismissed = finding.status !== "open";

            return (
              <motion.div
                key={finding._id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => onSelect(finding)}
                className={`group p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-theme-bg-secondary border-orange-500/50 shadow-md ring-1 ring-orange-500/20"
                    : isDismissed
                    ? "bg-theme-bg-secondary/40 border-theme-border-primary/20 opacity-60 hover:opacity-100"
                    : "bg-theme-bg-secondary border-theme-border-primary/40 hover:border-theme-border-primary/80 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    {/* Top Row: Severity, Scanner, RuleId, Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badge.bg}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>

                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-theme-bg-tertiary text-theme-text-secondary border border-theme-border-primary/40">
                        {finding.scanner}
                      </span>

                      {finding.ruleId && (
                        <span className="text-[11px] font-mono text-theme-text-muted truncate max-w-[200px]">
                          {finding.ruleId}
                        </span>
                      )}

                      {/* AI Triage Badge */}
                      {finding.aiTriage?.assessment && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                            finding.aiTriage.assessment === "confirmed"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                              : finding.aiTriage.assessment === "disputed"
                              ? "bg-purple-500/10 text-purple-400 border-purple-500/25"
                              : "bg-zinc-500/10 text-zinc-400 border-zinc-500/25"
                          }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                          </svg>
                          AI: {finding.aiTriage.assessment}
                        </span>
                      )}

                      {isDismissed && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
                          {finding.status}
                        </span>
                      )}
                    </div>

                    {/* Finding Title */}
                    <h4 className="text-sm font-semibold text-theme-text-primary group-hover:text-orange-400 transition-colors line-clamp-1">
                      {finding.title}
                    </h4>

                    {/* File Path & Line */}
                    {finding.filePath && (
                      <div className="flex items-center gap-1.5 text-xs text-theme-text-muted font-mono truncate">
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
                          className="shrink-0 text-theme-text-muted"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                        <span className="truncate">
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
                    )}
                  </div>

                  {/* Arrow Indicator */}
                  <div className="shrink-0 text-theme-text-muted group-hover:text-orange-400 group-hover:translate-x-0.5 transition-all pt-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FindingsList;
