import React, { useState } from 'react';
import { Layers, Folder, FileCode, ChevronRight, Hash } from 'lucide-react';

const ServiceExplorer = ({ modules = [], files = [], onSelectNode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState(null);

  if (!modules || modules.length === 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-theme-text-muted">
        <Layers className="w-12 h-12 mb-2 opacity-50" />
        <p>No semantic modules detected.</p>
      </div>
    );
  }

  // Filter modules
  const filteredModules = modules.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.type.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));

  // Get files for selected module
  const moduleFiles = selectedModule ? files.filter(f => f.path.startsWith(selectedModule.path + '/')) : [];

  return (
    <div className="absolute inset-0 flex bg-theme-bg-primary">
      
      {/* Module List */}
      <div className="w-80 border-r border-theme-border-primary/10 overflow-hidden flex flex-col bg-theme-bg-secondary/30 shrink-0">
        <div className="p-4 border-b border-theme-border-primary/10 bg-theme-bg-secondary/50">
          <input
            type="text"
            placeholder="Search modules..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 bg-theme-bg-primary border border-theme-border-primary/20 rounded-lg text-sm text-theme-text-primary focus:outline-none focus:border-theme-text-primary transition-colors"
          />
        </div>
        
        <div className="flex-1 overflow-y-auto scrollbar-none p-2 space-y-1">
          {filteredModules.map(mod => (
            <button
              key={mod.id}
              onClick={() => setSelectedModule(mod)}
              className={`w-full text-left p-3 rounded-lg transition-colors flex items-center justify-between group ${
                selectedModule?.id === mod.id 
                  ? 'bg-theme-bg-primary border border-white/[0.08] shadow-sm' 
                  : 'hover:bg-theme-bg-primary/50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Folder className={`w-4 h-4 shrink-0 ${selectedModule?.id === mod.id ? 'text-blue-400' : 'text-theme-text-muted group-hover:text-theme-text-secondary'}`} />
                <div className="min-w-0">
                  <p className={`text-sm font-bold truncate ${selectedModule?.id === mod.id ? 'text-theme-text-primary' : 'text-theme-text-secondary'}`}>
                    {mod.name}
                  </p>
                  <p className="text-[10px] text-theme-text-muted uppercase tracking-wider font-bold mt-0.5">{mod.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] bg-theme-bg-secondary px-2 py-0.5 rounded-full text-theme-text-muted font-mono">{mod.fileCount}</span>
                <ChevronRight className={`w-3 h-3 ${selectedModule?.id === mod.id ? 'text-theme-text-primary' : 'text-theme-text-disabled'}`} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Module Detail */}
      <div className="flex-1 overflow-y-auto scrollbar-none bg-theme-bg-primary p-6">
        {!selectedModule ? (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-muted">
            <Layers className="w-10 h-10 mb-3 opacity-50" />
            <p className="text-sm font-medium">Select a module to view details</p>
          </div>
        ) : (
          <div className="max-w-4xl">
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold uppercase rounded-lg">
                {selectedModule.type}
              </span>
              <span className="text-sm text-theme-text-muted font-mono">{selectedModule.path}</span>
            </div>
            
            <h2 className="text-2xl font-black text-theme-text-primary mb-8">{selectedModule.name}</h2>

            <div className="bg-theme-bg-secondary rounded-xl border border-white/[0.05] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.02]">
                <h3 className="text-sm font-bold text-theme-text-primary flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-theme-text-muted" />
                  Files in this module
                </h3>
                <span className="text-xs text-theme-text-muted bg-theme-bg-primary px-2 py-1 rounded">{moduleFiles.length} files</span>
              </div>
              
              <div className="divide-y divide-white/[0.03]">
                {moduleFiles.length === 0 ? (
                  <div className="p-8 text-center text-sm text-theme-text-muted">No specific files indexed for this module.</div>
                ) : (
                  moduleFiles.map((file, i) => (
                    <div key={i} className="flex items-center justify-between p-3 hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileCode className="w-4 h-4 text-theme-text-muted shrink-0" />
                        <span className="text-sm text-theme-text-secondary font-mono truncate cursor-pointer hover:text-blue-400" onClick={() => onSelectNode && onSelectNode({ type: 'file', data: file })}>
                          {file.path.replace(selectedModule.path + '/', '')}
                        </span>
                      </div>
                      {file.size > 0 && (
                        <span className="text-[10px] text-theme-text-disabled font-mono ml-4 shrink-0">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceExplorer;
