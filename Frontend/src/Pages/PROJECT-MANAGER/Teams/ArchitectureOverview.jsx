import React, { useMemo } from 'react';
import {
  Box,
  Database,
  Globe,
  Code2,
  Server,
  Shield,
  Layers,
  FileCode2,
  ArrowUpRight,
} from 'lucide-react';

function cleanList(items) {
  const seen = new Set();
  const out = [];
  for (const raw of items || []) {
    const label = typeof raw === 'string' ? raw.trim() : raw?.name?.trim?.() || '';
    if (!label || label.toLowerCase() === 'undefined' || label.toLowerCase() === 'null') continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(label);
  }
  return out;
}

function formatTechStack(rawStack, applications, technologies) {
  const fromRaw = String(rawStack || '')
    .split(/[+,·|]/)
    .map((s) => s.trim())
    .filter((s) => s && s.toLowerCase() !== 'undefined' && s.toLowerCase() !== 'null');
  const unique = cleanList(fromRaw);
  if (unique.length > 0) return unique.join(' · ');

  const fromApps = cleanList((applications || []).map((a) => a.framework));
  if (fromApps.length > 0) return fromApps.join(' · ');

  const fromTech = cleanList(technologies).slice(0, 4);
  if (fromTech.length > 0) return fromTech.join(' · ');

  return 'Architecture Overview';
}

function formatSummary(ov, architecture) {
  const raw = String(ov?.summary || '').trim();
  const hasArtifact = /\bundefined\b|\bnull\b/i.test(raw);
  if (raw && !hasArtifact) return raw;

  const { applications = [], databases = [], externalServices = [], infrastructure = [] } = architecture || {};
  const sentences = [];

  const appParts = cleanList(
    applications.map((a) => {
      const fw = a.framework && a.framework.toLowerCase() !== 'undefined' ? a.framework : '';
      const kind = a.type && a.type.toLowerCase() !== 'undefined' ? a.type.toLowerCase() : 'app';
      return fw ? `${fw} ${kind}` : kind;
    }),
  );
  if (appParts.length > 0) {
    sentences.push(`Composed of ${appParts.join(', ')}.`);
  }

  const dbParts = cleanList(
    databases.map((db) => {
      const name = db?.name || db?.type || db?.engine || '';
      const orm = db?.orm && db.orm.toLowerCase() !== 'undefined' ? db.orm : '';
      if (name && orm && name.toLowerCase() !== orm.toLowerCase()) return `${name} (${orm})`;
      return name || orm;
    }),
  );
  if (dbParts.length > 0) {
    sentences.push(`Data persistence uses ${dbParts.join(', ')}.`);
  }

  const extParts = cleanList(externalServices.map((s) => (typeof s === 'string' ? s : s?.name)));
  if (extParts.length > 0) {
    sentences.push(`External integrations include ${extParts.join(', ')}.`);
  }

  const infraParts = cleanList(infrastructure.map((s) => (typeof s === 'string' ? s : s?.name || s?.type)));
  if (infraParts.length > 0) {
    sentences.push(`Infrastructure runs with ${infraParts.join(', ')}.`);
  }

  return sentences.join(' ') || raw.replace(/\bundefined\b/gi, '').replace(/\s+/g, ' ').trim();
}

const MetricCard = ({ label, value, icon: Icon }) => (
  <div className="bg-[#111215] hover:bg-[#16171c] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors duration-200 group">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-medium text-zinc-400 tracking-wide">{label}</span>
      <Icon className="w-4 h-4 text-zinc-600 group-hover:text-zinc-300 transition-colors shrink-0" strokeWidth={1.75} />
    </div>
    <p className="text-[28px] font-semibold tracking-tight text-white tabular-nums leading-none">
      {value}
    </p>
  </div>
);

const ArchitectureOverview = ({ architecture, repositoryMeta }) => {
  const { overview, applications, databases, externalServices, security } = architecture || {};
  const ov = overview || {};

  const techList = useMemo(() => cleanList(ov.technologies), [ov.technologies]);
  const stackTitle = useMemo(
    () => formatTechStack(ov.techStack, applications, techList),
    [ov.techStack, applications, techList],
  );
  const summaryText = useMemo(
    () => formatSummary(ov, architecture),
    [ov, architecture],
  );

  if (!architecture) return null;

  const metrics = [
    { label: 'Applications', value: ov.applicationCount ?? applications?.length ?? 0, icon: Layers },
    { label: 'APIs', value: ov.apiCount ?? 0, icon: Globe },
    { label: 'Databases', value: ov.databaseCount ?? databases?.length ?? 0, icon: Database },
    { label: 'External Services', value: ov.externalServiceCount ?? externalServices?.length ?? 0, icon: Server },
    { label: 'Dependencies', value: ov.dependencyCount ?? 0, icon: Box },
    { label: 'Languages', value: ov.languageCount ?? 0, icon: Code2 },
    { label: 'Source Files', value: ov.fileCount ?? 0, icon: FileCode2 },
    { label: 'Services', value: ov.serviceCount ?? 0, icon: Shield },
  ];

  const securityTags = [
    security?.hasJWT && 'JWT',
    security?.hasOAuth && 'OAuth',
    security?.hasRBAC && 'RBAC',
    security?.hasSessions && 'Sessions',
  ].filter(Boolean);

  return (
    <div className="absolute inset-0 overflow-y-auto scrollbar-none py-6 md:py-8 px-1 space-y-10">
      {/* Minimal Linear-style Header */}
      <header className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
          Project Architecture
        </span>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-white">
          {stackTitle}
        </h2>
        {repositoryMeta?.fullName && (
          <p className="text-sm text-zinc-500 font-mono mt-0.5">{repositoryMeta.fullName}</p>
        )}
      </header>

      {/* Monochrome Metric Grid */}
      <section aria-label="Architecture metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
          />
        ))}
      </section>

      {/* Summary */}
      {summaryText && (
        <section className="bg-[#111215] rounded-2xl p-6 md:p-7 space-y-2.5">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
            Summary
          </h3>
          <p className="text-[15px] text-zinc-300 leading-relaxed max-w-4xl">
            {summaryText}
          </p>
        </section>
      )}

      {/* Detected Technologies */}
      {techList.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
              Technologies
            </h3>
            <span className="text-xs text-zinc-600 tabular-nums">{techList.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {techList.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1.5 bg-[#111215] hover:bg-[#1a1b21] text-zinc-300 hover:text-white text-xs font-medium rounded-lg transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Applications */}
      {applications && applications.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
              Applications
            </h3>
            <span className="text-xs text-zinc-600 tabular-nums">{applications.length}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {applications.map((app, i) => {
              const showPath = app.path && app.path.toLowerCase() !== String(app.name || '').toLowerCase();
              return (
                <div
                  key={`${app.name}-${i}`}
                  className="bg-[#111215] hover:bg-[#16171c] rounded-2xl p-5 flex flex-col gap-3.5 transition-colors duration-200 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Layers className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors shrink-0" strokeWidth={1.75} />
                      <span className="text-[15px] font-semibold text-white truncate">{app.name}</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-300 transition-colors shrink-0" />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {app.type && (
                      <span className="text-[10px] px-2.5 py-1 rounded-md bg-white/[0.06] text-zinc-300 font-medium uppercase tracking-wider">
                        {app.type}
                      </span>
                    )}
                    {app.framework && app.framework.toLowerCase() !== 'undefined' && (
                      <span className="text-[10px] px-2.5 py-1 rounded-md bg-white/[0.04] text-zinc-400 font-medium">
                        {app.framework}
                      </span>
                    )}
                  </div>

                  {showPath && (
                    <p className="text-xs text-zinc-500 font-mono truncate mt-auto pt-1">
                      {app.path}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Security */}
      {security?.authMechanism && (
        <section className="space-y-3.5">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
            Security
          </h3>
          <div className="bg-[#111215] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-zinc-400 shrink-0" strokeWidth={1.75} />
              <div>
                <p className="text-sm font-semibold text-white">{security.authMechanism}</p>
                <p className="text-xs text-zinc-500">Detected authentication mechanism</p>
              </div>
            </div>
            {securityTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {securityTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-2.5 py-1 rounded-md bg-white/[0.06] text-zinc-200 font-medium uppercase tracking-wider"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Recommended Entry Points */}
      {ov.entryPoints && ov.entryPoints.length > 0 && (
        <section className="space-y-3.5 pb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
              Starting Files
            </h3>
            <span className="text-xs text-zinc-600 tabular-nums">{ov.entryPoints.length}</span>
          </div>
          <div className="bg-[#111215] rounded-2xl p-2 space-y-0.5">
            {ov.entryPoints.map((entry, i) => (
              <div
                key={`${entry}-${i}`}
                className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl hover:bg-white/[0.04] transition-colors"
              >
                <span className="w-5 text-[11px] font-mono text-zinc-600 tabular-nums text-right shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <FileCode2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" strokeWidth={1.75} />
                <span className="text-[13px] text-zinc-300 font-mono truncate">{entry}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ArchitectureOverview;
