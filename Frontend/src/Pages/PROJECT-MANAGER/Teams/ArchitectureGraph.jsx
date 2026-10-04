import React, { useMemo, useCallback } from 'react';
import { ReactFlow, Controls, Background, useNodesState, useEdgesState, addEdge, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import { Server, Database, Cloud, Box, Layout, ArrowRight } from 'lucide-react';

const nodeWidth = 220;
const nodeHeight = 80;

const getLayoutedElements = (nodes, edges, direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const newNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    const newNode = {
      ...node,
      targetPosition: isHorizontal ? 'left' : 'top',
      sourcePosition: isHorizontal ? 'right' : 'bottom',
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };

    return newNode;
  });

  return { initialNodes: newNodes, initialEdges: edges };
};

// Custom Node Components
const CustomNode = ({ data, icon: Icon, colorClass, borderClass }) => (
  <div className={`px-4 py-3 shadow-lg rounded-xl bg-theme-bg-secondary border-2 ${borderClass} w-[220px]`}>
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${colorClass}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold text-theme-text-muted uppercase tracking-wider">{data.type}</div>
        <div className="text-sm font-bold text-theme-text-primary truncate">{data.label}</div>
      </div>
    </div>
    {data.subLabel && (
      <div className="mt-2 text-xs text-theme-text-secondary truncate">{data.subLabel}</div>
    )}
  </div>
);

const nodeTypes = {
  application: (props) => <CustomNode {...props} icon={Layout} colorClass="bg-blue-500" borderClass="border-blue-500/30" />,
  database: (props) => <CustomNode {...props} icon={Database} colorClass="bg-emerald-500" borderClass="border-emerald-500/30" />,
  service: (props) => <CustomNode {...props} icon={Cloud} colorClass="bg-purple-500" borderClass="border-purple-500/30" />,
  infrastructure: (props) => <CustomNode {...props} icon={Server} colorClass="bg-amber-500" borderClass="border-amber-500/30" />,
  module: (props) => <CustomNode {...props} icon={Box} colorClass="bg-gray-500" borderClass="border-gray-500/30" />
};

const ArchitectureGraph = ({ architecture }) => {
  const { initialNodes, initialEdges } = useMemo(() => {
    if (!architecture) return { initialNodes: [], initialEdges: [] };

    const nodes = [];
    const edges = [];

    // Applications
    architecture.applications?.forEach((app) => {
      nodes.push({
        id: app.id,
        type: 'application',
        data: { label: app.name, type: app.type || 'Application', subLabel: app.framework || app.path }
      });
    });

    // Databases
    architecture.databases?.forEach((db) => {
      nodes.push({
        id: db.id,
        type: 'database',
        data: { label: db.name, type: 'Database', subLabel: db.orm || db.type }
      });
    });

    // External Services
    architecture.externalServices?.forEach((svc) => {
      nodes.push({
        id: svc.id,
        type: 'service',
        data: { label: svc.name, type: 'External Service', subLabel: svc.category }
      });
    });

    // Infrastructure
    architecture.infrastructure?.forEach((infra) => {
      nodes.push({
        id: infra.id,
        type: 'infrastructure',
        data: { label: infra.name, type: 'Infrastructure', subLabel: infra.type }
      });
    });

    // Fallback if no components detected
    if (nodes.length === 0) {
      nodes.push({
        id: 'fallback-app',
        type: 'application',
        data: { label: 'Project', type: 'Application', subLabel: 'Codebase' }
      });
    }

    // Relationships
    const nodeIds = new Set(nodes.map(n => n.id));
    architecture.relationships?.forEach((rel, i) => {
      // Prevent orphan edges from crashing dagre layout
      if (nodeIds.has(rel.source) && nodeIds.has(rel.target)) {
        edges.push({
          id: `e${i}-${rel.source}-${rel.target}`,
          source: rel.source,
          target: rel.target,
          label: rel.label || rel.type,
          animated: rel.type === 'http' || rel.type === 'database',
          style: { stroke: '#888', strokeWidth: 2 },
          labelStyle: { fill: '#aaa', fontWeight: 700, fontSize: 10 },
          labelBgStyle: { fill: '#1a1a1a', fillOpacity: 0.8 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#888',
          },
        });
      }
    });

    return getLayoutedElements(nodes, edges, 'TB');
  }, [architecture]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  React.useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  if (!architecture) return null;

  return (
    <div className="absolute inset-0">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        className="bg-theme-bg-primary"
        minZoom={0.2}
      >
        <Controls className="bg-theme-bg-secondary border-theme-border-primary/20 fill-theme-text-primary" />
        <Background color="#333" gap={16} />
      </ReactFlow>
    </div>
  );
};

export default ArchitectureGraph;
