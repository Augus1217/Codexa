import React, { useMemo, useState, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  Handle,
  Position,
  MarkerType,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Server,
  Database,
  Cloud,
  Layers,
  Box,
  ArrowUpRight,
} from 'lucide-react';

const HUB_WIDTH = 216;
const HUB_HEIGHT = 60;
const LEAF_WIDTH = 236;
const LEAF_HEIGHT = 58;
const ROOT_WIDTH = 228;
const ROOT_HEIGHT = 62;
const BRANCH_OFFSET_X = 295; // Distance from center spine (x=0) to leaf center edge
const ROW_STEP = 76;
const SECTION_GAP = 86;

const CATEGORY_ICONS = {
  root: Box,
  applications: Layers,
  databases: Database,
  externalServices: Cloud,
  infrastructure: Server,
};

function cleanLabel(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === 'undefined' || trimmed.toLowerCase() === 'null') {
    return fallback;
  }
  return trimmed;
}

const HiddenHandle = ({ type, position, id }) => (
  <Handle
    type={type}
    position={position}
    id={id}
    className="!w-1.5 !h-1.5 !bg-transparent !border-0 !min-w-0 !min-h-0"
  />
);

const RootNode = ({ data }) => (
  <div
    style={{ width: ROOT_WIDTH, minHeight: ROOT_HEIGHT }}
    className="relative px-5 py-3.5 rounded-2xl bg-white text-black shadow-[0_14px_44px_rgba(255,255,255,0.12)] flex flex-col items-center justify-center text-center select-none"
  >
    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
      Architecture
    </span>
    <span className="text-[15px] font-bold tracking-tight text-black truncate max-w-full mt-0.5">
      {data.label}
    </span>
    <HiddenHandle type="source" position={Position.Bottom} id="bottom" />
  </div>
);

const HubNode = ({ data }) => {
  const Icon = CATEGORY_ICONS[data.category] || Layers;
  const active = data.isHighlighted;
  return (
    <div
      style={{ width: HUB_WIDTH, minHeight: HUB_HEIGHT }}
      className={`relative px-4 py-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer select-none transition-all duration-200 ${
        active
          ? 'bg-white text-black shadow-[0_12px_36px_rgba(255,255,255,0.16)] scale-[1.03]'
          : 'bg-[#0e1015] hover:bg-[#161922] text-white shadow-[0_10px_28px_rgba(0,0,0,0.65)]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
            active ? 'bg-black/10 text-black' : 'bg-white/[0.07] text-zinc-200'
          }`}
        >
          <Icon className="w-3.5 h-3.5" strokeWidth={1.85} />
        </span>
        <span className="text-[13px] font-semibold tracking-tight truncate">
          {data.label}
        </span>
      </div>
      <span
        className={`text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-md shrink-0 ${
          active ? 'bg-black/10 text-black' : 'bg-white/[0.06] text-zinc-400'
        }`}
      >
        {data.count}
      </span>

      <HiddenHandle type="target" position={Position.Top} id="top" />
      <HiddenHandle type="source" position={Position.Bottom} id="bottom" />
      <HiddenHandle type="source" position={Position.Left} id="left" />
      <HiddenHandle type="source" position={Position.Right} id="right" />
    </div>
  );
};

const LeafNode = ({ data }) => {
  const Icon = CATEGORY_ICONS[data.category] || Box;
  const active = data.isHighlighted;
  return (
    <div
      style={{ width: LEAF_WIDTH, minHeight: LEAF_HEIGHT }}
      className={`relative px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2.5 select-none transition-all duration-200 ${
        active
          ? 'bg-[#14171f] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_10px_28px_rgba(0,0,0,0.65)]'
          : 'bg-[#090a0d] hover:bg-[#111318] text-zinc-200 shadow-[0_6px_20px_rgba(0,0,0,0.45)]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Icon
          className={`w-3.5 h-3.5 shrink-0 transition-colors ${
            active ? 'text-white' : 'text-zinc-500'
          }`}
          strokeWidth={1.75}
        />
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-white truncate leading-snug">
            {data.label}
          </div>
          {data.subLabel && (
            <div className="text-[11px] text-zinc-500 truncate leading-tight mt-0.5 font-mono">
              {data.subLabel}
            </div>
          )}
        </div>
      </div>
      <ArrowUpRight
        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
          active ? 'text-zinc-200' : 'text-zinc-700'
        }`}
      />

      {data.side === 'left' ? (
        <HiddenHandle type="target" position={Position.Right} id="in" />
      ) : (
        <HiddenHandle type="target" position={Position.Left} id="in" />
      )}
    </div>
  );
};

const nodeTypes = {
  root: RootNode,
  hub: HubNode,
  leaf: LeafNode,
};

const ArchitectureGraph = ({ architecture, projectName }) => {
  const [activeCategory, setActiveCategory] = useState(null);

  const { initialNodes, initialEdges } = useMemo(() => {
    if (!architecture) return { initialNodes: [], initialEdges: [] };

    const sections = [
      {
        key: 'applications',
        label: 'Applications',
        items: (architecture.applications || []).map((app, i) => ({
          id: app.id || `app-${i}`,
          label: cleanLabel(app.name, `App ${i + 1}`),
          subLabel: cleanLabel(app.framework) || cleanLabel(app.type) || cleanLabel(app.path),
        })),
      },
      {
        key: 'databases',
        label: 'Databases',
        items: (architecture.databases || []).map((db, i) => {
          const primary = cleanLabel(db.name) || cleanLabel(db.type) || cleanLabel(db.orm) || `Database ${i + 1}`;
          const secondary =
            cleanLabel(db.orm) && cleanLabel(db.orm).toLowerCase() !== primary.toLowerCase()
              ? cleanLabel(db.orm)
              : cleanLabel(db.type) && cleanLabel(db.type).toLowerCase() !== primary.toLowerCase()
                ? cleanLabel(db.type)
                : '';
          return {
            id: db.id || `db-${i}`,
            label: primary,
            subLabel: secondary,
          };
        }),
      },
      {
        key: 'externalServices',
        label: 'External Services',
        items: (architecture.externalServices || []).map((svc, i) => ({
          id: svc.id || `svc-${i}`,
          label: cleanLabel(svc.name, `Service ${i + 1}`),
          subLabel: cleanLabel(svc.category),
        })),
      },
      {
        key: 'infrastructure',
        label: 'Infrastructure',
        items: (architecture.infrastructure || []).map((infra, i) => ({
          id: infra.id || `infra-${i}`,
          label: cleanLabel(infra.name, `Infra ${i + 1}`),
          subLabel: cleanLabel(infra.type),
        })),
      },
    ].filter((section) => section.items.length > 0);

    const nodes = [];
    const edges = [];

    const rootId = 'arch-root';
    const cleanRootName =
      cleanLabel(projectName) ||
      cleanLabel(architecture.overview?.techStack)
        ?.split(/[+,·|]/)
        .map((s) => s.trim())
        .filter((s) => s && s.toLowerCase() !== 'undefined')
        .join(' · ') ||
      'Project';

    nodes.push({
      id: rootId,
      type: 'root',
      draggable: false,
      position: { x: -ROOT_WIDTH / 2, y: 0 },
      data: { label: cleanRootName },
    });

    let cursorY = ROOT_HEIGHT + 74;
    let previousSpineId = rootId;

    sections.forEach((section) => {
      const leftItems = [];
      const rightItems = [];
      section.items.forEach((item, idx) => {
        if (idx % 2 === 0) leftItems.push(item);
        else rightItems.push(item);
      });

      const maxSideCount = Math.max(leftItems.length, rightItems.length, 1);
      const sectionHeight = (maxSideCount - 1) * ROW_STEP + LEAF_HEIGHT;
      const hubCenterY = cursorY + sectionHeight / 2;
      const hubId = `hub-${section.key}`;
      const isHighlighted = activeCategory === section.key;

      nodes.push({
        id: hubId,
        type: 'hub',
        draggable: false,
        position: { x: -HUB_WIDTH / 2, y: hubCenterY - HUB_HEIGHT / 2 },
        data: {
          category: section.key,
          label: section.label,
          count: section.items.length,
          isHighlighted,
        },
      });

      // Solid vertical spine connecting root -> hubs
      edges.push({
        id: `spine-${previousSpineId}-${hubId}`,
        source: previousSpineId,
        sourceHandle: 'bottom',
        target: hubId,
        targetHandle: 'top',
        type: 'straight',
        style: {
          stroke: 'rgba(255, 255, 255, 0.28)',
          strokeWidth: 2,
        },
      });
      previousSpineId = hubId;

      // Symmetrical dashed curved branching edges (roadmap-style arrows)
      const placeSide = (items, side) => {
        const totalSideHeight = (items.length - 1) * ROW_STEP + LEAF_HEIGHT;
        const startY = hubCenterY - totalSideHeight / 2;

        items.forEach((item, idx) => {
          const leafY = startY + idx * ROW_STEP;
          const leafX = side === 'left' ? -BRANCH_OFFSET_X - LEAF_WIDTH : BRANCH_OFFSET_X;

          nodes.push({
            id: item.id,
            type: 'leaf',
            draggable: false,
            position: { x: leafX, y: leafY },
            data: {
              category: section.key,
              label: item.label,
              subLabel: item.subLabel,
              side,
              isHighlighted,
            },
          });

          edges.push({
            id: `branch-${hubId}-${item.id}`,
            source: hubId,
            sourceHandle: side,
            target: item.id,
            targetHandle: 'in',
            type: 'default', // Smooth cubic bezier branching curve
            animated: isHighlighted,
            style: {
              stroke: isHighlighted ? '#ffffff' : 'rgba(255, 255, 255, 0.34)',
              strokeWidth: isHighlighted ? 2 : 1.5,
              strokeDasharray: '5 5',
              transition: 'stroke 180ms ease, stroke-width 180ms ease',
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 14,
              height: 14,
              color: isHighlighted ? '#ffffff' : 'rgba(255, 255, 255, 0.5)',
            },
          });
        });
      };

      placeSide(leftItems, 'left');
      placeSide(rightItems, 'right');

      cursorY += sectionHeight + SECTION_GAP;
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [architecture, projectName, activeCategory]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  if (!architecture) return null;

  return (
    <div className="absolute inset-0 bg-transparent">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => {
          if (node.type === 'hub') {
            setActiveCategory((prev) =>
              prev === node.data.category ? null : node.data.category,
            );
          } else {
            setActiveCategory(null);
          }
        }}
        onNodeMouseEnter={(_, node) => {
          if (node.type === 'hub') setActiveCategory(node.data.category);
        }}
        onNodeMouseLeave={(_, node) => {
          if (node.type === 'hub') setActiveCategory(null);
        }}
        onPaneClick={() => setActiveCategory(null)}
        fitView
        fitViewOptions={{ padding: 0.16, maxZoom: 1 }}
        minZoom={0.25}
        maxZoom={1.75}
        nodesConnectable={false}
        className="arch-flow bg-transparent"
      >
        <Controls
          showInteractive={false}
          className="arch-flow-controls"
        />
        <Background color="rgba(255,255,255,0.08)" gap={24} size={1.2} />
      </ReactFlow>
    </div>
  );
};

export default ArchitectureGraph;
