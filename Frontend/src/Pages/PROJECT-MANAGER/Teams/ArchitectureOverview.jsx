import React from 'react';
import { Box, Database, Globe, Code, Server, Shield, Layers, ArrowRight, Sparkles, FileCode } from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="flex items-center gap-3 p-4 bg-theme-bg-secondary rounded-xl border border-white/[0.05] hover:border-white/[0.1] transition-colors">
    <div className={`p-2.5 rounded-lg ${color}`}>
      <Icon className="w-4 h-4 text-white" />
    </div>
    <div>
      <p className="text-2xl font-black text-theme-text-primary leading-none">{value}</p>
      <p className="text-[11px] text-theme-text-muted font-medium mt-1">{label}</p>
    </div>
  </div>
);

const ArchitectureOverview = ({ architecture, repositoryMeta, onStartTour }) => {
  if (!architecture) return null;

  const { overview, applications, databases, externalServices, infrastructure, security } = architecture;
  const ov = overview || {};

  return (
    <div className="absolute inset-0 overflow-y-auto scrollbar-none p-6">
      {/* Hero Section */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Project Architecture</span>
        </div>
        <h2 className="text-2xl font-black text-theme-text-primary mb-2">
          {ov.techStack || 'Architecture Analysis'}
        </h2>
        {repositoryMeta?.fullName && (
          <p className="text-sm text-theme-text-muted font-medium">{repositoryMeta.fullName}</p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <StatCard label="Applications" value={ov.applicationCount || applications?.length || 0} icon={Layers} color="bg-blue-500" />
        <StatCard label="APIs" value={ov.apiCount || 0} icon={Globe} color="bg-emerald-500" />
        <StatCard label="Databases" value={ov.databaseCount || databases?.length || 0} icon={Database} color="bg-purple-500" />
        <StatCard label="External Services" value={ov.externalServiceCount || externalServices?.length || 0} icon={Server} color="bg-amber-500" />
        <StatCard label="Dependencies" value={ov.dependencyCount || 0} icon={Box} color="bg-pink-500" />
        <StatCard label="Languages" value={ov.languageCount || 0} icon={Code} color="bg-cyan-500" />
        <StatCard label="Source Files" value={ov.fileCount || 0} icon={FileCode} color="bg-indigo-500" />
        <StatCard label="Services" value={ov.serviceCount || 0} icon={Shield} color="bg-rose-500" />
      </div>

      {/* Summary */}
      {ov.summary && (
        <div className="mb-8 p-5 bg-theme-bg-secondary rounded-xl border border-white/[0.05]">
          <h3 className="text-sm font-bold text-theme-text-primary mb-3 flex items-center gap-2">
            <ArrowRight className="w-4 h-4 text-theme-text-muted" />
            Architecture Summary
          </h3>
          <p className="text-sm text-theme-text-secondary leading-relaxed">{ov.summary}</p>
        </div>
      )}

      {/* Technologies */}
      {ov.technologies && ov.technologies.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-bold text-theme-text-primary mb-3">Detected Technologies</h3>
          <div className="flex flex-wrap gap-2">
            {ov.technologies.map((tech, i) => (
              <span key={i} className="px-3 py-1.5 bg-theme-bg-secondary text-theme-text-secondary text-xs font-bold rounded-lg border border-white/[0.05]">
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Applications */}
      {applications && applications.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-bold text-theme-text-primary mb-3">Applications</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {applications.map((app, i) => (
              <div key={i} className="p-4 bg-theme-bg-secondary rounded-xl border border-white/[0.05]">
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-4 h-4 text-blue-400" />
                  <span className="font-bold text-theme-text-primary">{app.name}</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold uppercase">{app.type}</span>
                  {app.framework && <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">{app.framework}</span>}
                </div>
                <p className="text-xs text-theme-text-muted mt-2 font-mono">{app.path}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Overview */}
      {security && security.authMechanism && (
        <div className="mb-8">
          <h3 className="text-sm font-bold text-theme-text-primary mb-3">Security</h3>
          <div className="p-4 bg-theme-bg-secondary rounded-xl border border-white/[0.05]">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-green-400" />
              <span className="font-bold text-theme-text-primary">Authentication: {security.authMechanism}</span>
            </div>
            <div className="flex gap-2 flex-wrap mt-2">
              {security.hasJWT && <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20 font-bold">JWT</span>}
              {security.hasOAuth && <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">OAuth</span>}
              {security.hasRBAC && <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">RBAC</span>}
              {security.hasSessions && <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold">Sessions</span>}
            </div>
          </div>
        </div>
      )}

      {/* Entry Points */}
      {ov.entryPoints && ov.entryPoints.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-bold text-theme-text-primary mb-3">Recommended Starting Files</h3>
          <div className="space-y-2">
            {ov.entryPoints.map((entry, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-theme-bg-secondary rounded-lg border border-white/[0.05] group hover:border-white/[0.1] transition-colors">
                <span className="w-6 h-6 flex items-center justify-center rounded-full bg-theme-bg-primary text-[10px] font-bold text-theme-text-muted border border-white/[0.05]">{i + 1}</span>
                <FileCode className="w-4 h-4 text-theme-text-muted" />
                <span className="text-sm text-theme-text-secondary font-mono">{entry}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Start Tour CTA */}
      {onStartTour && (
        <div className="p-5 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl border border-blue-500/20">
          <h3 className="text-sm font-bold text-theme-text-primary mb-1">New to this project?</h3>
          <p className="text-xs text-theme-text-muted mb-4">Follow a guided walkthrough of the architecture to understand how this application works.</p>
          <button
            onClick={onStartTour}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-bold rounded-lg hover:bg-blue-400 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Start Guided Tour
          </button>
        </div>
      )}
    </div>
  );
};

export default ArchitectureOverview;
