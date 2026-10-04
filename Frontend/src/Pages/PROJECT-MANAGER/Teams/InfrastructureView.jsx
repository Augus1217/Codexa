import React from 'react';
import { Server, Cloud, Container, Settings, Box, Database, HardDrive, Shield } from 'lucide-react';

const TYPE_CONFIG = {
  docker: { icon: Container, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  docker_compose: { icon: Container, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  kubernetes: { icon: Cloud, color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' },
  terraform: { icon: HardDrive, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
  nginx: { icon: Server, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  github_actions: { icon: Settings, color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20' },
  ci_cd: { icon: Settings, color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20' },
  serverless: { icon: Cloud, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  other: { icon: Box, color: 'text-theme-text-secondary', bg: 'bg-theme-bg-secondary', border: 'border-white/[0.05]' }
};

const InfrastructureView = ({ infrastructure = [], externalServices = [] }) => {
  if ((!infrastructure || infrastructure.length === 0) && (!externalServices || externalServices.length === 0)) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-theme-text-muted">
        <Server className="w-12 h-12 mb-2 opacity-50" />
        <p>No infrastructure or external services detected.</p>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col lg:flex-row bg-theme-bg-primary overflow-hidden">

      {/* Core Infrastructure */}
      <div className={`flex-1 overflow-y-auto scrollbar-none p-6 ${externalServices.length > 0 ? 'lg:border-r border-b lg:border-b-0 border-theme-border-primary/10' : ''}`}>
        {infrastructure.length > 0 ? (
          <div className="max-w-3xl mx-auto w-full">
            <div className="flex items-center gap-2 mb-6">
              <Server className="w-5 h-5 text-theme-text-primary" />
              <h2 className="text-lg font-black text-theme-text-primary">Core Infrastructure</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
              {infrastructure.map(infra => {
                const config = TYPE_CONFIG[infra.type] || TYPE_CONFIG.other;
                const Icon = config.icon;

                return (
                  <div key={infra.id} className="p-5 bg-theme-bg-secondary rounded-xl border border-white/[0.05] flex flex-col">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2.5 rounded-lg ${config.bg} ${config.border} border`}>
                        <Icon className={`w-5 h-5 ${config.color}`} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-theme-text-primary">{infra.name}</h3>
                        <p className="text-[10px] text-theme-text-muted uppercase tracking-wider font-bold">{infra.type.replace('_', ' ')}</p>
                      </div>
                    </div>

                    <div className="mt-auto space-y-2">
                      <p className="text-xs font-bold text-theme-text-secondary mb-1">Configuration Files</p>
                      {infra.files?.map((file, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 bg-theme-bg-primary rounded-lg border border-white/[0.05]">
                          <span className="w-1.5 h-1.5 rounded-full bg-theme-text-disabled shrink-0" />
                          <span className="text-xs text-theme-text-secondary font-mono truncate">{file}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-muted min-h-[300px]">
            <Server className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">No core infrastructure found.</p>
          </div>
        )}
      </div>

      {/* External Services */}
      <div className="flex-1 overflow-y-auto scrollbar-none p-6">
        {externalServices.length > 0 ? (
          <div className="max-w-3xl mx-auto w-full">
            <div className="flex items-center gap-2 mb-6">
              <Cloud className="w-5 h-5 text-theme-text-primary" />
              <h2 className="text-lg font-black text-theme-text-primary">External Services</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {externalServices.map(svc => (
                <div key={svc.id} className="p-4 bg-theme-bg-secondary rounded-xl border border-white/[0.05] hover:border-white/[0.1] transition-colors flex flex-col">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-sm font-bold text-theme-text-primary">{svc.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 bg-theme-bg-primary border border-white/[0.05] rounded text-theme-text-muted font-bold uppercase shrink-0">
                      {svc.category}
                    </span>
                  </div>

                  {svc.purpose && (
                    <p className="text-xs text-theme-text-secondary mb-4 flex-1">{svc.purpose}</p>
                  )}

                  <div className="mt-auto pt-3 border-t border-white/[0.05]">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-theme-text-muted">SDK:</span>
                      <span className="text-[10px] text-theme-text-primary font-mono bg-theme-bg-primary px-2 py-0.5 rounded border border-white/[0.05] truncate">{svc.sdk}</span>
                    </div>
                    {svc.usedBy && svc.usedBy.length > 0 && (
                      <div className="flex items-start gap-2 mt-2">
                        <span className="text-[10px] text-theme-text-muted mt-0.5 shrink-0">Used by:</span>
                        <div className="flex flex-wrap gap-1">
                          {svc.usedBy.map((app, i) => (
                            <span key={i} className="text-[10px] text-theme-text-secondary font-bold truncate max-w-[100px] bg-theme-bg-primary px-1.5 py-0.5 rounded border border-white/[0.02]">{app}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-muted min-h-[300px]">
            <Cloud className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">No external services detected.</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default InfrastructureView;
