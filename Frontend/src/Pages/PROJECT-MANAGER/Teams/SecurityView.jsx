import React from 'react';
import { Shield, Key, Lock, Network, CheckCircle2, AlertCircle } from 'lucide-react';

const SecurityView = ({ security }) => {
  if (!security) return null;

  return (
    <div className="absolute inset-0 p-6 overflow-y-auto scrollbar-none bg-theme-bg-primary">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Main Banner */}
        <div className="flex items-center gap-4 p-5 bg-gradient-to-r from-theme-bg-secondary to-theme-bg-primary rounded-2xl border border-white/[0.05]">
          <div className="p-3 bg-theme-bg-primary rounded-xl shadow-lg border border-white/[0.05]">
            <Shield className="w-8 h-8 text-green-400" />
          </div>
          <div>
            <h2 className="text-xl font-black text-theme-text-primary">Security Architecture</h2>
            <p className="text-sm text-theme-text-muted">Detected authentication and authorization mechanisms</p>
          </div>
        </div>

        {/* Auth Mechanism */}
        {security.authMechanism && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-theme-bg-secondary rounded-xl border border-white/[0.05]">
              <div className="flex items-center gap-2 mb-4">
                <Key className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-theme-text-primary">Primary Mechanism</h3>
              </div>
              <p className="text-2xl font-black text-theme-text-primary">{security.authMechanism}</p>
              
              <div className="mt-4 flex flex-wrap gap-2">
                {security.hasJWT && <span className="flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-green-500/10 text-green-400 border border-green-500/20 font-bold uppercase"><CheckCircle2 className="w-3 h-3" /> JSON Web Tokens</span>}
                {security.hasOAuth && <span className="flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold uppercase"><CheckCircle2 className="w-3 h-3" /> OAuth Providers</span>}
                {security.hasSessions && <span className="flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold uppercase"><CheckCircle2 className="w-3 h-3" /> Cookie Sessions</span>}
                {security.hasRBAC && <span className="flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 font-bold uppercase"><CheckCircle2 className="w-3 h-3" /> Role-Based Access</span>}
              </div>
            </div>

            <div className="p-5 bg-theme-bg-secondary rounded-xl border border-white/[0.05]">
              <div className="flex items-center gap-2 mb-4">
                <Lock className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-bold text-theme-text-primary">Libraries & Dependencies</h3>
              </div>
              {security.authLibraries && security.authLibraries.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {security.authLibraries.map((lib, i) => (
                    <span key={i} className="text-xs px-3 py-1.5 rounded-lg bg-theme-bg-primary text-theme-text-secondary border border-white/[0.05] font-mono">
                      {lib}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-theme-text-muted">No specific security libraries detected.</p>
              )}
            </div>
          </div>
        )}

        {/* Middleware */}
        {security.middlewareFiles && security.middlewareFiles.length > 0 && (
          <div className="p-5 bg-theme-bg-secondary rounded-xl border border-white/[0.05]">
            <div className="flex items-center gap-2 mb-4">
              <Network className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-theme-text-primary">Security Middleware</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {security.middlewareFiles.map((file, i) => (
                <div key={i} className="flex items-center gap-2 p-3 bg-theme-bg-primary rounded-lg border border-white/[0.05]">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  <span className="text-sm text-theme-text-secondary font-mono truncate">{file}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Protected Routes */}
        {security.protectedRoutes && security.protectedRoutes.length > 0 && (
          <div className="p-5 bg-theme-bg-secondary rounded-xl border border-white/[0.05]">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-4 h-4 text-red-400" />
              <h3 className="text-sm font-bold text-theme-text-primary">Protected Routes ({security.protectedRoutes.length})</h3>
            </div>
            <div className="max-h-[300px] overflow-y-auto scrollbar-none space-y-2 pr-2">
              {security.protectedRoutes.map((route, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-theme-bg-primary rounded-lg border border-white/[0.05]">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black px-2 py-0.5 rounded border bg-theme-bg-secondary text-theme-text-primary border-white/[0.1] min-w-[50px] text-center">
                      {route.method}
                    </span>
                    <span className="text-sm text-theme-text-primary font-mono">{route.path}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-theme-text-muted font-mono">{route.file?.split('/').pop()}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 font-bold">
                      {route.authType || 'Auth required'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurityView;
