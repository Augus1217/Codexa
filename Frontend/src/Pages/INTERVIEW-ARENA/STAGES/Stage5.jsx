import React, { useState, useMemo, memo } from "react";

import {
  Target,
  Rocket,
  TrendingUp,
  Award,
  GraduationCap,
  FolderGit2,
  BookOpen,
  BadgeCheck,
  Cloud,
  Clock,
  Brain,
  Lightbulb,
  ExternalLink,
  Sparkles,
  Users,
  Link as LinkIcon,
  CheckCircle2,
  ArrowUpRight,
  Medal,
  ChevronDown,
  Zap,
  DollarSign,
  Building2,
  Compass,
  AlertTriangle,
  ListChecks,
} from "lucide-react";

import { RoadmapShell } from "../../../components/Roadmap";

/* ------------------------------------------------------------------ */
/*  Design tokens (kept local so the file stays drop-in portable)      */
/* ------------------------------------------------------------------ */



/* ------------------------------------------------------------------ */
/*  Primitives                                                         */
/* ------------------------------------------------------------------ */

const Badge = memo(function Badge({ children, tone = "neutral", icon: Icon }) {
  if (children === undefined || children === null || children === "") return null;

  const tones = {
    neutral: "bg-white/[0.06] text-theme-text-primary/70 border-theme-border-primary/10",
    high: "bg-rose-500/10 text-rose-300 border-rose-400/20",
    medium: "bg-amber-500/10 text-amber-300 border-amber-400/20",
    low: "bg-emerald-500/10 text-emerald-300 border-emerald-400/20",
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-400/20",
    violet: "bg-violet-500/10 text-violet-300 border-violet-400/20",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide  ${tones[tone] || tones.neutral
        }`}
    >
      {Icon && <Icon className="h-3 w-3" strokeWidth={2.25} />}
      {children}
    </span>
  );
});

function impactTone(value) {
  const v = (value || "").toString().toLowerCase();
  if (v.includes("high")) return "high";
  if (v.includes("medium")) return "medium";
  if (v.includes("low")) return "low";
  return "neutral";
}

const SectionTitle = memo(function SectionTitle({ icon: Icon, title, subtitle, eyebrow }) {
  return (
    <div className="mb-8 flex items-start gap-4">
      {Icon && (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-theme-border-primary/10 bg-white/[0.03] ">
          <Icon className="h-5 w-5 text-cyan-300" strokeWidth={1.75} />
        </div>
      )}
      <div>
        {eyebrow && (
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.18em] text-theme-text-primary/40">
            {eyebrow}
          </p>
        )}
        <h2 className="text-xl font-semibold text-theme-text-primary sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1.5 text-sm text-theme-text-primary/50">{subtitle}</p>}
      </div>
    </div>
  );
});

const EmptyState = memo(function EmptyState({ icon: Icon = Compass, message = "Nothing to display yet" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-theme-border-primary/10 bg-white/[0.015] px-8 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-theme-border-primary/10 bg-white/[0.03]">
        <Icon className="h-5 w-5 text-theme-text-primary/30" strokeWidth={1.5} />
      </div>
      <p className="text-sm text-theme-text-primary/35">{message}</p>
    </div>
  );
});

function Section({ children, className = "" }) {
  return (
    <section


      className={`mx-auto w-full  px-6 py-14 sm:px-8 ${className}`}
    >
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero: Score ring + breakdown metrics                               */
/* ------------------------------------------------------------------ */

const ScoreRing = memo(function ScoreRing({ score = 0, size = 208 }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#scoreGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="bg-gradient-to-br from-white to-white/60 bg-clip-text text-5xl font-semibold tabular-nums text-transparent">
          {Math.round(clamped)}
        </span>
        <span className="mt-1 text-xs font-medium text-theme-text-primary/40">/ 100</span>
      </div>
    </div>
  );
});

const ProgressMetric = memo(function ProgressMetric({ label, value }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-theme-text-primary/60">{label}</span>
        <span className="font-medium tabular-nums text-theme-text-primary/90">{Math.round(clamped)}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div

          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400"
        />
      </div>
    </div>
  );
});

function ReadinessHero({ overall }) {
  const score = overall?.score;
  const status = overall?.status || overall?.label;
  const summary = overall?.summary || overall?.growthSummary;

  const breakdown = overall?.breakdown;
  const metrics = [
    { label: "Resume Quality", value: breakdown?.resumeQuality },
    { label: "Skill Coverage", value: breakdown?.skillCoverage },
    { label: "ATS Readiness", value: breakdown?.atsReadiness },
    { label: "Profile Completeness", value: breakdown?.profileCompleteness },
  ].filter((m) => m.value !== undefined && m.value !== null);

  if (score === undefined || score === null) {
    return (
      <Section>
        <EmptyState icon={Target} />
      </Section>
    );
  }

  return (
    <Section>
      <div

        className="relative overflow-hidden rounded-3xl border border-theme-border-primary/10 bg-white/[0.03] p-8  hover:border-cyan-400/30 hover:bg-white/[0.05] sm:p-12"
      >


        <div className="relative flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
            <Badge tone="cyan" icon={Sparkles}>
              Overall Readiness
            </Badge>
            <ScoreRing score={score} />
            {status && <p className="text-lg font-medium text-theme-text-primary/80">{status}</p>}
          </div>

          {metrics.length > 0 && (
            <div className="w-full max-w-md space-y-5">
              {metrics.map((m, i) => (
                <ProgressMetric key={i} label={m.label} value={m.value} />
              ))}
            </div>
          )}
        </div>

        {summary && (
          <div className="relative mt-10 rounded-2xl border border-theme-border-primary/10 bg-gradient-to-br from-cyan-500/[0.06] to-indigo-500/[0.06] p-6">
            <Sparkles className="mb-2 h-4 w-4 text-cyan-300" strokeWidth={2} />
            <p className="text-sm italic leading-relaxed text-theme-text-primary/70 sm:text-base">
              &ldquo;{summary}&rdquo;
            </p>
          </div>
        )}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Quick Wins                                                         */
/* ------------------------------------------------------------------ */

function QuickWinCard({ win, index }) {
  return (
    <div

      className="flex min-w-[260px] flex-1 flex-col gap-4 rounded-2xl border border-theme-border-primary/10 bg-white/[0.03] p-5  hover:border-cyan-400/30 hover:bg-white/[0.05]"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" strokeWidth={2} />
        <p className="text-sm font-medium leading-snug text-theme-text-primary/90">{win?.action}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {win?.impact && <Badge tone={impactTone(win.impact)}>{win.impact} Impact</Badge>}
        {win?.time && <Badge icon={Clock}>{win.time}</Badge>}
      </div>
    </div>
  );
}

function QuickWinsSection({ items }) {
  return (
    <Section>
      <SectionTitle icon={Zap} eyebrow="Momentum" title="Quick Wins Today" subtitle="Small changes, fast impact." />
      {items?.length ? (
        <div className="flex flex-wrap gap-4">
          {items.map((win, i) => (
            <QuickWinCard key={i} win={win} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Zap} />
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Roadmap (30 / 60 / 90)                                             */
/* ------------------------------------------------------------------ */

function ResourceCard({ resource }) {
  if (!resource?.name && !resource?.url) return null;
  return (
    <a
      href={resource?.url || "#"}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-3 rounded-xl border border-theme-border-primary/10 bg-white/[0.02] px-4 py-3 hover:border-cyan-400/30 hover:bg-white/[0.05]"
    >
      <div className="flex items-center gap-3">
        <BookOpen className="h-4 w-4 shrink-0 text-theme-text-primary/40" strokeWidth={1.75} />
        <div>
          <p className="text-sm font-medium text-theme-text-primary/85">{resource?.name}</p>
          {resource?.type && <p className="text-xs text-theme-text-primary/40">{resource.type}</p>}
        </div>
      </div>
      <ExternalLink className="h-4 w-4 shrink-0 text-theme-text-primary/30" />
    </a>
  );
}

function ExpandableSteps({ steps }) {
  const [open, setOpen] = useState(false);
  if (!steps?.length) return null;

  return (
    <div className="border-t border-theme-border-primary/10 pt-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-theme-text-primary/70">
          <ListChecks className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
          How to achieve
        </span>
        <span className={open ? "rotate-180" : ""}>
          <ChevronDown className="h-4 w-4 text-theme-text-primary/40" />
        </span>
      </button>

      {open && (
        <div

          className="overflow-hidden"
        >
          <ol className="mt-4 space-y-3">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-theme-text-primary/65">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/10 text-xs font-semibold text-cyan-300">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

    </div>
  );
}

function RoadmapCard({ item, index }) {
  return (
    <div

      className="flex flex-col gap-5 rounded-3xl border border-theme-border-primary/10 bg-white/[0.03] p-6  hover:border-cyan-400/30 hover:bg-white/[0.05]"
    >
      <div className="flex flex-wrap gap-2">
        {item?.priority && <Badge tone={impactTone(item.priority)}>{item.priority} Priority</Badge>}
        {item?.category && <Badge tone="violet">{item.category}</Badge>}
      </div>

      <div>
        <h3 className="text-base font-semibold text-theme-text-primary">{item?.title}</h3>
        {item?.whyItMatters && (
          <p className="mt-2 text-sm leading-relaxed text-theme-text-primary/55">{item.whyItMatters}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/5 bg-white/[0.015] p-4 text-sm sm:grid-cols-3">
        {item?.estimatedImpact && (
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wide text-theme-text-primary/35">
              <TrendingUp className="h-3.5 w-3.5" /> Impact
            </p>
            <p className="text-theme-text-primary/75">{item.estimatedImpact}</p>
          </div>
        )}
        {item?.timeToAchieve && (
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wide text-theme-text-primary/35">
              <Clock className="h-3.5 w-3.5" /> Time
            </p>
            <p className="text-theme-text-primary/75">{item.timeToAchieve}</p>
          </div>
        )}
        {item?.successMetric && (
          <div>
            <p className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wide text-theme-text-primary/35">
              <Target className="h-3.5 w-3.5" /> Success Metric
            </p>
            <p className="text-theme-text-primary/75">{item.successMetric}</p>
          </div>
        )}
      </div>

      <ExpandableSteps steps={item?.howToAchieve} />

      {item?.resource && <ResourceCard resource={item.resource} />}
    </div>
  );
}

function RoadmapColumn({ title, items }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2 rounded-2xl border border-theme-border-primary/10 bg-white/[0.02] px-4 py-3">
        <Rocket className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
        <h3 className="text-sm font-semibold tracking-wide text-theme-text-primary/85">{title}</h3>
      </div>
      {items?.length ? (
        <div className="flex flex-col gap-5">
          {items.map((item, i) => (
            <RoadmapCard key={i} item={item} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Rocket} message="Nothing to display yet" />
      )}
    </div>
  );
}

function RoadmapSection({ thirtyDay, sixtyDay, ninetyDay, quickWins, portfolioGaps, overallScore }) {
  // Combine all the plan items back into the expected Growth Plan format
  const roadmapData = {
    thirtyDayPlan: thirtyDay,
    sixtyDayPlan: sixtyDay,
    ninetyDayPlan: ninetyDay,
    quickWinsToday: quickWins,
    portfolioGaps: portfolioGaps,
    overallReadinessScore: overallScore
  };

  return (
    <Section>
      <SectionTitle
        icon={Compass}
        eyebrow="Interactive Plan"
        title="Your Readiness Roadmap"
        subtitle="A visual progression from where you are to where you're ready."
      />
      
      {/* Container for the roadmap canvas */}
      <div className="w-full h-[800px] mt-8 rounded-3xl overflow-hidden border border-theme-border-primary/10 bg-[#FAFAFA] relative shadow-2xl ring-1 ring-white/5">
        <div className="absolute inset-0 text-gray-900">
          <RoadmapShell jsonData={roadmapData} />
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Interview Preparation                                              */
/* ------------------------------------------------------------------ */

function InterviewCard({ area, index }) {
  return (
    <div

      className="flex flex-col gap-5 rounded-3xl border border-theme-border-primary/10 bg-white/[0.03] p-6  hover:border-cyan-400/30 hover:bg-white/[0.05]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold text-theme-text-primary">
          <Brain className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
          {area?.area}
        </h3>
        {area?.importance && <Badge tone={impactTone(area.importance)}>{area.importance}</Badge>}
      </div>

      {area?.topics?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {area.topics.map((topic, i) => (
            <span
              key={i}
              className="rounded-full border border-theme-border-primary/10 bg-white/[0.04] px-3 py-1 text-xs text-theme-text-primary/65"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      {area?.practiceStrategy && (
        <div className="rounded-2xl border border-white/5 bg-white/[0.015] p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-theme-text-primary/35">Practice Strategy</p>
          <p className="text-sm leading-relaxed text-theme-text-primary/70">{area.practiceStrategy}</p>
        </div>
      )}

      {area?.resources?.length > 0 && (
        <div className="flex flex-col gap-2">
          {area.resources.map((res, i) => (
            <ResourceCard key={i} resource={res} />
          ))}
        </div>
      )}
    </div>
  );
}

function InterviewPrepSection({ items }) {
  return (
    <Section>
      <SectionTitle
        icon={Brain}
        eyebrow="Prepare"
        title="Interview Preparation"
        subtitle="Focus areas ranked by how much they'll matter in the room."
      />
      {items?.length ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {items.map((area, i) => (
            <InterviewCard key={i} area={area} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Brain} />
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Portfolio Gaps                                                     */
/* ------------------------------------------------------------------ */

function GapCard({ gap, index }) {
  return (
    <div

      className="flex flex-col gap-4 rounded-3xl border border-amber-400/15 bg-gradient-to-br from-amber-500/[0.05] to-white/[0.02] p-6  hover:border-amber-400/30"
    >
      <div className="flex items-start gap-3">
        <Lightbulb className="h-7 w-7 shrink-0 text-amber-300" strokeWidth={1.5} />
        <div>
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-amber-300/70">
            <AlertTriangle className="h-3.5 w-3.5" /> Missing Gap
          </p>
          <h3 className="mt-1 text-base font-semibold text-theme-text-primary">{gap?.missingGap}</h3>
        </div>
      </div>
      {gap?.whyItMatters && (
        <p className="text-sm leading-relaxed text-theme-text-primary/60">{gap.whyItMatters}</p>
      )}
      {gap?.suggestedProject && (
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-theme-text-primary/35">Suggested Project</p>
          <p className="text-sm leading-relaxed text-theme-text-primary/75">{gap.suggestedProject}</p>
        </div>
      )}
    </div>
  );
}

function PortfolioGapSection({ items }) {
  return (
    <Section>
      <SectionTitle
        icon={FolderGit2}
        eyebrow="Build"
        title="Portfolio Gaps"
        subtitle="What's missing from your project story, and how to fill it."
      />
      {items?.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {items.map((gap, i) => (
            <GapCard key={i} gap={gap} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState icon={FolderGit2} />
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Certification Roadmap                                              */
/* ------------------------------------------------------------------ */

function CertCard({ cert, index, isLast }) {
  return (
    <div

      className="relative flex gap-6 pb-10 text-theme-text-primary"
    >
      <div className="flex flex-col items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10">
          <Medal className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
        </div>
        {!isLast && <div className="mt-2 w-px flex-1 bg-gradient-to-b from-white/15 to-transparent" />}
      </div>

      <div

        className="mb-2 flex-1 rounded-3xl border border-theme-border-primary/10 bg-white/[0.03] p-6  hover:border-cyan-400/30 hover:bg-white/[0.05]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-theme-text-primary">
              <BadgeCheck className="h-4 w-4 text-cyan-300" />
              {cert?.certification}
            </h3>
            {cert?.organization && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-theme-text-primary/45">
                <Building2 className="h-3.5 w-3.5" /> {cert.organization}
              </p>
            )}
          </div>
          <GraduationCap className="h-5 w-5 shrink-0 text-theme-text-primary/25" strokeWidth={1.5} />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {cert?.estimatedCost && (
            <Badge icon={DollarSign}>{cert.estimatedCost}</Badge>
          )}
          {cert?.completionTime && <Badge icon={Clock}>{cert.completionTime}</Badge>}
        </div>

        {cert?.studyPath && (
          <p className="mt-4 text-sm leading-relaxed text-theme-text-primary/60">{cert.studyPath}</p>
        )}
      </div>
    </div>
  );
}

function CertificationSection({ items }) {
  return (
    <Section>
      <SectionTitle
        icon={Award}
        eyebrow="Credentials"
        title="Certification Roadmap"
        subtitle="Credentials worth pursuing, in the order they'll pay off."
      />
      {items?.length ? (
        <div className="mx-auto max-w-3xl">
          {items.map((cert, i) => (
            <CertCard key={i} cert={cert} index={i} isLast={i === items.length - 1} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Award} />
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Networking Actions                                                 */
/* ------------------------------------------------------------------ */

function NetworkCard({ action, index }) {
  return (
    <div

      className="flex items-center gap-4 rounded-2xl border border-theme-border-primary/10 bg-white/[0.03] p-5  hover:border-cyan-400/30 hover:bg-white/[0.05]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-theme-border-primary/10 bg-white/[0.04]">
        <Users className="h-4 w-4 text-cyan-300" strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        {action?.platform && (
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-theme-text-primary/40">
            <LinkIcon className="h-3 w-3" /> {action.platform}
          </p>
        )}
        <p className="mt-0.5 truncate text-sm font-medium text-theme-text-primary/85">{action?.action}</p>
      </div>
      {action?.timeRequired && (
        <Badge icon={Clock}>{action.timeRequired}</Badge>
      )}
      <ArrowUpRight className="h-4 w-4 shrink-0 text-theme-text-primary/25" />
    </div>
  );
}

function NetworkingSection({ items }) {
  return (
    <Section>
      <SectionTitle
        icon={Users}
        eyebrow="Connect"
        title="Networking Actions"
        subtitle="Small, consistent moves that widen your reach."
      />
      {items?.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((action, i) => (
            <NetworkCard key={i} action={action} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Users} />
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/*  Root                                                                */
/* ------------------------------------------------------------------ */

export default function GrowthDashboard({ growthData }) {
  const data = growthData?.data.data.data;

  const overall = data?.overallReadinessScore;
  const quickWins = data?.quickWinsToday;
  const thirtyDay = data?.thirtyDayPlan;
  const sixtyDay = data?.sixtyDayPlan;
  const ninetyDay = data?.ninetyDayPlan;
  const interviewPrep = data?.interviewPrepPlan;
  const portfolioGaps = data?.portfolioGaps;
  const certifications = data?.certificationRoadmap;
  const networking = data?.networkingActions;

  return (
    <div className="min-h-screen bg-[#09090B]  font-sans antialiased">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_-10%,rgba(34,211,238,0.06),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(129,140,248,0.06),transparent_45%)]" />

      <header className="relative mx-auto w-full px-6 pt-14 sm:px-8">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300/70">
          <Sparkles className="h-3.5 w-3.5" />
          Growth Plan
        </div>
        <h1 className="mt-3 text-3xl font-semibold text-theme-text-primary sm:text-4xl">
          Your path to being interview-ready
        </h1>
        <p className="mt-2 max-w-xl text-sm text-theme-text-primary/45 sm:text-base">
          A personalized breakdown of where you stand and what moves the needle next.
        </p>
      </header>

      <main className="relative">
        <ReadinessHero overall={overall} />
        <QuickWinsSection items={quickWins} />
        <RoadmapSection 
          thirtyDay={thirtyDay} 
          sixtyDay={sixtyDay} 
          ninetyDay={ninetyDay} 
          quickWins={quickWins}
          portfolioGaps={portfolioGaps}
          overallScore={overall}
        />
        <InterviewPrepSection items={interviewPrep} />
        <PortfolioGapSection items={portfolioGaps} />
        <CertificationSection items={certifications} />
        <NetworkingSection items={networking} />
      </main>

      <footer className="relative mx-auto flex w-full  items-center justify-center px-6 py-14 sm:px-8">
        <p className="text-xs text-theme-text-primary/25">Generated from your resume analysis</p>
      </footer>
    </div>
  );
}