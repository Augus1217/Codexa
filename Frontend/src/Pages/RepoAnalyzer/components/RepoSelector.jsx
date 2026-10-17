import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const RepoSelector = ({ repositories, selected, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = repositories.filter(
    (r) =>
      r.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.owner?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative mb-4" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full max-w-md flex items-center gap-3 px-4 py-2.5 rounded-xl bg-theme-bg-secondary border border-theme-border-subtle hover:border-theme-border-primary/10 transition-all duration-200 group"
      >
        {/* GitHub icon */}
        <div className="w-8 h-8 rounded-lg bg-theme-bg-tertiary flex items-center justify-center shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-theme-text-secondary">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
          </svg>
        </div>

        <div className="flex-1 text-left min-w-0">
          <div className="text-sm font-medium text-theme-text-primary truncate">
            {selected ? `${selected.owner}/${selected.name}` : "Select repository"}
          </div>
          {selected?.defaultBranch && (
            <div className="text-xs text-theme-text-muted truncate">{selected.defaultBranch}</div>
          )}
        </div>

        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={`text-theme-text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 w-full max-w-md bg-theme-bg-secondary border border-theme-border-subtle rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Search */}
            <div className="p-2 border-b border-theme-border-subtle">
              <input
                type="text"
                placeholder="Search repositories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-theme-bg-tertiary border border-theme-border-subtle rounded-lg text-theme-text-primary placeholder-theme-text-muted focus:outline-none focus:border-theme-text-muted/30 transition-colors"
                autoFocus
              />
            </div>

            {/* List */}
            <div className="max-h-64 overflow-y-auto custom-scrollbar">
              {filtered.length === 0 ? (
                <div className="px-4 py-6 text-sm text-theme-text-muted text-center">
                  No repositories found
                </div>
              ) : (
                filtered.map((repo) => (
                  <button
                    key={repo._id}
                    onClick={() => {
                      onSelect(repo);
                      setOpen(false);
                      setSearch("");
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-theme-bg-tertiary transition-colors ${
                      selected?._id === repo._id ? "bg-theme-bg-tertiary" : ""
                    }`}
                  >
                    <div className="w-7 h-7 rounded-md bg-theme-bg-elevated flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-theme-text-muted">
                        <path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-theme-text-primary truncate">
                        {repo.owner}/{repo.name}
                      </div>
                      <div className="text-xs text-theme-text-muted truncate">
                        {repo.defaultBranch || "main"}
                        {repo.lastScan && ` · Last scan ${timeAgo(repo.lastScan.lastScanAt)}`}
                      </div>
                    </div>
                    {selected?._id === repo._id && (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-orange-400">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default RepoSelector;
