import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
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
  X,
  Zap,
} from 'lucide-react';

const STORAGE_KEY = 'codexa_arch_regen_last_tip_id';
const SLIDE_INTERVAL_MS = 4800;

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
  const sha = typeof meta?.commitSha === 'string' && meta.commitSha.length >= 7 ? meta.commitSha.slice(0, 7) : null;
  const age = formatRelativeAge(meta?.analyzedAt);

  const tips = [
    {
      id: 'evergreen-best-result',
      tag: 'BEST RESULT',
      text: 'Always regenerate for the most accurate architecture',
      icon: Sparkles,
    },
    {
      id: 'evergreen-shortcut',
      tag: 'SHORTCUT',
      text: 'Hit N + R anytime to refresh every view together',
      icon: Zap,
    },
    {
      id: 'evergreen-branch',
      tag: 'WORKFLOW',
      text: 'Re-run after merging branches to catch new flows',
      icon: Compass,
    },
    {
      id: 'evergreen-precision',
      tag: 'PRO TIP',
      text: 'Fresh scans keep graphs, models & deps honest',
      icon: RefreshCw,
    },
    {
      id: 'evergreen-drift',
      tag: 'KEEP SHARP',
      text: 'Code evolves fast — regenerate before deep reviews',
      icon: Sparkles,
    },
  ];

  if (isStale) {
    tips.push({
      id: 'dynamic-stale',
      tag: 'OUTDATED',
      text: 'New commits landed — regenerate for fresh insights',
      icon: RefreshCw,
    });
  }
  if (sha) {
    tips.push({
      id: `dynamic-sha-${sha}`,
      tag: 'COMMIT',
      text: `Pinned to ${sha} · press N+R to sync HEAD`,
      icon: GitBranch,
    });
  }
  if (age && age !== 'just now') {
    tips.push({
      id: 'dynamic-age',
      tag: 'SNAPSHOT',
      text: `Last scanned ${age} — regenerate for latest code`,
      icon: Clock,
    });
  }
  if (files > 0) {
    tips.push({
      id: 'dynamic-files',
      tag: 'CODEBASE',
      text: `${files} files mapped · regenerate to spot new code`,
      icon: FileCode2,
    });
  }
  if (apps > 0) {
    tips.push({
      id: 'dynamic-apps',
      tag: 'APPS',
      text: `${apps} ${apps === 1 ? 'app' : 'apps'} linked · keep routes fresh with N+R`,
      icon: Layers,
    });
  }
  if (models > 0) {
    tips.push({
      id: 'dynamic-models',
      tag: 'DATA',
      text: `${models} models indexed · re-scan after schema edits`,
      icon: Database,
    });
  }
  if (dbs > 0) {
    tips.push({
      id: 'dynamic-dbs',
      tag: 'STORAGE',
      text: `${dbs} ${dbs === 1 ? 'database' : 'databases'} tracked · verify post-migration`,
      icon: Database,
    });
  }
  if (deps > 0) {
    tips.push({
      id: 'dynamic-deps',
      tag: 'DEPS',
      text: `${deps} packages scanned · refresh after installs`,
      icon: Box,
    });
  }
  if (langs > 0) {
    tips.push({
      id: 'dynamic-langs',
      tag: 'STACK',
      text: `${langs} languages detected · re-run for best accuracy`,
      icon: Code2,
    });
  }
  if (ext > 0) {
    tips.push({
      id: 'dynamic-ext',
      tag: 'SERVICES',
      text: `${ext} external services found · check for drift`,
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

function shuffleDeck(items, avoidFirstId = null) {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = cryptoRandomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (avoidFirstId && deck.length > 1 && deck[0].id === avoidFirstId) {
    const swapIdx = 1 + cryptoRandomInt(deck.length - 1);
    [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
  }
  return deck;
}

function readLastTipId() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeLastTipId(id) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, id);
  } catch {
    // ignore storage failures (private browsing / quota)
  }
}

const ArchitectureRegenerateTip = ({ architecture, meta, isStale }) => {
  const prefersReducedMotion = useReducedMotion();
  const [dismissed, setDismissed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [cursor, setCursor] = useState(0);

  const pool = useMemo(
    () => buildTipPool({ architecture, meta, isStale }),
    [architecture, meta, isStale],
  );

  const [deck, setDeck] = useState(() => shuffleDeck(pool, readLastTipId()));
  const hasMountedRef = useRef(false);

  // Persist initial tip once; re-deal only when the architecture pool updates afterward
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (deck[0]) writeLastTipId(deck[0].id);
      return;
    }
    const fresh = shuffleDeck(pool, readLastTipId());
    setDeck(fresh);
    setCursor(0);
    if (fresh[0]) writeLastTipId(fresh[0].id);
  }, [pool]);

  // Cycle cleanly, reshuffling once a pass completes without repeating back-to-back
  useEffect(() => {
    if (dismissed || isHovered || prefersReducedMotion || deck.length <= 1) return undefined;
    const id = window.setTimeout(() => {
      if (cursor + 1 < deck.length) {
        const nextIdx = cursor + 1;
        setCursor(nextIdx);
        if (deck[nextIdx]) writeLastTipId(deck[nextIdx].id);
      } else {
        const lastShownId = deck[cursor]?.id || null;
        const reshuffled = shuffleDeck(pool, lastShownId);
        setDeck(reshuffled);
        setCursor(0);
        if (reshuffled[0]) writeLastTipId(reshuffled[0].id);
      }
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [dismissed, isHovered, prefersReducedMotion, deck, cursor, pool]);

  const currentTip = deck[cursor] || pool[0];
  if (!currentTip) return null;

  const Icon = currentTip.icon;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          key="arch-regen-slider"
          role="status"
          aria-live="polite"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 24, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18, scale: 0.96 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex relative h-11 max-w-[230px] xl:max-w-[340px] 2xl:max-w-[400px] rounded-xl bg-[#121317] border border-white/[0.1] px-3 items-center gap-2.5 overflow-hidden shrink min-w-0"
        >
          {/* Subtle top highlight hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]"
          />

          {/* Leading Icon + Live Dot */}
          <span className="relative flex h-6 w-6 items-center justify-center rounded-lg bg-white/[0.07] text-white shrink-0">
            <Icon className="w-3.5 h-3.5" strokeWidth={1.85} />
          </span>

          {/* Sliding Dynamic Content */}
          <div className="relative flex-1 min-w-0 overflow-hidden h-full flex items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentTip.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2 min-w-0 w-full"
              >
                <span className="hidden xl:inline-flex shrink-0 text-[9px] font-mono font-bold uppercase tracking-[0.14em] px-1.5 py-0.5 rounded bg-white/[0.07] text-zinc-300 leading-none">
                  {currentTip.tag}
                </span>
                <span className="text-[12px] font-medium text-zinc-200 truncate tracking-tight">
                  {currentTip.text}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Directional cue nudging softly toward Regenerate */}
          <motion.span
            aria-hidden="true"
            className="text-zinc-500 shrink-0 flex items-center"
            animate={prefersReducedMotion || isHovered ? { x: 0 } : { x: [0, 3, 0] }}
            transition={{ duration: 1.9, ease: 'easeInOut', repeat: Infinity }}
          >
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </motion.span>

          {/* Dismiss Button */}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss regenerate suggestion"
            className="w-5 h-5 rounded-md flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50"
          >
            <X className="w-3 h-3" strokeWidth={2.2} />
          </button>

          {/* Bottom Hairline Progress Indicator (GPU scaleX only) */}
          {!prefersReducedMotion && !isHovered && deck.length > 1 && (
            <motion.span
              key={`progress-${currentTip.id}-${cursor}`}
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-white/35"
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ArchitectureRegenerateTip;
