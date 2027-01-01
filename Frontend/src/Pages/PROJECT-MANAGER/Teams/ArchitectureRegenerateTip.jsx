import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Box,
  Clock,
  Code2,
  Compass,
  Database,
  FileCode2,
  GitBranch,
  Layers,
  RefreshCw,
  Server,
  Sparkles,
  Zap,
} from 'lucide-react';

const STORAGE_KEY = 'codexa_arch_regen_last_tip_id';
const ENTER_DELAY_MS = 350;
const VISIBLE_DURATION_MS = 4800;

function formatRelativeAge(isoDate) {
  if (!isoDate) return null;
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return null;
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

function buildTipPool({ architecture, meta, isStale }) {
  const ov = architecture?.overview || {};
  const apps = ov.applicationCount ?? architecture?.applications?.length ?? 0;
  const dbs = ov.databaseCount ?? architecture?.databases?.length ?? 0;
  const ext = ov.externalServiceCount ?? architecture?.externalServices?.length ?? 0;
  const deps = ov.dependencyCount ?? 0;
  const langs = ov.languageCount ?? 0;
  const files = ov.fileCount ?? 0;
  const models = architecture?.dataModels?.length ?? 0;
  const sha =
    typeof meta?.commitSha === 'string' && meta.commitSha.length >= 7
      ? meta.commitSha.slice(0, 7)
      : null;
  const age = formatRelativeAge(meta?.analyzedAt);

  const tips = [
    {
      id: 'evergreen-best-result',
      text: 'Regenerate anytime for accurate maps',
      icon: Sparkles,
    },
    {
      id: 'evergreen-shortcut',
      text: 'Press N + R to refresh all views',
      icon: Zap,
    },
    {
      id: 'evergreen-branch',
      text: 'Re-run after merging new branches',
      icon: Compass,
    },
    {
      id: 'evergreen-precision',
      text: 'Fresh scans keep your graphs honest',
      icon: RefreshCw,
    },
    {
      id: 'evergreen-drift',
      text: 'Regenerate before deep code reviews',
      icon: Sparkles,
    },
  ];

  if (isStale) {
    tips.push({
      id: 'dynamic-stale',
      text: 'New commits found — regenerate now',
      icon: RefreshCw,
    });
  }
  if (sha) {
    tips.push({
      id: `dynamic-sha-${sha}`,
      text: `Pinned at ${sha} · press N + R`,
      icon: GitBranch,
    });
  }
  if (age && age !== 'just now') {
    tips.push({
      id: 'dynamic-age',
      text: `Scanned ${age} · refresh anytime`,
      icon: Clock,
    });
  }
  if (files > 0) {
    tips.push({
      id: 'dynamic-files',
      text: `${files} files mapped · keep synced`,
      icon: FileCode2,
    });
  }
  if (apps > 0) {
    tips.push({
      id: 'dynamic-apps',
      text: `${apps} ${apps === 1 ? 'app' : 'apps'} linked · press N + R`,
      icon: Layers,
    });
  }
  if (models > 0) {
    tips.push({
      id: 'dynamic-models',
      text: `${models} models indexed · re-scan soon`,
      icon: Database,
    });
  }
  if (dbs > 0) {
    tips.push({
      id: 'dynamic-dbs',
      text: `${dbs} ${dbs === 1 ? 'database' : 'databases'} tracked · stay fresh`,
      icon: Database,
    });
  }
  if (deps > 0) {
    tips.push({
      id: 'dynamic-deps',
      text: `${deps} packages · refresh post-install`,
      icon: Box,
    });
  }
  if (langs > 0) {
    tips.push({
      id: 'dynamic-langs',
      text: `${langs} languages · re-run for accuracy`,
      icon: Code2,
    });
  }
  if (ext > 0) {
    tips.push({
      id: 'dynamic-ext',
      text: `${ext} services mapped · check drift`,
      icon: Server,
    });
  }

  return tips;
}

function cryptoRandomInt(max) {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function pickNextTip(items) {
  if (!items.length) return null;
  let lastId = null;
  try {
    lastId = window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    lastId = null;
  }

  const candidates = items.length > 1 ? items.filter((t) => t.id !== lastId) : items;
  const chosen = candidates[cryptoRandomInt(candidates.length)] || items[0];

  try {
    window.sessionStorage.setItem(STORAGE_KEY, chosen.id);
  } catch {
    // ignore storage failures (private browsing / quota)
  }

  return chosen;
}

// Single-shot drawer tip: slides out from behind Regenerate once per open, holds briefly, tucks back in, and stays hidden.
const ArchitectureRegenerateTip = ({ architecture, meta, isStale }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState('waiting'); // 'waiting' | 'visible' | 'exiting' | 'done'
  const [isHovered, setIsHovered] = useState(false);
  const remainingRef = useRef(VISIBLE_DURATION_MS);
  const visibleSinceRef = useRef(null);

  const pool = useMemo(
    () => buildTipPool({ architecture, meta, isStale }),
    // Captured once when the architecture view opens so it never swaps mid-display
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [tip] = useState(() => pickNextTip(pool));

  // Initial delay before sliding out of the Regenerate button
  useEffect(() => {
    if (!tip || phase !== 'waiting') return undefined;
    const id = window.setTimeout(() => {
      setPhase('visible');
    }, ENTER_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [tip, phase]);

  // Hold once visible, pausing countdown while hovered
  useEffect(() => {
    if (!tip || phase !== 'visible') return undefined;
    if (isHovered) {
      if (visibleSinceRef.current !== null) {
        const elapsed = Date.now() - visibleSinceRef.current;
        remainingRef.current = Math.max(400, remainingRef.current - elapsed);
        visibleSinceRef.current = null;
      }
      return undefined;
    }

    visibleSinceRef.current = Date.now();
    const id = window.setTimeout(() => {
      setPhase('exiting');
    }, remainingRef.current);

    return () => window.clearTimeout(id);
  }, [tip, phase, isHovered]);

  if (!tip || phase === 'done' || phase === 'waiting') return null;

  const Icon = tip.icon;
  const isExiting = phase === 'exiting';

  return (
    <div
      className="hidden lg:flex items-center overflow-hidden pr-2.5 -mr-2.5 h-11 shrink-0 pointer-events-none"
      aria-live="polite"
      role="status"
    >
      <motion.div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { x: 'calc(100% + 12px)', opacity: 0, scale: 0.96 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: isExiting ? 0 : 1 }
            : isExiting
              ? { x: 'calc(100% + 12px)', opacity: 0, scale: 0.96 }
              : { x: 0, opacity: 1, scale: 1 }
        }
        transition={
          isExiting
            ? { duration: 0.45, ease: [0.4, 0, 0.2, 1] }
            : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
        onAnimationComplete={() => {
          if (isExiting) setPhase('done');
        }}
        className="pointer-events-auto relative h-11 rounded-xl bg-[#121317] border border-white/[0.1] px-3 inline-flex items-center gap-2 overflow-hidden whitespace-nowrap"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)]"
        />

        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/[0.07] text-white shrink-0">
          <Icon className="w-3 h-3" strokeWidth={1.9} />
        </span>

        <span className="text-[11px] font-medium text-zinc-200 tracking-tight whitespace-nowrap">
          {tip.text}
        </span>

        {!prefersReducedMotion && phase === 'visible' && !isHovered && (
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 1 - remainingRef.current / VISIBLE_DURATION_MS }}
            animate={{ scaleX: 1 }}
            transition={{ duration: remainingRef.current / 1000, ease: 'linear' }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-white/30"
          />
        )}
      </motion.div>
    </div>
  );
};

export default ArchitectureRegenerateTip;
