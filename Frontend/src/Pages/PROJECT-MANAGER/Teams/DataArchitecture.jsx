import React, { useState, useMemo } from 'react';
import { Database, Link2, Key, Table, Search, X, Layers, AlertCircle, LayoutGrid, Network, ExternalLink, Hash, Clock, FileCode } from 'lucide-react';
import { ReactFlow, MiniMap, Controls, Background, useNodesState, useEdgesState } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';

const getLayoutedElements = (nodes, edges, direction = 'LR') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  const nodeWidth = 280;
  const nodeHeight = 150;
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });
  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });
  return { nodes: layoutedNodes, edges };
};

const DataArchitecture = ({ dataModels = [], databases = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'unresolved'
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [viewMode, setViewMode] = useState('cards'); // 'cards', 'graph'

  // Extract computed relationships from models
  const computedRelationships = useMemo(() => {
    const rels = [];
    dataModels.forEach(model => {
      if (model.fields) {
        model.fields.forEach(field => {
          if (field.ref) {
            rels.push({
              source: model.name,
              target: field.ref,
              field: field.name,
              isArray: field.type?.includes('[') || false,
              evidence: model.evidence
            });
          }
        });
      }
    });
    return rels;
  }, [dataModels]);

  const unresolvedRefs = useMemo(() => {
    const knownModels = new Set(dataModels.map(m => m.name.toLowerCase()));
    const unresolved = new Set();
    computedRelationships.forEach(rel => {
      if (!knownModels.has(rel.target.toLowerCase())) {
        unresolved.add(rel.target);
      }
    });
    return Array.from(unresolved);
  }, [dataModels, computedRelationships]);

  const filteredModels = useMemo(() => {
    let result = [...dataModels];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(m => 
        m.name.toLowerCase().includes(term) ||
        m.file?.toLowerCase().includes(term) ||
        m.fields?.some(f => f.name.toLowerCase().includes(term) || f.ref?.toLowerCase().includes(term))
      );
    }
    if (filter === 'unresolved') {
      result = result.filter(m => m.fields?.some(f => f.ref && unresolvedRefs.includes(f.ref)));
    }
    return result;
  }, [dataModels, searchTerm, filter, unresolvedRefs]);

  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    if (viewMode !== 'graph') return { nodes: [], edges: [] };
    
    const nodes = dataModels.map(m => ({
      id: m.name,
      type: 'default',
      data: {
        label: (
          <div className="flex flex-col h-full bg-theme-bg-secondary p-3 rounded-lg border border-white/[0.1] w-[250px] text-left">
            <div className="flex items-center gap-2 mb-2 border-b border-white/[0.05] pb-2">
              <Table className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-sm text-theme-text-primary truncate">{m.name}</span>
            </div>
            <div className="flex-1 overflow-hidden">
              {m.fields?.slice(0, 4).map((f, i) => (
                <div key={i} className="flex justify-between text-[10px] mb-1">
                  <span className="text-theme-text-secondary truncate pr-2">{f.name}</span>
                  <span className="text-theme-text-muted font-mono">{f.ref ? `→ ${f.ref}` : f.type}</span>
                </div>
              ))}
              {m.fields?.length > 4 && (
                <div className="text-[10px] text-theme-text-muted italic mt-1">+{m.fields.length - 4} more fields</div>
              )}
            </div>
          </div>
        )
      },
      position: { x: 0, y: 0 }
    }));
    
    unresolvedRefs.forEach(ref => {
      nodes.push({
        id: ref,
        type: 'default',
        data: {
          label: (
            <div className="flex items-center gap-2 bg-rose-500/10 p-3 rounded-lg border border-rose-500/30 text-rose-400 w-[250px]">
              <AlertCircle className="w-4 h-4" />
              <span className="font-bold text-sm truncate">{ref}</span>
            </div>
          )
        },
        position: { x: 0, y: 0 }
      });
    });

    const edges = computedRelationships.map((rel, idx) => ({
      id: `e-${rel.source}-${rel.target}-${idx}`,
      source: rel.source,
      target: rel.target,
      label: rel.field,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#8b5cf6', strokeWidth: 2 },
      labelStyle: { fill: '#a78bfa', fontWeight: 500, fontSize: 10 },
      labelBgStyle: { fill: '#1a1a1a', fillOpacity: 0.8 },
      labelBgPadding: [4, 4],
      labelBgBorderRadius: 4,
    }));

    return getLayoutedElements(nodes, edges);
  }, [dataModels, computedRelationships, unresolvedRefs, viewMode]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  React.useEffect(() => {
    if (viewMode === 'graph') {
      const layouted = getLayoutedElements(initialNodes, initialEdges);
      setNodes(layouted.nodes);
      setEdges(layouted.edges);
    }
  }, [initialNodes, initialEdges, viewMode, setNodes, setEdges]);

  if (!dataModels || dataModels.length === 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-theme-text-muted">
        <Database className="w-12 h-12 mb-2 opacity-50" />
        <p>No database models detected.</p>
      </div>
    );
  }

  const primaryDb = databases[0] || { name: 'Database', type: 'mongodb', orm: 'Mongoose' };

  return (
    <div className="absolute inset-0 flex flex-col bg-theme-bg-primary overflow-hidden">
      {/* Top Summary Bar */}
      <div className="shrink-0 p-6 border-b border-white/[0.05]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20`}>
              <Database className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-theme-text-primary">Data Models</h2>
              <p className="text-sm text-theme-text-muted">
                {databases.length > 0 ? `Stored in ${databases.map(db => db.name).join(' & ')}` : 'Schema Definitions'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-2xl font-black text-theme-text-primary">{dataModels.length}</p>
              <p className="text-xs text-theme-text-muted font-medium uppercase tracking-wider">Models</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-black text-theme-text-primary">{computedRelationships.length}</p>
              <p className="text-xs text-theme-text-muted font-medium uppercase tracking-wider">Relationships</p>
            </div>
            {unresolvedRefs.length > 0 && (
              <div className="text-center">
                <p className="text-2xl font-black text-rose-400">{unresolvedRefs.length}</p>
                <p className="text-xs text-rose-400/70 font-medium uppercase tracking-wider">Unresolved</p>
              </div>
            )}
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-theme-bg-secondary p-1 rounded-lg border border-white/[0.05]">
            <button 
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${viewMode === 'cards' ? 'bg-theme-bg-primary text-theme-text-primary shadow-sm border border-white/[0.05]' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
            >
              <LayoutGrid className="w-4 h-4" /> Cards
            </button>
            <button 
              onClick={() => setViewMode('graph')}
              className={`px-3 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-colors ${viewMode === 'graph' ? 'bg-theme-bg-primary text-theme-text-primary shadow-sm border border-white/[0.05]' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
            >
              <Network className="w-4 h-4" /> Graph
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-theme-bg-secondary border border-white/[0.05] rounded-lg p-1">
              <button 
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-md text-sm font-bold transition-colors ${filter === 'all' ? 'bg-white/10 text-white' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
              >
                All
              </button>
              <button 
                onClick={() => setFilter('unresolved')}
                className={`px-3 py-1.5 rounded-md text-sm font-bold transition-colors flex items-center gap-1 ${filter === 'unresolved' ? 'bg-rose-500/20 text-rose-400' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
              >
                Has Unresolved
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-muted" />
              <input 
                type="text" 
                placeholder="Search models, fields..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-theme-bg-secondary border border-white/[0.05] rounded-lg pl-9 pr-4 py-2 text-sm text-theme-text-primary placeholder:text-theme-text-muted focus:outline-none focus:border-white/[0.1] w-[250px]"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-text-muted hover:text-theme-text-primary">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden flex">
        {viewMode === 'graph' ? (
          <div className="flex-1 h-full relative">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              fitView
              className="bg-theme-bg-primary"
            >
              <Background color="#333" gap={16} />
              <Controls className="bg-theme-bg-secondary border-white/[0.1] fill-white" />
              <MiniMap className="bg-theme-bg-secondary" maskColor="rgba(0,0,0,0.2)" />
            </ReactFlow>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-none p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredModels.map((model) => {
                const relations = computedRelationships.filter(r => r.source === model.name);
                const hasUnresolved = model.fields?.some(f => f.ref && unresolvedRefs.includes(f.ref));
                
                return (
                  <div 
                    key={model.id} 
                    onClick={() => setSelectedEntity(model)}
                    className={`bg-theme-bg-secondary rounded-xl border ${hasUnresolved ? 'border-rose-500/30' : 'border-white/[0.05] hover:border-white/[0.1]'} overflow-hidden flex flex-col cursor-pointer transition-colors`}
                  >
                    <div className="p-4 border-b border-white/[0.05] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Table className={`w-4 h-4 ${hasUnresolved ? 'text-rose-400' : 'text-emerald-400'}`} />
                        <span className="font-bold text-theme-text-primary text-base">{model.name}</span>
                      </div>
                      <span className="text-[10px] text-theme-text-muted bg-theme-bg-primary px-2 py-1 rounded border border-white/[0.05]" title={model.file}>
                        {model.file?.split('/').pop()}
                      </span>
                    </div>
                    <div className="p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-1.5 text-theme-text-secondary">
                          <Layers className="w-4 h-4 text-theme-text-muted" />
                          <span>{model.fields?.length || 0} fields</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-theme-text-secondary">
                          <Link2 className="w-4 h-4 text-purple-400" />
                          <span>{relations.length} relationships</span>
                        </div>
                      </div>
                      
                      {/* Top fields preview */}
                      <div className="mt-2 space-y-1.5">
                        {model.fields?.filter(f => f.name.toLowerCase().includes('id') || f.ref).slice(0, 3).map((f, i) => (
                          <div key={i} className="flex items-center justify-between text-xs bg-theme-bg-primary/50 px-2 py-1.5 rounded">
                            <span className="text-theme-text-secondary font-mono truncate mr-2 flex items-center gap-1">
                              {f.name.toLowerCase() === '_id' || f.name.toLowerCase() === 'id' ? <Key className="w-3 h-3 text-amber-400" /> : null}
                              {f.name}
                            </span>
                            <span className="text-theme-text-muted font-mono">{f.ref ? `→ ${f.ref}` : f.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {unresolvedRefs.map(ref => (
                <div key={ref} className="bg-rose-500/5 rounded-xl border border-rose-500/20 overflow-hidden flex flex-col justify-center items-center p-6 text-center">
                  <AlertCircle className="w-8 h-8 text-rose-400 mb-3" />
                  <h3 className="font-bold text-rose-400 text-lg mb-1">{ref}</h3>
                  <p className="text-xs text-rose-400/70">Unresolved Reference</p>
                  <p className="text-[10px] text-theme-text-muted mt-2">Referenced by {computedRelationships.filter(r => r.target === ref).length} models</p>
                </div>
              ))}
            </div>
            
            {filteredModels.length === 0 && unresolvedRefs.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-theme-text-muted">
                <Search className="w-8 h-8 mb-3 opacity-20" />
                <p>No models match your search.</p>
              </div>
            )}
          </div>
        )}

        {/* Side Panel */}
        {selectedEntity && (
          <div className="w-[450px] shrink-0 border-l border-white/[0.05] bg-theme-bg-secondary flex flex-col h-full absolute right-0 top-0 shadow-2xl z-10 animate-in slide-in-from-right-8 duration-200">
            <div className="p-6 border-b border-white/[0.05] flex items-start justify-between bg-theme-bg-primary">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Table className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-2xl font-black text-theme-text-primary">{selectedEntity.name}</h3>
                </div>
                <div className="flex items-center gap-2 text-xs text-theme-text-muted">
                  <FileCode className="w-3 h-3" />
                  <span className="font-mono">{selectedEntity.file}</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedEntity(null)}
                className="p-2 text-theme-text-disabled hover:text-theme-text-primary hover:bg-white/5 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto scrollbar-none p-6 space-y-8">
              {/* Fields */}
              <div>
                <h4 className="text-sm font-bold text-theme-text-primary mb-4 flex items-center gap-2 uppercase tracking-wider">
                  <Layers className="w-4 h-4 text-blue-400" /> 
                  Fields ({selectedEntity.fields?.length || 0})
                </h4>
                <div className="space-y-2">
                  {selectedEntity.fields?.map((field, idx) => (
                    <div key={idx} className="bg-theme-bg-primary border border-white/[0.05] rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          {field.name.toLowerCase() === 'id' || field.name.toLowerCase() === '_id' ? (
                            <Key className="w-4 h-4 text-amber-400" />
                          ) : field.ref ? (
                            <Link2 className="w-4 h-4 text-purple-400" />
                          ) : null}
                          <span className={`font-mono text-sm ${field.required ? 'text-theme-text-primary font-bold' : 'text-theme-text-secondary'}`}>
                            {field.name}
                          </span>
                        </div>
                        {field.required && (
                          <span className="text-[9px] font-bold uppercase tracking-wider text-rose-400 bg-rose-400/10 px-1.5 py-0.5 rounded">Required</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-mono text-emerald-400/80 bg-emerald-400/10 px-1.5 py-0.5 rounded">{field.type}</span>
                        {field.ref && (
                          <span className="flex items-center gap-1 text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded">
                            → {field.ref}
                          </span>
                        )}
                        {field.default && (
                          <span className="text-theme-text-muted font-mono italic">
                            default: {field.default}
                          </span>
                        )}
                        {field.enum && (
                          <span className="text-amber-400/80 font-mono text-[10px]">
                            enum: {field.enum.join(' | ')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Relationships Source */}
              {computedRelationships.filter(r => r.source === selectedEntity.name).length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-theme-text-primary mb-4 flex items-center gap-2 uppercase tracking-wider">
                    <Network className="w-4 h-4 text-purple-400" /> 
                    Outgoing References
                  </h4>
                  <div className="space-y-2">
                    {computedRelationships.filter(r => r.source === selectedEntity.name).map((rel, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm bg-theme-bg-primary p-3 rounded-lg border border-white/[0.05]">
                        <span className="font-bold text-theme-text-primary min-w-[100px]">{rel.source}</span>
                        <div className="flex-1 flex flex-col items-center">
                          <span className="text-[10px] text-theme-text-muted font-mono bg-theme-bg-secondary px-2 py-0.5 rounded-full border border-white/[0.05] -mb-2 relative z-10">
                            {rel.field} {rel.isArray ? '([ ])' : ''}
                          </span>
                          <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-500/50 to-purple-500/50 relative">
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 border-t border-r border-purple-500/50 rotate-45"></div>
                          </div>
                        </div>
                        <span className={`font-bold min-w-[100px] ${unresolvedRefs.includes(rel.target) ? 'text-rose-400' : 'text-theme-text-primary'}`}>
                          {rel.target}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Relationships Target */}
              {computedRelationships.filter(r => r.target === selectedEntity.name).length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-theme-text-primary mb-4 flex items-center gap-2 uppercase tracking-wider">
                    <Link2 className="w-4 h-4 text-cyan-400" /> 
                    Incoming References
                  </h4>
                  <div className="space-y-2">
                    {computedRelationships.filter(r => r.target === selectedEntity.name).map((rel, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm bg-theme-bg-primary p-3 rounded-lg border border-white/[0.05]">
                        <span className="font-bold text-theme-text-primary min-w-[100px]">{rel.source}</span>
                        <div className="flex-1 flex flex-col items-center">
                          <span className="text-[10px] text-theme-text-muted font-mono bg-theme-bg-secondary px-2 py-0.5 rounded-full border border-white/[0.05] -mb-2 relative z-10">
                            {rel.field} {rel.isArray ? '([ ])' : ''}
                          </span>
                          <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-cyan-500/50 relative">
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 border-t border-r border-cyan-500/50 rotate-45"></div>
                          </div>
                        </div>
                        <span className="font-bold text-theme-text-primary min-w-[100px]">{rel.target}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataArchitecture;
