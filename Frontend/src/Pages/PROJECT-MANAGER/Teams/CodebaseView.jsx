import React, { useState, useMemo } from 'react';
import { FolderCode, Layers, FileCode, Box, Code, ExternalLink, Network, Database, Globe, Play, Table } from 'lucide-react';
import FilesView from './FilesView';

const CodebaseView = ({ architecture, repository }) => {
  const [activeMode, setActiveMode] = useState('modules'); // 'modules' or 'files'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState(null);

  const modules = architecture?.modules || [];
  const files = architecture?.files || [];
  const apis = (architecture?.flows || []).filter(f => f.type === 'http');
  const dataModels = architecture?.dataModels || [];

  // Filter modules
  const filteredModules = useMemo(() => {
    return modules.filter(m => 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      m.type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [modules, searchTerm]);

  // If no modules selected, default to first (if not searching)
  React.useEffect(() => {
    if (!selectedModule && filteredModules.length > 0) {
      setSelectedModule(filteredModules[0]);
    }
  }, [filteredModules, selectedModule]);

  // Derived module data
  const moduleData = useMemo(() => {
    if (!selectedModule) return null;
    
    // Support both the new semantic schema (moduleId / files array) and old physical schema (path)
    const modFiles = files.filter(f => 
      f.moduleId === selectedModule.id || 
      selectedModule.files?.includes(f.path) ||
      (selectedModule.path && f.path.startsWith(selectedModule.path + '/'))
    );
    
    // Connect APIs to module by checking if any step file is in modFiles
    const modApis = apis.filter(flow => flow.steps?.some(step => modFiles.some(f => f.path === step.file)));
    
    // Connect Data Models to module
    const modModels = dataModels.filter(model => modFiles.some(f => f.path === model.file));

    // Group files by directory
    const filesByDir = {};
    modFiles.forEach(f => {
      const parts = f.path.split('/');
      const dir = parts.length > 1 ? parts.slice(0, -1).join('/') : '/';
      if (!filesByDir[dir]) filesByDir[dir] = [];
      filesByDir[dir].push(f);
    });

    return {
      files: modFiles,
      apis: modApis,
      models: modModels,
      filesByDir
    };
  }, [selectedModule, files, apis, dataModels]);

  const openGitHubFile = (filePath) => {
    if (!repository?.owner || !repository?.name) return;
    const branch = repository.defaultBranch || 'main';
    window.open(`https://github.com/${repository.owner}/${repository.name}/blob/${branch}/${filePath}`, '_blank');
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-theme-bg-primary">
      {/* Top Header - Mode Switcher */}
      <div className="flex items-center justify-between p-4 border-b border-theme-border-primary/10 bg-theme-bg-secondary/50 shrink-0">
        <div className="flex items-center gap-2">
          <FolderCode className="w-5 h-5 text-theme-text-secondary" />
          <h2 className="text-lg font-bold text-theme-text-primary">Codebase Explorer</h2>
        </div>
        
        <div className="flex items-center bg-theme-bg-tertiary p-1 rounded-lg border border-white/[0.05]">
          <button
            onClick={() => setActiveMode('modules')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${
              activeMode === 'modules' ? 'bg-theme-bg-primary text-theme-text-primary shadow-sm' : 'text-theme-text-muted hover:text-theme-text-secondary'
            }`}
          >
            <Layers className="w-4 h-4" />
            Modules
          </button>
          <button
            onClick={() => setActiveMode('files')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${
              activeMode === 'files' ? 'bg-theme-bg-primary text-theme-text-primary shadow-sm' : 'text-theme-text-muted hover:text-theme-text-secondary'
            }`}
          >
            <Code className="w-4 h-4" />
            Files
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 relative flex overflow-hidden">
        {activeMode === 'files' ? (
          <FilesView files={files} modules={modules} />
        ) : (
          <>
            {/* Modules List Pane */}
            <div className="w-80 border-r border-theme-border-primary/10 overflow-hidden flex flex-col bg-theme-bg-secondary/30 shrink-0">
              <div className="p-4 border-b border-theme-border-primary/10">
                <input
                  type="text"
                  placeholder="Search modules..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 bg-theme-bg-primary border border-theme-border-primary/20 rounded-lg text-sm text-theme-text-primary focus:outline-none focus:border-theme-text-primary transition-colors"
                />
              </div>
              
              <div className="flex-1 overflow-y-auto scrollbar-none p-2 space-y-1">
                {filteredModules.length === 0 ? (
                  <div className="p-4 text-center text-sm text-theme-text-muted">No modules found.</div>
                ) : (
                  filteredModules.map(mod => (
                    <button
                      key={mod.id}
                      onClick={() => setSelectedModule(mod)}
                      className={`w-full text-left p-3 rounded-xl transition-all border ${
                        selectedModule?.id === mod.id 
                          ? 'bg-theme-bg-primary border-blue-500/20 shadow-sm' 
                          : 'bg-transparent border-transparent hover:bg-theme-bg-primary/50'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className={`font-bold truncate ${selectedModule?.id === mod.id ? 'text-theme-text-primary' : 'text-theme-text-secondary'}`}>
                          {mod.name}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold border ${
                          mod.type === 'backend' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          mod.type === 'frontend' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          'bg-purple-500/10 text-purple-400 border-purple-500/20'
                        }`}>
                          {mod.type}
                        </span>
                      </div>
                      <p className="text-xs text-theme-text-muted line-clamp-1 mb-2">
                        {mod.purpose || 'Component module.'}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-theme-text-muted font-medium">
                        <span className="flex items-center gap-1"><FileCode className="w-3 h-3" /> {mod.fileCount} files</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Module Details Pane */}
            <div className="flex-1 overflow-y-auto scrollbar-none p-8">
              {!selectedModule || !moduleData ? (
                <div className="flex flex-col items-center justify-center h-full text-theme-text-muted">
                  <div className="max-w-xl text-center">
                    <Box className="w-16 h-16 mb-6 mx-auto text-blue-500 opacity-50" />
                    <h2 className="text-2xl font-black text-theme-text-primary mb-4">New to this codebase?</h2>
                    <p className="text-theme-text-secondary text-sm leading-relaxed mb-8">
                      Start by exploring the major semantic modules automatically detected from your repository structure, imports, and exports. We group related files together so you can understand the architecture faster.
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 text-left">
                      {filteredModules.slice(0, 4).map((mod, idx) => (
                        <button 
                          key={mod.id}
                          onClick={() => setSelectedModule(mod)}
                          className="p-4 bg-theme-bg-secondary border border-white/[0.05] rounded-xl hover:bg-theme-bg-tertiary hover:border-blue-500/30 transition-all flex flex-col items-start group"
                        >
                          <span className="text-xs font-bold text-blue-400 mb-2">0{idx + 1}</span>
                          <span className="text-sm font-bold text-theme-text-primary group-hover:text-blue-400 transition-colors">
                            {mod.name}
                          </span>
                          <span className="text-xs text-theme-text-muted line-clamp-1 mt-1">
                            {mod.purpose}
                          </span>
                        </button>
                      ))}
                    </div>

                    {filteredModules.length > 0 && (
                      <button 
                        onClick={() => setSelectedModule(filteredModules[0])}
                        className="mt-8 px-6 py-2.5 bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:bg-blue-400 transition-all"
                      >
                        Start Tour
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto">
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`text-xs px-2.5 py-1 uppercase font-bold rounded-lg border ${
                        selectedModule.type === 'backend' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        selectedModule.type === 'frontend' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        'bg-purple-500/10 text-purple-400 border-purple-500/20'
                      }`}>
                        {selectedModule.type} Module
                      </span>
                    </div>
                    <h1 className="text-3xl font-black text-theme-text-primary mb-3">
                      {selectedModule.name}
                    </h1>
                    <p className="text-theme-text-secondary text-sm leading-relaxed mb-6">
                      {selectedModule.purpose}
                    </p>
                    
                    {/* Stats */}
                    <div className="flex gap-4">
                      <div className="bg-theme-bg-secondary border border-white/[0.05] rounded-xl p-4 flex-1 flex items-center gap-3">
                        <div className="bg-theme-bg-primary p-2 rounded-lg"><FileCode className="w-5 h-5 text-blue-400" /></div>
                        <div>
                          <div className="text-xl font-black text-theme-text-primary">{moduleData.files.length}</div>
                          <div className="text-[10px] text-theme-text-muted uppercase font-bold">Source Files</div>
                        </div>
                      </div>
                      <div className="bg-theme-bg-secondary border border-white/[0.05] rounded-xl p-4 flex-1 flex items-center gap-3">
                        <div className="bg-theme-bg-primary p-2 rounded-lg"><Globe className="w-5 h-5 text-purple-400" /></div>
                        <div>
                          <div className="text-xl font-black text-theme-text-primary">{moduleData.apis.length}</div>
                          <div className="text-[10px] text-theme-text-muted uppercase font-bold">APIs</div>
                        </div>
                      </div>
                      <div className="bg-theme-bg-secondary border border-white/[0.05] rounded-xl p-4 flex-1 flex items-center gap-3">
                        <div className="bg-theme-bg-primary p-2 rounded-lg"><Database className="w-5 h-5 text-emerald-400" /></div>
                        <div>
                          <div className="text-xl font-black text-theme-text-primary">{moduleData.models.length}</div>
                          <div className="text-[10px] text-theme-text-muted uppercase font-bold">Data Models</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Connected APIs */}
                  {moduleData.apis.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-sm font-bold text-theme-text-primary mb-4 flex items-center gap-2">
                        <Globe className="w-4 h-4 text-theme-text-muted" /> APIs
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {moduleData.apis.map((api, idx) => {
                          const method = api.http?.method || 'GET';
                          const path = api.http?.path || api.name;
                          // Find the file that matches this module, or take the first evidence file
                          const displayFile = api.steps?.find(s => s.type === 'route' || s.type === 'controller')?.file || api.evidence?.[0] || 'Unknown source';
                          
                          return (
                            <div key={idx} className="flex flex-col bg-theme-bg-secondary border border-white/[0.05] rounded-xl p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                                  method === 'GET' ? 'bg-blue-500/20 text-blue-400' :
                                  method === 'POST' ? 'bg-emerald-500/20 text-emerald-400' :
                                  method === 'DELETE' ? 'bg-red-500/20 text-red-400' :
                                  'bg-amber-500/20 text-amber-400'
                                }`}>{method}</span>
                                <span className="text-xs font-mono text-theme-text-primary truncate">{path}</span>
                              </div>
                              <span className="text-[10px] text-theme-text-muted font-mono truncate">{displayFile.split('/').pop()}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Connected Models */}
                  {moduleData.models.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-sm font-bold text-theme-text-primary mb-4 flex items-center gap-2">
                        <Database className="w-4 h-4 text-theme-text-muted" /> Data Models
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {moduleData.models.map((model, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-theme-bg-secondary border border-white/[0.05] rounded-lg px-3 py-2">
                            <Table className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm font-bold text-theme-text-primary">{model.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Source Files */}
                  <div>
                    <h3 className="text-sm font-bold text-theme-text-primary mb-4 flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-theme-text-muted" /> Source Files
                    </h3>
                    <div className="bg-theme-bg-secondary border border-white/[0.05] rounded-xl overflow-hidden">
                      {Object.entries(moduleData.filesByDir).map(([dir, dirFiles], i) => (
                        <div key={dir} className={i !== 0 ? 'border-t border-white/[0.05]' : ''}>
                          <div className="px-4 py-2 bg-theme-bg-tertiary/50 text-xs font-mono text-theme-text-muted">
                            {dir}/
                          </div>
                          <div className="divide-y divide-white/[0.02]">
                            {dirFiles.map(file => (
                              <div key={file.path} className="px-4 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                                <div className="flex flex-col min-w-0">
                                  <div className="flex items-center gap-2">
                                    <FileCode className="w-4 h-4 text-theme-text-muted shrink-0" />
                                    <span className="text-sm text-theme-text-primary font-mono truncate">
                                      {file.path.split('/').pop()}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-1 ml-6">
                                    {file.semanticRole && file.semanticRole !== 'UNKNOWN' && (
                                      <span className="text-[9px] font-bold uppercase tracking-wider text-theme-text-muted bg-theme-bg-primary px-1.5 py-0.5 rounded border border-white/[0.05]">
                                        {file.semanticRole}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <button 
                                  onClick={() => openGitHubFile(file.path)}
                                  className="p-1.5 rounded-md text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-primary opacity-0 group-hover:opacity-100 transition-all shrink-0"
                                  title="View on GitHub"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CodebaseView;
