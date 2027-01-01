import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Activity, Pause, Play, TrendingUp } from "lucide-react";

const CHART_H = 152;
const PAD_X = 10;
const PAD_TOP = 16;
const PAD_BOTTOM = 6;
const SCAN_STEP_MS = 1100;
const FEED_STEP_MS = 3200;

const SCOPES = [
  {
    id: "commits",
    tab: "Commits",
    kicker: "Commit Activity",
    heroValue: 92,
    heroSuffix: "",
    heroUnit: "commits",
    delta: "+34% vs prev 10d",
    primaryLabel: "commits",
    ringPct: 81,
    ringTitle: "PR Merge Rate",
    ringMeta: "22 merged · 4 open",
    ringSegments: [
      { label: "Merged", pct: 81.5, color: "#ffffff" },
      { label: "Open", pct: 14.8, color: "rgba(255,255,255,0.42)" },
      { label: "Closed", pct: 3.7, color: "rgba(255,255,255,0.16)" },
    ],
    pulseTitle: "Code Changes",
    pulsePrimary: "+2,700",
    pulseSecondary: "-750",
    pulseFoot: "Net +1,950 lines",
    pulseBars: [34, 58, 42, 78, 61, 92],
    stackTitle: "Language Mix",
    stackLegend: [
      { label: "JS", pct: 55, opacity: 1 },
      { label: "HTML", pct: 25, opacity: 0.62 },
      { label: "CSS", pct: 15, opacity: 0.36 },
      { label: "Other", pct: 5, opacity: 0.18 },
    ],
    points: [
      { date: "Dec 22", val: 1, base: 1, detail: "+84 / -18" },
      { date: "Dec 23", val: 2, base: 1, detail: "+146 / -42" },
      { date: "Dec 24", val: 1, base: 2, detail: "+62 / -31" },
      { date: "Dec 25", val: 3, base: 2, detail: "+218 / -64" },
      { date: "Dec 26", val: 2, base: 1, detail: "+190 / -55" },
      { date: "Dec 27", val: 5, base: 3, detail: "+384 / -92" },
      { date: "Dec 28", val: 3, base: 2, detail: "+240 / -71" },
      { date: "Dec 29", val: 6, base: 4, detail: "+412 / -84" },
      { date: "Dec 30", val: 4, base: 3, detail: "+310 / -79" },
      { date: "Dec 31", val: 5, base: 3, detail: "+364 / -68" },
    ],
    feed: [
      { tag: "PUSH", title: "feat(ui,redis): monochrome redesign & GlowTabBar", meta: "2D133C7 · 14h ago" },
      { tag: "ISSUE", title: "#2f73 · Add JWT authentication support to the API", meta: "IN PROGRESS" },
      { tag: "ISSUE", title: "#1c3b · Add Project Manager Feature", meta: "IN PROGRESS" },
    ],
  },
  {
    id: "prs",
    tab: "PR Flow",
    kicker: "Pull Requests",
    heroValue: 27,
    heroSuffix: "",
    heroUnit: "PRs",
    delta: "1.2d avg merge",
    primaryLabel: "PRs",
    ringPct: 89,
    ringTitle: "Review Coverage",
    ringMeta: "48 reviews logged",
    ringSegments: [
      { label: "Approved", pct: 64, color: "#ffffff" },
      { label: "Reviewed", pct: 25, color: "rgba(255,255,255,0.45)" },
      { label: "Pending", pct: 11, color: "rgba(255,255,255,0.16)" },
    ],
    pulseTitle: "Avg PR Size",
    pulsePrimary: "+245",
    pulseSecondary: "-85",
    pulseFoot: "Lean & reviewable",
    pulseBars: [52, 68, 46, 74, 88, 63],
    stackTitle: "Review Queue",
    stackLegend: [
      { label: "Merged", pct: 68, opacity: 1 },
      { label: "Review", pct: 20, opacity: 0.56 },
      { label: "Draft", pct: 12, opacity: 0.24 },
    ],
    points: [
      { date: "Dec 22", val: 2, base: 1, detail: "2 reviewed" },
      { date: "Dec 23", val: 1, base: 1, detail: "1 merged" },
      { date: "Dec 24", val: 3, base: 2, detail: "3 merged" },
      { date: "Dec 25", val: 2, base: 1, detail: "2 reviewed" },
      { date: "Dec 26", val: 4, base: 2, detail: "3 merged · 1 open" },
      { date: "Dec 27", val: 3, base: 2, detail: "2 merged · 1 open" },
      { date: "Dec 28", val: 2, base: 1, detail: "2 merged" },
      { date: "Dec 29", val: 5, base: 3, detail: "4 merged · 1 open" },
      { date: "Dec 30", val: 3, base: 2, detail: "3 merged" },
      { date: "Dec 31", val: 4, base: 2, detail: "3 merged · 1 open" },
    ],
    feed: [
      { tag: "MERGED", title: "PR #42 · Team analytics & project dashboard", meta: "1.1d merge time" },
      { tag: "REVIEW", title: "PR #41 · Architecture graph Bezier choreography", meta: "Approved · Vineet" },
      { tag: "OPEN", title: "PR #43 · OAuth integration hardening", meta: "+186 / -44" },
    ],
  },
  {
    id: "team",
    tab: "Team",
    kicker: "Completion Rate",
    heroValue: 88,
    heroSuffix: "%",
    heroUnit: "on time",
    delta: "0 idle anomalies",
    primaryLabel: "tasks",
    ringPct: 88,
    ringTitle: "Sprint Health",
    ringMeta: "36 done · 5 active",
    ringSegments: [
      { label: "Done", pct: 88, color: "#ffffff" },
      { label: "Active", pct: 12, color: "rgba(255,255,255,0.28)" },
    ],
    pulseTitle: "Assignment Split",
    pulsePrimary: "62%",
    pulseSecondary: "38%",
    pulseFoot: "Self-claimed vs lead",
    pulseBars: [45, 62, 55, 76, 84, 94],
    stackTitle: "Issue Types",
    stackLegend: [
      { label: "Feature", pct: 48, opacity: 1 },
      { label: "Task", pct: 35, opacity: 0.56 },
      { label: "Problem", pct: 17, opacity: 0.24 },
    ],
    points: [
      { date: "W1", val: 3, base: 2, detail: "Self-claimed 60%" },
      { date: "W2", val: 4, base: 2, detail: "Self-claimed 58%" },
      { date: "W3", val: 3, base: 3, detail: "Self-claimed 64%" },
      { date: "W4", val: 5, base: 3, detail: "Self-claimed 61%" },
      { date: "W5", val: 6, base: 4, detail: "Self-claimed 67%" },
      { date: "W6", val: 4, base: 3, detail: "Self-claimed 62%" },
      { date: "W7", val: 7, base: 5, detail: "Self-claimed 70%" },
      { date: "W8", val: 6, base: 4, detail: "Self-claimed 65%" },
      { date: "W9", val: 8, base: 5, detail: "Self-claimed 72%" },
      { date: "W10", val: 7, base: 5, detail: "Self-claimed 68%" },
    ],
    feed: [
      { tag: "CLOSED", title: "Vineet C. completed 16/17 assigned milestones", meta: "94% completion" },
      { tag: "CLAIMED", title: "Aarav S. self-claimed #4790 OAuth flow", meta: "Team initiative" },
      { tag: "HEALTH", title: "All active members logged commits this week", meta: "0 idle alerts" },
    ],
  },
];

function computeChart(points, chartW) {
  const maxVal = Math.max(...points.map((p) => Math.max(p.val, p.base)), 1);
  const stepX = (chartW - PAD_X * 2) / Math.max(points.length - 1, 1);

  const mapPt = (value, idx) => ({
    x: PAD_X + idx * stepX,
    y: CHART_H - PAD_BOTTOM - (value / maxVal) * (CHART_H - PAD_TOP - PAD_BOTTOM),
  });

  const primary = points.map((p, i) => ({ ...p, ...mapPt(p.val, i) }));
  const baseline = points.map((p, i) => ({ ...p, ...mapPt(p.base, i) }));

  const toCurve = (arr) => {
    let d = `M ${arr[0].x.toFixed(1)} ${arr[0].y.toFixed(1)}`;
    for (let i = 1; i < arr.length; i += 1) {
      const prev = arr[i - 1];
      const curr = arr[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
    return d;
  };

  const linePath = toCurve(primary);
  const basePath = toCurve(baseline);
  const bottomY = (CHART_H - PAD_BOTTOM).toFixed(1);
  const areaPath = `${linePath} L ${primary[primary.length - 1].x.toFixed(1)} ${bottomY} L ${primary[0].x.toFixed(1)} ${bottomY} Z`;

  return { primary, linePath, basePath, areaPath, maxVal };
}

const PR_BRANCHES = [
  {
    id: "pr-39",
    pr: "PR #39",
    branch: "fix/auth-token",
    status: "Merged",
    diff: "+64 / -22",
    detail: "0.6d merge · +64 / -22",
    lane: "bot",
    merged: true,
    uStart: 0.05,
    uFlatStart: 0.11,
    uFlatEnd: 0.23,
    uEnd: 0.29,
    commits: [0.14, 0.21],
    labelU: 0.17,
  },
  {
    id: "pr-41",
    pr: "PR #41",
    branch: "feat/arch-graph",
    status: "Merged",
    diff: "+312 / -48",
    detail: "1.1d merge · +312 / -48",
    lane: "top",
    merged: true,
    uStart: 0.1,
    uFlatStart: 0.17,
    uFlatEnd: 0.45,
    uEnd: 0.53,
    commits: [0.22, 0.32, 0.42],
    labelU: 0.31,
  },
  {
    id: "pr-42",
    pr: "PR #42",
    branch: "feat/analytics",
    status: "Merged",
    diff: "+412 / -84",
    detail: "1.4d merge · +412 / -84",
    lane: "bot",
    merged: true,
    uStart: 0.36,
    uFlatStart: 0.44,
    uFlatEnd: 0.69,
    uEnd: 0.77,
    commits: [0.49, 0.58, 0.66],
    labelU: 0.56,
  },
  {
    id: "pr-43",
    pr: "PR #43",
    branch: "feat/oauth-guard",
    status: "Open",
    diff: "+186 / -44",
    detail: "In review · +186 / -44",
    lane: "top",
    merged: false,
    uStart: 0.61,
    uFlatStart: 0.68,
    uFlatEnd: 0.9,
    uEnd: 0.9,
    commits: [0.74, 0.85],
    labelU: 0.79,
  },
];

const MAIN_COMMITS = [0.05, 0.29, 0.53, 0.77, 0.95];

const PrGitGraph = ({ chartW, activeIdx, onSelectIdx, prefersReduced, isPlaying }) => {
  const compact = chartW < 400;
  const labelW = compact ? 42 : 54;
  const padR = 12;
  const spanW = Math.max(180, chartW - labelW - padR);
  const ux = (u) => labelW + u * spanW;

  const yMain = 76;
  const yTop = 34;
  const yBot = 118;

  const activeBranch = PR_BRANCHES[activeIdx] || PR_BRANCHES[2];

  const branchPath = (b) => {
    const yb = b.lane === "top" ? yTop : yBot;
    const x0 = ux(b.uStart);
    const x1 = ux(b.uFlatStart);
    const x2 = ux(b.uFlatEnd);
    const x3 = ux(b.uEnd);
    const mx1 = (x0 + x1) / 2;
    const startSeg = `M ${x0.toFixed(1)} ${yMain} C ${mx1.toFixed(1)} ${yMain}, ${mx1.toFixed(1)} ${yb}, ${x1.toFixed(1)} ${yb} L ${x2.toFixed(1)} ${yb}`;
    if (!b.merged) return startSeg;
    const mx2 = (x2 + x3) / 2;
    return `${startSeg} C ${mx2.toFixed(1)} ${yb}, ${mx2.toFixed(1)} ${yMain}, ${x3.toFixed(1)} ${yMain}`;
  };

  return (
    <div className="relative w-full h-[170px] mt-3">
      <svg
        viewBox={`0 0 ${chartW} ${CHART_H}`}
        className="w-full h-[152px] overflow-visible block"
        aria-label="Pull request Git branch and merge graph"
      >
        {/* Subtle horizontal guide tracks for the 3 Git lanes */}
        {[yTop, yBot].map((y) => (
          <line
            key={`track-${y}`}
            x1={labelW}
            x2={chartW - padR}
            y1={y}
            y2={y}
            stroke="rgba(255,255,255,0.05)"
            strokeDasharray="2 4"
          />
        ))}

        {/* Left Git lane labels */}
        <text
          x={labelW - 10}
          y={yTop + 3.5}
          textAnchor="end"
          fill="#71717a"
          fontSize="9"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          feat/*
        </text>
        <g>
          <rect
            x={Math.max(0, labelW - 44)}
            y={yMain - 9}
            width={36}
            height={18}
            rx={5}
            fill="#ffffff"
          />
          <text
            x={Math.max(0, labelW - 44) + 18}
            y={yMain + 3.2}
            textAnchor="middle"
            fill="#09090b"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            main
          </text>
        </g>
        <text
          x={labelW - 10}
          y={yBot + 3.5}
          textAnchor="end"
          fill="#71717a"
          fontSize="9"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          fix/*
        </text>

        {/* Primary main branch straight horizontal spine */}
        <line
          x1={ux(0.05)}
          x2={ux(0.95)}
          y1={yMain}
          y2={yMain}
          stroke="rgba(255,255,255,0.78)"
          strokeWidth={2.2}
          strokeLinecap="round"
        />

        {/* Branch Curves (zero overlapping crossings!) */}
        {PR_BRANCHES.map((b, idx) => {
          const isExact = activeBranch.id === b.id;
          const d = branchPath(b);
          return (
            <g
              key={b.id}
              onMouseEnter={() => onSelectIdx(idx)}
              className="cursor-pointer"
            >
              {/* Wider invisible hit target for easy hover */}
              <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
              <path
                d={d}
                fill="none"
                stroke={isExact ? "#ffffff" : b.merged ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.34)"}
                strokeWidth={isExact ? 2.2 : 1.5}
                strokeDasharray={b.merged ? undefined : "4 3.5"}
                strokeLinecap="round"
                style={{
                  transition: prefersReduced ? "none" : "stroke 0.28s ease, stroke-width 0.28s ease",
                }}
              />
              {isExact && (
                <path
                  d={d}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="18 120"
                  className={isPlaying ? "pta-sankey-packet" : ""}
                  style={{ opacity: isPlaying ? undefined : 0.85 }}
                />
              )}
            </g>
          );
        })}

        {/* Branch Commit Nodes & Inline Labels */}
        {PR_BRANCHES.map((b, idx) => {
          const isExact = activeBranch.id === b.id;
          const yb = b.lane === "top" ? yTop : yBot;
          const labelY = b.lane === "top" ? yTop - 13 : yBot + 19;
          return (
            <g
              key={`nodes-${b.id}`}
              onMouseEnter={() => onSelectIdx(idx)}
              className="cursor-pointer"
            >
              {b.commits.map((cu, ci) => {
                const isLastOpen = !b.merged && ci === b.commits.length - 1;
                return (
                  <g key={`${b.id}-c-${ci}`}>
                    {isExact && isLastOpen && (
                      <circle
                        cx={ux(cu)}
                        cy={yb}
                        r={10}
                        fill="rgba(255,255,255,0.14)"
                        className="pta-node-pulse"
                        style={{ transformOrigin: `${ux(cu)}px ${yb}px` }}
                      />
                    )}
                    <circle
                      cx={ux(cu)}
                      cy={yb}
                      r={isLastOpen ? 4.5 : isExact ? 3.8 : 3}
                      fill={isLastOpen ? "#070709" : isExact ? "#ffffff" : "#1a1c22"}
                      stroke={isExact ? "#ffffff" : "rgba(255,255,255,0.45)"}
                      strokeWidth={isLastOpen ? 1.8 : 1.4}
                      style={{
                        transition: prefersReduced ? "none" : "fill 0.25s ease, stroke 0.25s ease",
                      }}
                    />
                  </g>
                );
              })}

              {/* Clean non-overlapping branch/PR label */}
              <text
                x={ux(b.labelU)}
                y={labelY}
                textAnchor="middle"
                fill={isExact ? "#ffffff" : "#71717a"}
                fontSize={compact ? "8" : "9"}
                fontWeight={isExact ? "600" : "500"}
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                style={{ transition: prefersReduced ? "none" : "fill 0.25s ease" }}
              >
                {compact ? b.pr : `${b.pr} · ${b.branch}`}
              </text>
            </g>
          );
        })}

        {/* Main Branch Commit & Merge Nodes */}
        {MAIN_COMMITS.map((u, idx) => {
          const isHead = idx === MAIN_COMMITS.length - 1;
          const mergeBranchIdx = PR_BRANCHES.findIndex((b) => b.merged && b.uEnd === u);
          const isActiveMerge = mergeBranchIdx === activeIdx;
          const cx = ux(u);

          return (
            <g key={`main-${idx}`}>
              {(isActiveMerge || isHead) && (
                <circle
                  cx={cx}
                  cy={yMain}
                  r={isActiveMerge ? 10 : 7.5}
                  fill={isActiveMerge ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.08)"}
                  className={isActiveMerge ? "pta-node-pulse" : ""}
                  style={isActiveMerge ? { transformOrigin: `${cx}px ${yMain}px` } : undefined}
                />
              )}
              <circle
                cx={cx}
                cy={yMain}
                r={isHead ? 4.8 : mergeBranchIdx >= 0 ? 5 : 3.5}
                fill={isHead || isActiveMerge ? "#ffffff" : "#070709"}
                stroke="#ffffff"
                strokeWidth={mergeBranchIdx >= 0 ? 2 : 1.5}
              />
              {mergeBranchIdx >= 0 && !isActiveMerge && (
                <circle cx={cx} cy={yMain} r={1.8} fill="#ffffff" />
              )}
              {isHead && (
                <text
                  x={cx}
                  y={yMain - 13}
                  textAnchor="end"
                  fill="#a1a1aa"
                  fontSize="8.5"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  HEAD
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Authentic Git Legend */}
      <div className="pointer-events-none flex items-center justify-between text-[9.5px] font-mono text-zinc-600 mt-1 px-1">
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
            Commit
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full border border-white inline-flex items-center justify-center">
              <span className="w-0.5 h-0.5 rounded-full bg-white" />
            </span>
            Merged PR
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full border border-zinc-400 inline-block" />
            Open PR
          </span>
        </span>
        <span className="hidden sm:inline text-zinc-500">4 branches · 22 merged</span>
      </div>
    </div>
  );
};

// 12 weeks x 5 rows (Mon-Fri) monochrome execution intensity (0..4)
const TEAM_HEATMAP = [
  { week: "W1", tasks: 9, pct: "82%", cells: [1, 2, 1, 2, 0] },
  { week: "W2", tasks: 12, pct: "86%", cells: [2, 3, 2, 1, 2] },
  { week: "W3", tasks: 10, pct: "80%", cells: [1, 2, 3, 1, 1] },
  { week: "W4", tasks: 14, pct: "89%", cells: [3, 2, 3, 2, 2] },
  { week: "W5", tasks: 16, pct: "91%", cells: [2, 4, 3, 3, 2] },
  { week: "W6", tasks: 11, pct: "84%", cells: [2, 1, 3, 2, 1] },
  { week: "W7", tasks: 17, pct: "92%", cells: [3, 4, 3, 3, 2] },
  { week: "W8", tasks: 15, pct: "88%", cells: [2, 3, 4, 2, 2] },
  { week: "W9", tasks: 19, pct: "95%", cells: [4, 4, 3, 4, 2] },
  { week: "W10", tasks: 16, pct: "90%", cells: [3, 3, 4, 2, 2] },
  { week: "W11", tasks: 18, pct: "94%", cells: [4, 3, 3, 4, 3] },
  { week: "W12", tasks: 15, pct: "91%", cells: [3, 4, 2, 3, 2] },
];

const HEAT_FILLS = [
  "rgba(255,255,255,0.045)",
  "rgba(255,255,255,0.16)",
  "rgba(255,255,255,0.34)",
  "rgba(255,255,255,0.62)",
  "#ffffff",
];

const TeamHeatmapChart = ({ chartW, activeIdx, onSelectIdx, prefersReduced }) => {
  const cols = TEAM_HEATMAP.length;
  const rows = 5;
  const labelW = chartW < 380 ? 22 : 30;
  const gap = chartW < 380 ? 4 : 6;
  const usableW = chartW - labelW - 8;
  const cellW = Math.max(12, (usableW - gap * (cols - 1)) / cols);
  const cellH = 20;
  const rowLabels = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const topY = 12;

  return (
    <div className="relative w-full h-[170px] mt-3">
      <svg
        viewBox={`0 0 ${chartW} ${CHART_H}`}
        className="w-full h-[152px] overflow-visible block"
        aria-label="Weekly team task completion heatmap"
      >
        {/* Day labels */}
        {rowLabels.map((day, r) => (
          <text
            key={day}
            x={labelW - 6}
            y={topY + r * (cellH + gap) + cellH / 2 + 3}
            textAnchor="end"
            fill="#71717a"
            fontSize="8.5"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            {chartW < 380 ? day[0] : day}
          </text>
        ))}

        {/* Gliding active column highlight frame */}
        <g
          style={{
            transform: `translateX(${labelW + activeIdx * (cellW + gap) - 3}px)`,
            transition: prefersReduced ? "none" : "transform 0.48s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <rect
            x={0}
            y={topY - 4}
            width={cellW + 6}
            height={rows * (cellH + gap) - gap + 8}
            rx={7}
            fill="rgba(255,255,255,0.045)"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth={1}
          />
        </g>

        {/* Heatmap Cells */}
        {TEAM_HEATMAP.map((col, c) => {
          const isColActive = c === activeIdx;
          const x = labelW + c * (cellW + gap);
          return (
            <g
              key={col.week}
              onMouseEnter={() => onSelectIdx(c)}
              className="cursor-pointer"
            >
              {col.cells.map((lvl, r) => {
                const y = topY + r * (cellH + gap);
                return (
                  <rect
                    key={`${col.week}-${r}`}
                    x={x}
                    y={y}
                    width={cellW}
                    height={cellH}
                    rx={4}
                    fill={HEAT_FILLS[lvl]}
                    style={{
                      opacity: isColActive ? 1 : 0.72,
                      transition: prefersReduced ? "none" : "opacity 0.25s ease",
                    }}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* Bottom Heatmap Range + Monochrome Scale Legend */}
      <div className="pointer-events-none flex items-center justify-between text-[9.5px] font-mono text-zinc-600 mt-1 px-1">
        <span>W1 · {TEAM_HEATMAP[activeIdx]?.week} active</span>
        <span className="inline-flex items-center gap-1">
          <span>Less</span>
          {HEAT_FILLS.map((fill, i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-[2px] inline-block"
              style={{ backgroundColor: fill }}
            />
          ))}
          <span>More</span>
        </span>
      </div>
    </div>
  );
};

const AnimatedCount = ({ value, reduced }) => {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      prevRef.current = value;
      return undefined;
    }
    const from = prevRef.current;
    const to = value;
    if (from === to) return undefined;

    const start = performance.now();
    const duration = 560;
    let rafId = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, reduced]);

  return <>{display}</>;
};

const ProjectTeamAnalyticsPreview = () => {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef(null);
  const chartBoxRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [scopeIdx, setScopeIdx] = useState(0);
  const [chartW, setChartW] = useState(540);
  const [activePtIdx, setActivePtIdx] = useState(7); // start on peak Dec 29
  const [prIdx, setPrIdx] = useState(2); // start on PR #42 feat/analytics
  const [heatIdx, setHeatIdx] = useState(8); // start on peak W9
  const [feedIdx, setFeedIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);

  const scope = SCOPES[scopeIdx];
  const geom = useMemo(() => computeChart(scope.points, chartW), [scope.points, chartW]);
  const activePt = geom.primary[activePtIdx] || geom.primary[0];
  const activePr = PR_BRANCHES[prIdx] || PR_BRANCHES[2];
  const activeWeek = TEAM_HEATMAP[heatIdx] || TEAM_HEATMAP[8];

  const ringSegments = useMemo(() => {
    let cursor = 0;
    return scope.ringSegments.map((seg) => {
      const out = { ...seg, start: cursor };
      cursor += seg.pct;
      return out;
    });
  }, [scope.ringSegments]);

  useEffect(() => {
    const el = rootRef.current;
    const box = chartBoxRef.current;
    let io;
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => setIsInView(Boolean(entries[0]?.isIntersecting)),
        { threshold: 0.1 }
      );
      io.observe(el);
    }
    let ro;
    if (box) {
      const syncWidth = (w) => {
        const next = Math.max(240, Math.round(w));
        setChartW((prev) => (Math.abs(prev - next) < 2 ? prev : next));
      };
      syncWidth(box.getBoundingClientRect().width || 540);
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver((entries) => {
          const w = entries[0]?.contentRect?.width;
          if (w) syncWidth(w);
        });
        ro.observe(box);
      }
    }
    return () => {
      io?.disconnect();
      ro?.disconnect();
    };
  }, []);

  const isPlaying = !prefersReduced && !isPaused && !isHovered && !isScrubbing && isInView;

  // Smooth scope-specific playhead scanning, then morphing to the next scope
  useEffect(() => {
    if (!isPlaying) return undefined;
    const stepMs = scope.id === "prs" ? 1450 : scope.id === "team" ? 780 : SCAN_STEP_MS;
    const id = window.setTimeout(() => {
      if (scope.id === "commits") {
        if (activePtIdx + 1 < scope.points.length) {
          setActivePtIdx(activePtIdx + 1);
        } else {
          setScopeIdx(1);
          setFeedIdx(0);
          setPrIdx(0);
        }
      } else if (scope.id === "prs") {
        if (prIdx + 1 < PR_BRANCHES.length) {
          setPrIdx(prIdx + 1);
        } else {
          setScopeIdx(2);
          setFeedIdx(0);
          setHeatIdx(0);
        }
      } else if (heatIdx + 1 < TEAM_HEATMAP.length) {
        setHeatIdx(heatIdx + 1);
      } else {
        setScopeIdx(0);
        setFeedIdx(0);
        setActivePtIdx(0);
      }
    }, stepMs);
    return () => window.clearTimeout(id);
  }, [isPlaying, scope.id, activePtIdx, prIdx, heatIdx, scope.points.length]);

  // Independent calm live feed ticker
  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = window.setTimeout(() => {
      setFeedIdx((prev) => (prev + 1) % scope.feed.length);
    }, FEED_STEP_MS);
    return () => window.clearTimeout(id);
  }, [isPlaying, feedIdx, scope.feed.length]);

  const handleScopeChange = (idx) => {
    setScopeIdx(idx);
    setFeedIdx(0);
    if (idx === 0) {
      setActivePtIdx(7); // peak Dec 29
    } else if (idx === 1) {
      setPrIdx(2); // PR #42 feat/analytics
    } else {
      setHeatIdx(8); // peak W9
    }
  };

  const handleScrub = (event) => {
    const box = chartBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const idx = Math.round(relX * (scope.points.length - 1));
    if (idx !== activePtIdx) setActivePtIdx(idx);
  };

  const areaGradId = `${uid}-area-grad`;
  const activeFeed = scope.feed[feedIdx] || scope.feed[0];

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsScrubbing(false);
      }}
      className={`pta-root ${isPaused ? "pta-paused " : ""}relative w-full h-full min-h-[390px] sm:min-h-[420px] rounded-2xl bg-[#070709] border border-white/[0.09] overflow-hidden flex flex-col justify-between px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 sm:pb-4 select-none`}
      role="region"
      aria-label="Interactive Project and Team Analytics preview"
    >
      {/* Subtle architectural dot backdrop (zero blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.065)_1px,transparent_1px)] bg-[size:24px_24px]"
      />

      {/* Top flat sheen hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]"
      />

      {/* ROW 1 — Hero Metric + Live Playhead Readout + Pause Toggle */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full bg-white shrink-0 ${
                isPlaying ? "pta-live-dot" : "opacity-50"
              }`}
            />
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400">
              {scope.kicker}
            </span>
          </div>

          <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-4xl sm:text-[46px] font-bold tracking-[-0.045em] text-white tabular-nums leading-none font-display">
              <AnimatedCount value={scope.heroValue} reduced={prefersReduced} />
              {scope.heroSuffix}
            </span>
            <span className="text-xs font-medium text-zinc-400">{scope.heroUnit}</span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-mono text-zinc-200">
              <TrendingUp className="w-2.5 h-2.5 text-white" strokeWidth={2.2} />
              {scope.delta}
            </span>
          </div>
        </div>

        {/* Live Cursor Readout (syncs with gliding playhead, Sankey ribbon, or heatmap week) */}
        <div className="flex items-start gap-2 shrink-0">
          <div className="rounded-xl bg-[#111216] border border-white/[0.1] px-3 py-2 text-right min-w-[116px] sm:min-w-[138px]">
            {scope.id === "commits" && (
              <>
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-500">
                  {activePt.date}
                </div>
                <div className="text-sm font-bold text-white tabular-nums leading-tight mt-0.5">
                  {activePt.val}{" "}
                  <span className="text-[10px] font-normal text-zinc-400">commits</span>
                </div>
                <div className="text-[9.5px] font-mono text-zinc-400 tabular-nums mt-0.5">
                  {activePt.detail}
                </div>
              </>
            )}
            {scope.id === "prs" && (
              <>
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-500">
                  {activePr.pr} · {activePr.status}
                </div>
                <div className="text-xs font-bold text-white font-mono leading-tight mt-0.5 truncate max-w-[136px]">
                  {activePr.branch}
                </div>
                <div className="text-[9.5px] font-mono text-zinc-400 tabular-nums mt-0.5">
                  {activePr.detail}
                </div>
              </>
            )}
            {scope.id === "team" && (
              <>
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-500">
                  {activeWeek.week} · Sprint
                </div>
                <div className="text-sm font-bold text-white tabular-nums leading-tight mt-0.5">
                  {activeWeek.tasks}{" "}
                  <span className="text-[10px] font-normal text-zinc-400">tasks</span>
                </div>
                <div className="text-[9.5px] font-mono text-zinc-400 tabular-nums mt-0.5">
                  {activeWeek.pct} on time
                </div>
              </>
            )}
          </div>

          {!prefersReduced && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-pressed={isPaused}
              aria-label={isPaused ? "Resume analytics animation" : "Pause analytics animation"}
              className="mt-1 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.07] text-zinc-300 hover:bg-white/[0.15] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
            >
              {isPaused ? <Play className="w-3 h-3 ml-0.5" /> : <Pause className="w-3 h-3" />}
            </button>
          )}
        </div>
      </div>

      {/* ROW 2 — Distinct Chart per Scope (Area+Bar | Sankey PR Pipeline | Team Heatmap) */}
      <div ref={chartBoxRef} className="relative z-10 w-full">
        <AnimatePresence mode="wait" initial={false}>
          {scope.id === "commits" && (
            <motion.div
              key="viz-commits"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onPointerMove={(e) => {
                setIsScrubbing(true);
                handleScrub(e);
              }}
              onPointerEnter={() => setIsScrubbing(true)}
              onPointerLeave={() => setIsScrubbing(false)}
              className="relative w-full h-[170px] mt-3 cursor-crosshair"
              aria-label="Interactive commit activity timeline chart"
            >
              <svg
                viewBox={`0 0 ${chartW} ${CHART_H}`}
                className="w-full h-[152px] overflow-visible block"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                </defs>

                {[32, 72, 112].map((y) => (
                  <line
                    key={y}
                    x1={PAD_X}
                    x2={chartW - PAD_X}
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 4"
                  />
                ))}

                {geom.primary.map((pt, i) => {
                  const isSelected = i === activePtIdx;
                  const barW = Math.max(10, Math.min(24, (chartW - PAD_X * 2) / 16));
                  const barH = Math.max(8, (CHART_H - PAD_BOTTOM - pt.y) * 0.62);
                  const scaleVal = barH / (CHART_H - PAD_BOTTOM - PAD_TOP);
                  return (
                    <rect
                      key={`bar-${i}`}
                      x={pt.x - barW / 2}
                      y={PAD_TOP}
                      width={barW}
                      height={CHART_H - PAD_BOTTOM - PAD_TOP}
                      rx={3.5}
                      fill={isSelected ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.065)"}
                      style={{
                        transformOrigin: `${pt.x}px ${CHART_H - PAD_BOTTOM}px`,
                        transform: `scaleY(${scaleVal.toFixed(3)})`,
                        transition: prefersReduced
                          ? "none"
                          : "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), fill 0.28s ease",
                      }}
                    />
                  );
                })}

                <path
                  d={geom.basePath}
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth={1.35}
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
                <path d={geom.areaPath} fill={`url(#${areaGradId})`} className="pta-area-in" />
                <path
                  d={geom.linePath}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  pathLength={100}
                  className="pta-line-draw"
                />

                <g
                  style={{
                    transform: `translateX(${activePt.x}px)`,
                    transition: prefersReduced ? "none" : "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <line
                    x1={0}
                    x2={0}
                    y1={8}
                    y2={CHART_H - PAD_BOTTOM}
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
                <g
                  style={{
                    transform: `translate(${activePt.x}px, ${activePt.y}px)`,
                    transition: prefersReduced ? "none" : "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <circle r={11} fill="rgba(255,255,255,0.14)" className="pta-node-pulse" />
                  <circle r={4.5} fill="#ffffff" stroke="#070709" strokeWidth={2} />
                </g>
              </svg>

              <div className="pointer-events-none flex items-center justify-between text-[9.5px] font-mono text-zinc-600 mt-1 px-1">
                <span>{scope.points[0].date}</span>
                <span>{scope.points[4].date}</span>
                <span>{scope.points[7].date}</span>
                <span>{scope.points[scope.points.length - 1].date}</span>
              </div>
            </motion.div>
          )}

          {scope.id === "prs" && (
            <motion.div
              key="viz-prs"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <PrGitGraph
                chartW={chartW}
                activeIdx={prIdx}
                onSelectIdx={setPrIdx}
                prefersReduced={prefersReduced}
                isPlaying={isPlaying}
              />
            </motion.div>
          )}

          {scope.id === "team" && (
            <motion.div
              key="viz-team"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <TeamHeatmapChart
                chartW={chartW}
                activeIdx={heatIdx}
                onSelectIdx={setHeatIdx}
                prefersReduced={prefersReduced}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ROW 3 — Clean 3-Part Executive Summary Strip (No Nested Wireframe Clutter) */}
      <div className="relative z-10 mt-5 pt-3.5 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 items-center">
        {/* Radial Health Ring */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
              {ringSegments.map((seg, i) => (
                <circle
                  key={`${scope.id}-ring-${i}`}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="10"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${Math.max(2, seg.pct - 4)} 100`}
                  strokeDashoffset={-seg.start}
                  style={{
                    transition: prefersReduced
                      ? "none"
                      : "stroke-dasharray 0.72s cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 0.72s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              ))}
            </svg>
            <span className="absolute text-[10.5px] font-bold font-mono tabular-nums text-white">
              {scope.ringPct}%
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-white truncate">{scope.ringTitle}</p>
            <p className="text-[10px] font-mono text-zinc-500 truncate mt-0.5">{scope.ringMeta}</p>
          </div>
        </div>

        {/* Velocity Pulse Mini Bars */}
        <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 truncate">
              {scope.pulseTitle}
            </p>
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums mt-0.5">
              <span className="text-xs font-bold text-white">{scope.pulsePrimary}</span>
              <span className="text-[10px] text-zinc-500">{scope.pulseSecondary}</span>
            </div>
            <p className="text-[9.5px] text-zinc-500 truncate">{scope.pulseFoot}</p>
          </div>
          <div className="flex items-end gap-1 h-9 shrink-0 ml-auto">
            {scope.pulseBars.map((val, i) => (
              <span
                key={`pulse-${i}`}
                className="w-1.5 h-full rounded-full block"
                style={{
                  backgroundColor: i >= 4 ? "#ffffff" : "rgba(255,255,255,0.28)",
                  transformOrigin: "bottom",
                  transform: `scaleY(${(val / 100).toFixed(2)})`,
                  transition: prefersReduced
                    ? "none"
                    : `transform 0.65s cubic-bezier(0.22, 1, 0.36, 1) ${i * 45}ms`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Single Sleek Segmented Composition Bar */}
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              {scope.stackTitle}
            </span>
            <span className="text-[10px] font-mono text-zinc-400">
              {scope.stackLegend[0].label} {scope.stackLegend[0].pct}%
            </span>
          </div>
          <div className="relative h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
            <div key={`stack-bar-${scope.id}`} className="pta-stack-grow flex h-full w-full gap-[2px]">
              {scope.stackLegend.map((seg) => (
                <span
                  key={`${scope.id}-seg-${seg.label}`}
                  className="h-full first:rounded-l-full last:rounded-r-full block"
                  style={{
                    width: `${seg.pct}%`,
                    backgroundColor: `rgba(255,255,255,${seg.opacity})`,
                  }}
                />
              ))}
            </div>
            {isPlaying && (
              <span
                aria-hidden="true"
                className="pta-bar-shimmer pointer-events-none absolute inset-y-0 w-10 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)]"
              />
            )}
          </div>
          <div className="flex items-center gap-2.5 text-[9px] font-mono text-zinc-500 truncate">
            {scope.stackLegend.slice(0, 3).map((seg) => (
              <span key={seg.label} className="inline-flex items-center gap-1 shrink-0">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: `rgba(255,255,255,${seg.opacity})` }}
                />
                {seg.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ROW 4 — Single-Line Live Engineering Ticker */}
      <div className="relative z-10 mt-3.5 rounded-xl bg-white/[0.03] px-3 py-2 flex items-center justify-between gap-2 overflow-hidden min-h-[34px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${scope.id}-${activeFeed.title}`}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2.5 min-w-0 w-full"
          >
            <span className="shrink-0 text-[8.5px] font-mono font-bold uppercase tracking-[0.14em] px-1.5 py-0.5 rounded bg-white/[0.09] text-white">
              {activeFeed.tag}
            </span>
            <span className="text-[11px] font-medium text-zinc-200 truncate flex-1">
              {activeFeed.title}
            </span>
            <span className="hidden sm:inline shrink-0 text-[9.5px] font-mono text-zinc-500">
              {activeFeed.meta}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* BOTTOM TITLE BAR — Explicit Bottom Title + Clean Scope Switcher */}
      <div className="relative z-10 mt-3.5 pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 min-w-0">
          <Activity className="w-3.5 h-3.5 text-white shrink-0" strokeWidth={2} />
          <span className="text-xs sm:text-[13px] font-bold tracking-tight text-white truncate font-display">
            Project &amp; Team Analytics
          </span>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] p-0.5"
          role="tablist"
          aria-label="Analytics view scope"
        >
          {SCOPES.map((item, idx) => {
            const selected = idx === scopeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleScopeChange(idx)}
                className={`relative rounded-full px-2.5 py-1 text-[10.5px] font-medium tracking-tight transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 ${
                  selected ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                {item.tab}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProjectTeamAnalyticsPreview;
