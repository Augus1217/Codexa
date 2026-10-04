import React, { useState, useMemo } from 'react';
import { ArrowDown, Play, ChevronRight, FileCode, Database, Globe, Shield, Server, User, Zap, Search, Lock, Unlock, CheckCircle2, AlertCircle } from 'lucide-react';

const STEP_CONFIG = {
  client:     { icon: User,     color: 'bg-blue-500',    border: 'border-blue-500/30' },
  route:      { icon: Globe,    color: 'bg-emerald-500', border: 'border-emerald-500/30' },
  middleware: { icon: Shield,   color: 'bg-amber-500',   border: 'border-amber-500/30' },
  controller: { icon: Server,   color: 'bg-purple-500',  border: 'border-purple-500/30' },
  service:    { icon: Zap,      color: 'bg-pink-500',    border: 'border-pink-500/30' },
  database:   { icon: Database, color: 'bg-cyan-500',    border: 'border-cyan-500/30' },
  external:   { icon: Globe,    color: 'bg-orange-500',  border: 'border-orange-500/30' },
  response:   { icon: ArrowDown,color: 'bg-gray-500',    border: 'border-gray-500/30' },
};

const METHOD_COLORS = {
  GET: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  POST: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  PUT: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  PATCH: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  DELETE: 'bg-red-500/10 text-red-400 border-red-500/20',
  USE: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

const FlowExplorer = ({ flows = [], onSelectNode }) => {
  const [selectedFlow, setSelectedFlow] = useState(null);
  const [selectedStep, setSelectedStep] = useState(null);
  const [expandedDomain, setExpandedDomain] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, http, websocket, background_job

  // Filter and Group flows
  const groupedFlows = useMemo(() => {
    const groups = {};
    const filtered = flows.filter(flow => {
      if (filterType !== 'all' && flow.type !== filterType) return false;
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      
      return (
        flow.name?.toLowerCase().includes(term) ||
        flow.category?.toLowerCase().includes(term) ||
        flow.http?.path?.toLowerCase().includes(term) ||
        flow.http?.method?.toLowerCase().includes(term) ||
        flow.steps?.some(s => 
          s.name?.toLowerCase().includes(term) || 
          s.file?.toLowerCase().includes(term) ||
          s.detail?.toLowerCase().includes(term)
        )
      );
    });

    filtered.forEach(f => {
      const cat = f.category || 'general';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(f);
    });
    return groups;
  }, [flows, searchTerm, filterType]);

  const categories = Object.keys(groupedFlows).sort();

  if (!flows || flows.length === 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-theme-text-muted">
        <Play className="w-12 h-12 mb-4 opacity-50 text-amber-500" />
        <p className="text-sm font-medium">No application flows detected.</p>
        <p className="text-xs mt-2 opacity-70">Ensure backend analysis successfully parsed routes and controllers.</p>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex bg-theme-bg-primary">
      {/* Left Sidebar */}
      <div className="w-80 flex flex-col border-r border-theme-border-primary/10 bg-theme-bg-secondary/30 shrink-0">
        
        {/* Search and Filters */}
        <div className="p-4 border-b border-white/[0.05]">
          <h3 className="text-xs font-bold text-theme-text-muted uppercase tracking-wider mb-3">Application Flows ({flows.length})</h3>
          
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-muted" />
            <input
              type="text"
              placeholder="Search flows, APIs, files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-theme-bg-primary border border-theme-border-primary/20 rounded-lg text-xs text-theme-text-primary focus:outline-none focus:border-theme-text-primary transition-colors"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar mask-edges">
            {['all', 'http', 'websocket', 'background_job'].map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors whitespace-nowrap ${filterType === t ? 'bg-theme-bg-primary text-theme-text-primary border border-white/[0.05]' : 'text-theme-text-muted hover:text-theme-text-secondary'}`}
              >
                {t === 'all' ? 'All' : t.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Flow List */}
        <div className="flex-1 overflow-y-auto scrollbar-none px-2 py-4 space-y-1">
          {categories.length === 0 ? (
            <div className="text-center text-xs text-theme-text-muted mt-10">No matching flows found.</div>
          ) : (
            categories.map(category => (
              <div key={category} className="mb-2">
                <button
                  onClick={() => setExpandedDomain(expandedDomain === category ? null : category)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-primary/50 transition-colors rounded-lg uppercase tracking-wider"
                >
                  <div className="flex items-center gap-2">
                    <span>{category}</span>
                    <span className="text-[9px] bg-theme-bg-primary px-1.5 py-0.5 rounded-md border border-white/[0.05]">{groupedFlows[category].length}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${expandedDomain === category ? 'rotate-90' : ''}`} />
                </button>
                
                {expandedDomain === category && (
                  <div className="mt-1 space-y-0.5 pl-2 border-l border-white/[0.05] ml-2">
                    {groupedFlows[category].map((flow, idx) => (
                      <button
                        key={flow.id || idx}
                        onClick={() => { setSelectedFlow(flow); setSelectedStep(null); }}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors flex flex-col gap-1 ${
                          selectedFlow?.id === flow.id 
                            ? 'bg-theme-bg-primary text-theme-text-primary border border-white/[0.08]' 
                            : 'text-theme-text-secondary hover:bg-theme-bg-primary/50 hover:text-theme-text-primary'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Play className={`w-3 h-3 shrink-0 ${selectedFlow?.id === flow.id ? 'text-emerald-500' : 'text-theme-text-muted'}`} />
                          <span className={`font-bold truncate ${selectedFlow?.id === flow.id ? 'text-theme-text-primary' : 'text-theme-text-secondary'}`}>{flow.name}</span>
                        </div>
                        {flow.type === 'http' && flow.http && (
                           <div className="flex items-center gap-1.5 ml-5 overflow-hidden">
                             <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border ${METHOD_COLORS[flow.http.method] || METHOD_COLORS.GET} shrink-0`}>
                               {flow.http.method}
                             </span>
                             <span className="text-[10px] font-mono text-theme-text-muted truncate">{flow.http.path}</span>
                           </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Pane: Flow Visualization */}
      <div className="flex-1 overflow-y-auto scrollbar-none p-6 bg-theme-bg-primary">
        {!selectedFlow ? (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-muted">
            <Play className="w-10 h-10 mb-3 opacity-50" />
            <p className="text-sm font-medium">Select a flow to visualize</p>
            <p className="text-xs mt-1">See how requests travel through the application</p>
          </div>
        ) : (
          <div className="max-w-4xl">
            {/* Flow Header */}
            <div className="mb-8 border-b border-white/[0.05] pb-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-theme-bg-tertiary rounded uppercase tracking-wider text-theme-text-muted border border-white/[0.05]">{selectedFlow.category}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-theme-bg-tertiary rounded uppercase tracking-wider text-theme-text-muted border border-white/[0.05]">{selectedFlow.type}</span>
                    {selectedFlow.status === 'complete' ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded uppercase tracking-wider flex items-center gap-1 border border-emerald-500/20"><CheckCircle2 className="w-3 h-3" /> Complete</span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded uppercase tracking-wider flex items-center gap-1 border border-amber-500/20"><AlertCircle className="w-3 h-3" /> Partial</span>
                    )}
                  </div>
                  <h2 className="text-2xl font-black text-theme-text-primary mb-1">{selectedFlow.name}</h2>
                </div>
              </div>

              {selectedFlow.type === 'http' && selectedFlow.http && (
                <div className="flex items-center gap-4 bg-theme-bg-secondary p-4 rounded-xl border border-white/[0.05]">
                  <span className={`px-3 py-1 rounded font-black text-sm border ${METHOD_COLORS[selectedFlow.http.method] || METHOD_COLORS.GET}`}>
                    {selectedFlow.http.method}
                  </span>
                  <span className="text-base font-mono text-theme-text-primary flex-1">{selectedFlow.http.path}</span>
                  {selectedFlow.http.framework && (
                    <span className="text-xs text-theme-text-muted font-bold px-2 py-1 bg-theme-bg-primary rounded">{selectedFlow.http.framework}</span>
                  )}
                  {selectedFlow.http.authentication && (
                    <span className="text-xs text-amber-400 font-bold px-2 py-1 bg-theme-bg-primary rounded flex items-center gap-1 border border-amber-500/20">
                      <Lock className="w-3 h-3" /> {selectedFlow.http.authentication}
                    </span>
                  )}
                </div>
              )}
            </div>

            <h3 className="text-sm font-bold text-theme-text-primary mb-4 flex items-center gap-2">
              Execution Trace <span className="text-[10px] bg-theme-bg-secondary px-2 py-0.5 rounded-full text-theme-text-muted">{selectedFlow.steps?.length || 0} steps</span>
            </h3>

            {/* Step Visualization */}
            <div className="space-y-0">
              {selectedFlow.steps?.map((step, idx) => {
                const config = STEP_CONFIG[step.type] || STEP_CONFIG.response;
                const Icon = config.icon;
                const isSelected = selectedStep?.id === step.id;
                const isLast = idx === selectedFlow.steps.length - 1;

                return (
                  <div key={step.id || idx}>
                    <button
                      onClick={() => setSelectedStep(isSelected ? null : step)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all text-left border ${
                        isSelected 
                          ? `bg-theme-bg-secondary ${config.border}` 
                          : 'bg-theme-bg-primary border-white/[0.02] hover:border-white/[0.05] hover:bg-theme-bg-secondary/50'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${config.color} shrink-0`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-theme-text-primary">{step.name}</p>
                        {step.detail && <p className="text-xs text-theme-text-muted mt-0.5 truncate">{step.detail}</p>}
                      </div>
                      {step.file && (
                        <span className="text-[10px] text-theme-text-muted font-mono bg-theme-bg-secondary px-2 py-1 rounded border border-white/[0.05] shrink-0 max-w-[180px] truncate">
                          {step.file.split('/').pop()}
                        </span>
                      )}
                    </button>

                    {/* Expanded Step Detail */}
                    {isSelected && (
                      <div className="ml-14 mr-4 mb-4 mt-2 p-5 bg-theme-bg-secondary rounded-xl border border-white/[0.05] shadow-lg">
                        <div className="space-y-3 text-xs">
                          <div><span className="text-theme-text-muted uppercase tracking-wider text-[10px] font-bold block mb-1">Role Type</span> <span className="text-theme-text-primary font-bold capitalize bg-theme-bg-primary px-2 py-1 rounded">{step.type}</span></div>
                          
                          {step.relationship && (
                            <div><span className="text-theme-text-muted uppercase tracking-wider text-[10px] font-bold block mb-1">Relationship</span> <span className="text-emerald-400 font-bold">{step.relationship}</span></div>
                          )}

                          {step.symbol && (
                            <div><span className="text-theme-text-muted uppercase tracking-wider text-[10px] font-bold block mb-1">Target Symbol</span> <span className="text-theme-text-primary font-mono bg-theme-bg-primary px-2 py-1 rounded border border-white/[0.05]">{step.symbol}()</span></div>
                          )}

                          {step.evidence && step.evidence.length > 0 && (
                            <div>
                              <span className="text-theme-text-muted uppercase tracking-wider text-[10px] font-bold block mb-1">Evidence / Files</span>
                              <div className="space-y-1">
                                {step.evidence.map((e, i) => (
                                  <span key={i} className="block text-theme-text-secondary font-mono text-[10px] bg-theme-bg-primary px-2 py-1.5 rounded border border-white/[0.02]">{e}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          {step.file && (
                            <div className="pt-2 mt-2 border-t border-white/[0.05]">
                              <div className="flex items-center gap-2">
                                <span className="text-theme-text-muted uppercase tracking-wider text-[10px] font-bold">Source</span>
                                <span className="text-theme-text-primary font-mono bg-theme-bg-primary px-2 py-1 rounded">{step.file}{step.lineStart ? `:${step.lineStart}` : ''}</span>
                                {onSelectNode && (
                                  <button 
                                    onClick={() => onSelectNode({ type: 'file', data: { path: step.file } })}
                                    className="text-blue-400 hover:text-blue-300 ml-auto flex items-center gap-1 font-bold bg-blue-500/10 px-2 py-1 rounded"
                                  >
                                    <FileCode className="w-3 h-3" /> Open File
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Connector Arrow */}
                    {!isLast && (
                      <div className="flex justify-center py-2">
                        <ArrowDown className="w-5 h-5 text-theme-text-disabled/50" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FlowExplorer;
