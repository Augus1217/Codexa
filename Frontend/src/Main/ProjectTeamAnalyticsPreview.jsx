import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Activity,
  GitCommitHorizontal,
  GitPullRequest,
  Pause,
  Play,
  Users,
  Code2,
} from "lucide-react";

const VIEWS = [
  { id: "commits", label: "Commits", shortLabel: "Commits", icon: GitCommitHorizontal },
  { id: "prs", label: "Pull Requests", shortLabel: "PRs", icon: GitPullRequest },
  { id: "team", label: "Team Flow", shortLabel: "Team", icon: Users },
  { id: "stack", label: "Stack & Feed", shortLabel: "Stack", icon: Code2 },
];

const VIEW_CYCLE_MS = 4200;

// Real repository metrics modeled from ProjectDashboard.jsx & TeamAnalytics.jsx
const COMMIT_SERIES = [
  { label: "Dec 22", value: 1 },
  { label: "Dec 23", value: 2 },
  { label: "Dec 24", value: 0 },
  { label: "Dec 25", value: 3 },
  { label: "Dec 26", value: 2 },
  { label: "Dec 27", value: 5 },
  { label: "Dec 28", value: 3 },
  { label: "Dec 29", value: 6 },
  { label: "Dec 30", value: 4 },
  { label: "Dec 31", value: 5 },
];

const PR_TREND = [1, 1, 2, 1, 3, 2, 2, 4, 3, 2];

const PR_DONUT = [
  { label: "Merged", value: 22, pct: 81.5, color: "#ffffff" },
  { label: "Open", value: 4, pct: 14.8, color: "rgba(255,255,255,0.45)" },
  { label: "Closed", value: 1, pct: 3.7, color: "rgba(255,255,255,0.18)" },
];

const ISSUE_AREA = {
  Feature: [2, 3, 2, 4, 3, 5, 4, 6],
  Task: [3, 2, 4, 3, 5, 4, 5, 4],
  Problem: [1, 2, 1, 1, 2, 1, 1, 2],
};

const COMPLETION_RATES = [
  { name: "Vineet C.", rate: 94, ratio: "16/17" },
  { name: "Aarav S.", rate: 86, ratio: "12/14" },
  { name: "Riya K.", rate: 80, ratio: "8/10" },
];

const ASSIGNMENT_SPLIT = [
  { name: "W1", self: 5, leader: 3 },
  { name: "W2", self: 7, leader: 4 },
  { name: "W3", self: 6, leader: 5 },
  { name: "W4", self: 9, leader: 4 },
];

const LANGUAGES = [
  { name: "JavaScript", pct: 55.2, size: "239.3 KB", opacity: 1 },
  { name: "HTML", pct: 25.1, size: "108.4 KB", opacity: 0.68 },
  { name: "CSS", pct: 15.4, size: "66.4 KB", opacity: 0.44 },
  { name: "Other", pct: 4.3, size: "18.6 KB", opacity: 0.25 },
];

const FRAMEWORKS = ["React", "Tailwind CSS", "Node.js", "Express", "Vite"];

const FEED_ITEMS = [
  {
    id: "2f73",
    title: "Add JWT authentication support to the API",
    meta: "IN PROGRESS · #2f73",
    time: "Active",
  },
  {
    id: "1c3b",
    title: "Add Project Manager Feature",
    meta: "IN PROGRESS · #1c3b",
    time: "Active",
  },
  {
    id: "2D133C7",
    title: "feat(ui,redis): monochrome redesign & GlowTabBar",
    meta: "VINEET CHANDEL · 2D133C7",
    time: "14h ago",
  },
];

function buildSmoothPath(points, width, height, padX = 8, padY = 12) {
  const maxVal = Math.max(...points, 1);
  const stepX = (width - padX * 2) / Math.max(points.length - 1, 1);
  const coords = points.map((v, i) => ({
    x: padX + i * stepX,
    y: height - padY - (v / maxVal) * (height - padY * 2),
  }));

  let line = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const cx = (prev.x + curr.x) / 2;
    line += ` C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }

  const last = coords[coords.length - 1];
  const area = `${line} L ${last.x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;
  return { line, area, coords };
}

function buildStackedAreaPaths(seriesMap, keys, width, height, padX = 4, padY = 8) {
  const len = seriesMap[keys[0]].length;
  const totals = Array.from({ length: len }, (_, i) =>
    keys.reduce((sum, k) => sum + seriesMap[k][i], 0)
  );
  const maxVal = Math.max(...totals, 1);
  const stepX = (width - padX * 2) / Math.max(len - 1, 1);

  const running = new Array(len).fill(0);
  return keys.map((key) => {
    const lower = running.map((v, i) => ({
      x: padX + i * stepX,
      y: height - padY - (v / maxVal) * (height - padY * 2),
    }));
    const upper = seriesMap[key].map((v, i) => {
      running[i] += v;
      return {
        x: padX + i * stepX,
        y: height - padY - (running[i] / maxVal) * (height - padY * 2),
      };
    });

    const topLine = upper
      .map((p, i) => {
        if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
        const prev = upper[i - 1];
        const cx = (prev.x + p.x) / 2;
        return `C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(" ");

    const bottomLine = [...lower]
      .reverse()
      .map((p, i) => {
        if (i === 0) return `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
        const prev = lower[lower.length - i];
        const cx = (prev.x + p.x) / 2;
        return `C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(" ");

    return { key, topLine, areaPath: `${topLine} ${bottomLine} Z` };
  });
}

const KpiTile = ({ label, value, sub }) => (
  <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] px-3 py-2.5 min-w-0">
    <p className="text-[9px] font-mono uppercase tracking-[0.14em] text-zinc-500 truncate">
      {label}
    </p>
    <p className="mt-1 text-base sm:text-lg font-bold tracking-tight text-white tabular-nums leading-none truncate">
      {value}
      {sub && (
        <span className="ml-1 text-[10px] font-normal text-zinc-500">{sub}</span>
      )}
    </p>
  </div>
);

const ProjectTeamAnalyticsPreview = () => {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const commitGeom = useMemo(
    () => buildSmoothPath(COMMIT_SERIES.map((d) => d.value), 260, 108, 8, 12),
    []
  );
  const prGeom = useMemo(
    () => buildSmoothPath(PR_TREND, 220, 88, 6, 10),
    []
  );
  const areaLayers = useMemo(
    () => buildStackedAreaPaths(ISSUE_AREA, ["Problem", "Task", "Feature"], 280, 96, 4, 8),
    []
  );
  const donutSegments = useMemo(() => {
    let offset = 0;
    return PR_DONUT.map((seg) => {
      const item = { ...seg, start: offset };
      offset += seg.pct;
      return item;
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event) => setPrefersReducedMotion(event.matches);
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => setIsInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const shouldCycle = !prefersReducedMotion && !isPaused && !isHovered && isInView;

  useEffect(() => {
    if (!shouldCycle) return undefined;
    const id = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % VIEWS.length);
    }, VIEW_CYCLE_MS);
    return () => window.clearTimeout(id);
  }, [shouldCycle, activeIdx]);

  const activeView = VIEWS[activeIdx];
  const areaGradId = `${uid}-commit-grad`;
  const peakPoint = commitGeom.coords[7]; // Dec 29 · 6 commits

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`pta-root ${isPaused ? "pta-paused " : ""}relative w-full h-full min-h-[370px] sm:min-h-[410px] rounded-2xl bg-[#070709] border border-white/[0.08] overflow-hidden flex flex-col justify-between p-4 sm:p-5 select-none`}
      role="region"
      aria-label="Project and Team Analytics animated showcase"
    >
      {/* Subtle monochrome grid background (zero blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.032)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.032)_1px,transparent_1px)] bg-[size:28px_28px]"
      />

      {/* Top HUD */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
        <div className="inline-flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full bg-white shrink-0 ${
              shouldCycle ? "pta-live-dot" : "opacity-60"
            }`}
          />
          <span className="text-[11px] font-mono text-zinc-400 truncate">
            Vineet-Chandel/Code-Sarthi
          </span>
        </div>

        <div className="inline-flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono tabular-nums text-zinc-500">
            {String(activeIdx + 1).padStart(2, "0")} / {String(VIEWS.length).padStart(2, "0")}
          </span>
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-pressed={isPaused}
              aria-label={isPaused ? "Resume analytics animation" : "Pause analytics animation"}
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white/[0.07] text-zinc-200 hover:bg-white/[0.15] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              {isPaused ? <Play className="w-2.5 h-2.5 ml-0.5" /> : <Pause className="w-2.5 h-2.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Animated Analytics Canvas */}
      <div key={activeView.id} className="pta-stage relative z-10 flex-1 py-4 flex flex-col justify-center gap-3.5 min-h-[250px]">
        {activeView.id === "commits" && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <KpiTile label="Total Commits" value="92" />
              <KpiTile label="Average" value="0.7" sub="/day" />
              <KpiTile label="Most Active" value="Sep 25" sub="(6)" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-3">
              {/* Commit Activity Trend (Line) */}
              <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-medium text-zinc-300">Commit Activity Trend</span>
                  <span className="text-[9px] font-mono text-zinc-500">Last 10 days</span>
                </div>
                <svg viewBox="0 0 260 108" className="w-full h-[96px] overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                    </linearGradient>
                  </defs>
                  {[24, 52, 80].map((y) => (
                    <line key={y} x1="8" x2="252" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  ))}
                  <path d={commitGeom.area} fill={`url(#${areaGradId})`} className="pta-fade-in" />
                  <path
                    d={commitGeom.line}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={2}
                    strokeLinecap="round"
                    pathLength={100}
                    className="pta-line-draw"
                  />
                  {/* Active peak marker */}
                  <line
                    x1={peakPoint.x}
                    x2={peakPoint.x}
                    y1={12}
                    y2={96}
                    stroke="rgba(255,255,255,0.2)"
                    strokeDasharray="2 2"
                    className="pta-fade-delay"
                  />
                  <circle cx={peakPoint.x} cy={peakPoint.y} r={3.5} fill="#ffffff" className="pta-pop-in" />
                  <g className="pta-pop-in">
                    <rect x={peakPoint.x - 42} y={peakPoint.y - 22} width="54" height="16" rx="4" fill="#181a20" stroke="rgba(255,255,255,0.22)" strokeWidth="0.75" />
                    <text x={peakPoint.x - 15} y={peakPoint.y - 11.5} textAnchor="middle" fill="#ffffff" fontSize="8" fontFamily="monospace">
                      6 commits
                    </text>
                  </g>
                </svg>
              </div>

              {/* Commits per Day (Bar) */}
              <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-medium text-zinc-300">Commits per Day</span>
                  <span className="text-[9px] font-mono text-zinc-500">Bar</span>
                </div>
                <div className="h-[96px] flex items-end justify-between gap-1.5 pt-2">
                  {COMMIT_SERIES.map((d, idx) => {
                    const ratio = Math.max(0.08, d.value / 6);
                    return (
                      <div key={d.label} className="flex-1 h-full flex items-end">
                        <div
                          className="pta-bar-rise w-full rounded-t-sm"
                          style={{
                            height: `${(ratio * 100).toFixed(0)}%`,
                            backgroundColor: d.value >= 5 ? "#ffffff" : "rgba(255,255,255,0.38)",
                            animationDelay: `${idx * 45}ms`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Contributor Code Changes Strip */}
            <div className="rounded-xl bg-[#101115] border border-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-medium text-zinc-300">Code Changes</span>
                <div className="flex items-center gap-2.5 mt-0.5 text-[10px] font-mono tabular-nums">
                  <span className="text-white">+2,700</span>
                  <span className="text-zinc-500">-750</span>
                  <span className="text-zinc-300">Net +1,950</span>
                </div>
              </div>
              <div className="flex items-center gap-1 w-28 sm:w-36 h-2 rounded-full bg-white/[0.06] overflow-hidden shrink-0">
                <div className="pta-bar-grow h-full bg-white rounded-full" style={{ width: "78%" }} />
                <div className="pta-bar-grow h-full bg-white/35 rounded-full" style={{ width: "22%", animationDelay: "180ms" }} />
              </div>
            </div>
          </>
        )}

        {activeView.id === "prs" && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <KpiTile label="Total PRs" value="27" />
              <KpiTile label="Merged" value="22" sub="81%" />
              <KpiTile label="Avg Merge" value="1.2d" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.25fr] gap-3">
              {/* PR Status Distribution Donut */}
              <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3 flex items-center gap-3">
                <div className="relative w-[96px] h-[96px] shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" />
                    {donutSegments.map((seg, idx) => (
                      <circle
                        key={seg.label}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="9"
                        strokeLinecap="round"
                        pathLength={100}
                        strokeDasharray={`${Math.max(1.5, seg.pct - 3.5)} 100`}
                        strokeDashoffset={-seg.start}
                        className="pta-ring-draw"
                        style={{ animationDelay: `${idx * 120}ms` }}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-sm font-bold text-white tabular-nums leading-none">27</span>
                    <span className="text-[8px] font-mono uppercase tracking-wider text-zinc-500 mt-0.5">PRs</span>
                  </div>
                </div>
                <div className="space-y-1.5 min-w-0">
                  {PR_DONUT.map((seg) => (
                    <div key={seg.label} className="flex items-center gap-2 text-[10px]">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                      <span className="text-zinc-400 truncate">{seg.label}</span>
                      <span className="ml-auto font-mono tabular-nums text-white">{seg.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* PR Trend Line */}
              <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-medium text-zinc-300">PR Trend & Reviews</span>
                  <span className="text-[9px] font-mono text-zinc-500">48 reviews</span>
                </div>
                <svg viewBox="0 0 220 88" className="w-full h-[86px] overflow-visible" aria-hidden="true">
                  {[22, 46, 70].map((y) => (
                    <line key={y} x1="6" x2="214" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  ))}
                  <path
                    d={prGeom.line}
                    fill="none"
                    stroke="rgba(255,255,255,0.88)"
                    strokeWidth={2}
                    strokeLinecap="round"
                    pathLength={100}
                    className="pta-line-draw"
                  />
                  {prGeom.coords.map((pt, i) => (
                    <circle
                      key={i}
                      cx={pt.x}
                      cy={pt.y}
                      r={i === 7 ? 3.2 : 2}
                      fill={i === 7 ? "#ffffff" : "rgba(255,255,255,0.5)"}
                      className="pta-pop-in"
                      style={{ animationDelay: `${i * 55}ms` }}
                    />
                  ))}
                </svg>
              </div>
            </div>

            <div className="rounded-xl bg-[#101115] border border-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-medium text-zinc-300 truncate">Contributor PR Ranking</span>
                <span className="text-[9px] font-mono text-zinc-500 shrink-0">+245 / -85 avg</span>
              </div>
              <div className="w-28 sm:w-36 h-2 rounded-full bg-white/[0.06] overflow-hidden shrink-0">
                <div className="pta-bar-grow h-full bg-white rounded-full" style={{ width: "86%" }} />
              </div>
            </div>
          </>
        )}

        {activeView.id === "team" && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <KpiTile label="Completion" value="88%" />
              <KpiTile label="Self-Claimed" value="62%" />
              <KpiTile label="Idle Alerts" value="0" />
            </div>

            {/* Issues Raised Over Time (Stacked Area) */}
            <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-medium text-zinc-300">Issues Raised Over Time</span>
                <div className="flex items-center gap-2.5 text-[9px] font-mono text-zinc-500">
                  <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-white" />Feature</span>
                  <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-white/50" />Task</span>
                  <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-white/25" />Problem</span>
                </div>
              </div>
              <svg viewBox="0 0 280 96" className="w-full h-[84px] overflow-visible" aria-hidden="true">
                {[22, 48, 74].map((y) => (
                  <line key={y} x1="4" x2="276" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                ))}
                {areaLayers.map((layer, idx) => (
                  <g key={layer.key} className="pta-fade-in" style={{ animationDelay: `${idx * 120}ms` }}>
                    <path
                      d={layer.areaPath}
                      fill={
                        layer.key === "Feature"
                          ? "rgba(255,255,255,0.22)"
                          : layer.key === "Task"
                          ? "rgba(255,255,255,0.12)"
                          : "rgba(255,255,255,0.06)"
                      }
                    />
                    <path
                      d={layer.topLine}
                      fill="none"
                      stroke={
                        layer.key === "Feature"
                          ? "#ffffff"
                          : layer.key === "Task"
                          ? "rgba(255,255,255,0.58)"
                          : "rgba(255,255,255,0.3)"
                      }
                      strokeWidth={1.6}
                      pathLength={100}
                      className="pta-line-draw"
                      style={{ animationDelay: `${idx * 120}ms` }}
                    />
                  </g>
                ))}
              </svg>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Completion Rate Per Member */}
              <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3 space-y-2">
                <span className="text-[10px] font-medium text-zinc-300 block">Completion Rate</span>
                {COMPLETION_RATES.map((m, idx) => (
                  <div key={m.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[9.5px] font-mono">
                      <span className="text-zinc-300">{m.name}</span>
                      <span className="text-zinc-500 tabular-nums">{m.rate}% ({m.ratio})</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="pta-bar-grow h-full bg-white rounded-full"
                        style={{ width: `${m.rate}%`, animationDelay: `${idx * 100}ms` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Self-Claimed vs Leader-Assigned */}
              <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-medium text-zinc-300">Assignment Split</span>
                  <span className="text-[9px] font-mono text-zinc-500">Self / Lead</span>
                </div>
                <div className="h-[72px] flex items-end justify-around gap-3 pt-1">
                  {ASSIGNMENT_SPLIT.map((w, idx) => {
                    const max = 14;
                    const selfH = (w.self / max) * 100;
                    const leadH = (w.leader / max) * 100;
                    return (
                      <div key={w.name} className="flex flex-col items-center gap-1 h-full flex-1">
                        <div className="w-full max-w-[24px] flex-1 flex flex-col justify-end">
                          <div
                            className="pta-bar-rise w-full bg-white/35 rounded-t-sm"
                            style={{ height: `${leadH.toFixed(0)}%`, animationDelay: `${idx * 80 + 90}ms` }}
                          />
                          <div
                            className="pta-bar-rise w-full bg-white"
                            style={{ height: `${selfH.toFixed(0)}%`, animationDelay: `${idx * 80}ms` }}
                          />
                        </div>
                        <span className="text-[8.5px] font-mono text-zinc-500">{w.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {activeView.id === "stack" && (
          <>
            {/* Language Distribution */}
            <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-zinc-300">Language Distribution</span>
                <span className="text-[9px] font-mono text-zinc-500">Recognized Stack</span>
              </div>
              <div className="space-y-2">
                {LANGUAGES.map((lang, idx) => (
                  <div key={lang.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-medium text-zinc-200">{lang.name}</span>
                      <span className="font-mono text-zinc-500 tabular-nums">
                        {lang.pct}% · {lang.size}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="pta-bar-grow h-full rounded-full"
                        style={{
                          width: `${lang.pct}%`,
                          backgroundColor: `rgba(255,255,255,${lang.opacity})`,
                          animationDelay: `${idx * 90}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recognized Technologies */}
            <div className="flex flex-wrap gap-1.5">
              {FRAMEWORKS.map((fw, idx) => (
                <span
                  key={fw}
                  className="pta-pop-in px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.08] text-[10px] font-medium text-zinc-200"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  {fw}
                </span>
              ))}
            </div>

            {/* Active Issues & Repository Feed */}
            <div className="rounded-xl bg-[#101115] border border-white/[0.06] p-2.5 space-y-1.5">
              {FEED_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  className="pta-slide-row flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-2.5 py-1.5"
                  style={{ animationDelay: `${idx * 95}ms` }}
                >
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-medium text-zinc-100 truncate">{item.title}</p>
                    <p className="text-[8.5px] font-mono text-zinc-500 truncate mt-0.5">{item.meta}</p>
                  </div>
                  <span className="shrink-0 text-[8.5px] font-mono text-zinc-400 px-1.5 py-0.5 rounded bg-white/[0.06]">
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Bottom Title & Interactive Analytics Switcher */}
      <div className="relative z-10 pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-2 min-w-0">
          <Activity className="w-3.5 h-3.5 text-white shrink-0" strokeWidth={2} />
          <span className="text-xs sm:text-[13px] font-bold tracking-tight text-white truncate font-display">
            Project &amp; Team Analytics
          </span>
        </div>

        <div
          className="flex items-center gap-1 rounded-full bg-black/80 border border-white/[0.08] p-0.5"
          role="tablist"
          aria-label="Analytics views"
        >
          {VIEWS.map((view, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={view.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveIdx(idx)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-medium tracking-tight transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 ${
                  selected
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                {view.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Hairline Cycle Progress */}
      {!prefersReducedMotion && !isHovered && !isPaused && isInView && (
        <span
          key={`pta-prog-${activeView.id}`}
          aria-hidden="true"
          className="pta-progress pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-white/40 origin-left"
        />
      )}
    </div>
  );
};

export default ProjectTeamAnalyticsPreview;
