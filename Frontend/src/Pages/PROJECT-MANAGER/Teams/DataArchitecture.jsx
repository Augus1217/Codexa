import React, { useState, useMemo, useEffect } from 'react';
import {
  Database,
  Link2,
  Key,
  Table,
  Search,
  X,
  Layers,
  AlertCircle,
  LayoutGrid,
  Network,
  FileCode,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Hash,
  Clock,
  ChevronRight,
} from 'lucide-react';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// ── Layout Constants (Matches ArchitectureGraph.jsx Spine-and-Branch Language) ──
const ROOT_W = 248;
const ROOT_H = 66;
const HUB_W = 236;
const HUB_H = 58;
const LEAF_W = 246;
const LEAF_H = 68;
const BRANCH_OFFSET_X = 296;
const ROW_STEP = 82;
const SECTION_GAP = 86;

const FOCUS_CENTER_W = 286;
const FOCUS_SIDE_W = 248;
const FOCUS_OFFSET_X = 356;
const FOCUS_ROW_STEP = 86;

// ── Normalization & Smart Client-Side Resolution ──
function cleanStr(val) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === 'undefined' || trimmed.toLowerCase() === 'null') return '';
  return trimmed;
}

function normalizeKey(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getInflections(key) {
  const keys = new Set([key]);
  if (key.endsWith('ies') && key.length > 3) {
    keys.add(`${key.slice(0, -3)}y`);
  } else if (key.endsWith('es') && key.length > 3) {
    keys.add(key.slice(0, -2));
    keys.add(key.slice(0, -1));
  } else if (key.endsWith('s') && key.length > 2) {
    keys.add(key.slice(0, -1));
  } else {
    keys.add(`${key}s`);
    if (key.endsWith('y') && key.length > 1) keys.add(`${key.slice(0, -1)}ies`);
  }
  return Array.from(keys);
}

function formatDatabaseSubtitle(databases = []) {
  const seen = new Set();
  const labels = [];
  for (const db of databases) {
    const base = cleanStr(db?.name) || cleanStr(db?.type) || cleanStr(db?.orm);
    if (!base) continue;
    const key = base.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const orm = cleanStr(db?.orm);
    labels.push(orm && orm.toLowerCase() !== base.toLowerCase() ? `${base} · ${orm}` : base);
  }
  return labels.join('  /  ') || 'Schema Definitions';
}

function classifyCluster(model) {
  if (model.kind === 'subschema') return 'Sub-schemas';
  const hay = `${model.name} ${model.file || ''}`.toLowerCase();
  if (/user|connection|block|profile|follower|newsletter|support|feedback/.test(hay)) return 'Users & Social';
  if (/team|project|goal|schedule|note|folder|announcement|poll|invite/.test(hay)) return 'Teams & Projects';
  if (/issue|verification|contract|evidence|ledger|capacity|conflict|humanreview|checkpoint|assignment|comment/.test(hay)) return 'Issues & Verification';
  if (/conversation|convo|message|attachment|bot|chat/.test(hay)) return 'Messaging & AI';
  if (/repo|commit|branch|pullrequest|ciexec|scan|finding|github|toolresult/.test(hay)) return 'Repo & GitHub';
  if (/environment|secret|audit/.test(hay)) return 'Environments & Secrets';
  if (/doc|architecture/.test(hay)) return 'Docs & Architecture';
  return 'Core Platform';
}

const CLUSTER_ORDER = [
  'Core Platform',
  'Users & Social',
  'Teams & Projects',
  'Issues & Verification',
  'Messaging & AI',
  'Repo & GitHub',
  'Environments & Secrets',
  'Docs & Architecture',
  'Sub-schemas',
];

function getEntityKey(model) {
  return model.id || model.name;
}

// ── Custom Monochrome ReactFlow Nodes (Zero White Wrapper / Zero AI Slop) ──
const HiddenHandle = ({ type, position, id }) => (
  <Handle
    type={type}
    position={position}
    id={id}
    className="!w-1.5 !h-1.5 !bg-transparent !border-0 !min-w-0 !min-h-0"
  />
);

const DbRootNode = ({ data }) => (
  <div
    style={{ width: ROOT_W, minHeight: ROOT_H }}
    className="relative px-5 py-3.5 rounded-2xl bg-white text-black shadow-[0_14px_44px_rgba(255,255,255,0.12)] flex flex-col items-center justify-center text-center select-none"
  >
    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
      Data Schema
    </span>
    <span className="text-[14px] font-bold tracking-tight text-black truncate max-w-full mt-0.5">
      {data.label}
    </span>
    <span className="text-[10px] font-medium text-zinc-600 tabular-nums mt-0.5">
      {data.subLabel}
    </span>
    <HiddenHandle type="source" position={Position.Bottom} id="bottom" />
  </div>
);

const ClusterHubNode = ({ data }) => {
  const active = data.isHighlighted;
  return (
    <div
      style={{ width: HUB_W, minHeight: HUB_H }}
      className={`relative px-4 py-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer select-none transition-all duration-200 ${
        active
          ? 'bg-white text-black shadow-[0_12px_36px_rgba(255,255,255,0.16)] scale-[1.03]'
          : 'bg-[#191a20] hover:bg-[#22242c] text-white shadow-[0_10px_28px_rgba(0,0,0,0.65)]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
            active ? 'bg-black/10 text-black' : 'bg-white/[0.07] text-zinc-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" strokeWidth={1.85} />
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

const EntityNode = ({ data }) => {
  const { model, side, isHighlighted, isFocusCenter, outCount, inCount, fieldLabel, hasUnresolved } = data;
  const width = isFocusCenter ? FOCUS_CENTER_W : data.isFocusSide ? FOCUS_SIDE_W : LEAF_W;
  const isSub = model.kind === 'subschema';

  return (
    <div
      style={{ width, minHeight: isFocusCenter ? 148 : LEAF_H }}
      className={`relative px-3.5 py-3 rounded-xl cursor-pointer select-none transition-all duration-200 ${
        isFocusCenter
          ? 'bg-[#1a1b22] text-white shadow-[0_0_0_1.5px_rgba(255,255,255,0.45),0_20px_54px_rgba(0,0,0,0.8)]'
          : isHighlighted
            ? 'bg-[#1f2128] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_10px_28px_rgba(0,0,0,0.65)]'
            : hasUnresolved
              ? 'bg-[#171214] hover:bg-[#1f1619] text-zinc-100 shadow-[0_0_0_1px_rgba(244,63,94,0.32),0_6px_20px_rgba(0,0,0,0.5)]'
              : 'bg-[#111215] hover:bg-[#18191f] text-zinc-200 shadow-[0_6px_20px_rgba(0,0,0,0.5)]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <Table
              className={`w-3.5 h-3.5 shrink-0 ${
                hasUnresolved ? 'text-rose-400' : isFocusCenter || isHighlighted ? 'text-white' : 'text-zinc-500'
              }`}
              strokeWidth={1.8}
            />
            <span className="text-[13px] font-semibold text-white truncate tracking-tight">
              {model.name}
            </span>
          </div>
          {fieldLabel ? (
            <div className="text-[10px] font-mono text-zinc-400 truncate mt-1">
              {fieldLabel}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono tabular-nums mt-1">
              <span>{model.fields?.length || 0} fields</span>
              {(outCount > 0 || inCount > 0) && (
                <span>· {outCount}→ / ←{inCount}</span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isSub && (
            <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400">
              sub
            </span>
          )}
          {!isFocusCenter && (
            <ArrowUpRight className={`w-3.5 h-3.5 ${isHighlighted ? 'text-white' : 'text-zinc-700'}`} />
          )}
        </div>
      </div>

      {isFocusCenter && (
        <div className="mt-3 pt-2.5 border-t border-white/[0.08] space-y-1">
          {(model.fields || []).slice(0, 6).map((f, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-zinc-200 truncate">{f.name}</span>
              <span className="text-zinc-500 truncate shrink-0 max-w-[115px]">
                {f.refPath ? `dyn(${f.refPath})` : f.resolvedRef || f.ref ? `→ ${f.resolvedRef || f.ref}` : f.type}
              </span>
            </div>
          ))}
          {(model.fields?.length || 0) > 6 && (
            <div className="text-[10px] text-zinc-500 pt-0.5">
              +{model.fields.length - 6} more fields
            </div>
          )}
        </div>
      )}

      {isFocusCenter ? (
        <>
          <HiddenHandle type="target" position={Position.Left} id="in" />
          <HiddenHandle type="source" position={Position.Right} id="out" />
        </>
      ) : side === 'left' ? (
        <>
          <HiddenHandle type="target" position={Position.Right} id="in" />
          <HiddenHandle type="source" position={Position.Right} id="out" />
        </>
      ) : (
        <>
          <HiddenHandle type="target" position={Position.Left} id="in" />
          <HiddenHandle type="source" position={Position.Left} id="out" />
        </>
      )}
    </div>
  );
};

const UnresolvedRefNode = ({ data }) => (
  <div
    style={{ width: FOCUS_SIDE_W, minHeight: LEAF_H }}
    className="relative px-3.5 py-3 rounded-xl bg-[#1a1114] text-rose-300 shadow-[0_0_0_1px_rgba(244,63,94,0.35),0_6px_20px_rgba(0,0,0,0.5)] select-none"
  >
    <div className="flex items-center gap-2">
      <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
      <span className="text-[13px] font-semibold truncate">{data.label}</span>
    </div>
    <div className="text-[10px] font-mono text-rose-400/75 mt-1 truncate">
      {data.fieldLabel || 'Unresolved reference'}
    </div>
    <HiddenHandle type="target" position={Position.Left} id="in" />
  </div>
);

const nodeTypes = {
  dbRoot: DbRootNode,
  hub: ClusterHubNode,
  entity: EntityNode,
  unresolved: UnresolvedRefNode,
};

// ── Main Component ──
const DataArchitecture = ({ dataModels = [], databases = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [scope, setScope] = useState('all'); // 'all' | 'collections' | 'subschemas' | 'unresolved'
  const [selectedKey, setSelectedKey] = useState(null);
  const [focusKey, setFocusKey] = useState(null);
  const [activeCluster, setActiveCluster] = useState(null);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'graph'
  const [fieldQuery, setFieldQuery] = useState('');

  // Close drawer or clear focus on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (selectedKey) setSelectedKey(null);
      else if (focusKey) setFocusKey(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedKey, focusKey]);

  // Build smart normalized entity lookup & relationships (resolves legacy Convo/User aliases too)
  const { modelsByKey, relationships, unresolvedRefs, statsByKey, subschemaCount, collectionCount, totalIndexes } = useMemo(() => {
    const byKey = new Map();
    const exactMap = new Map();
    const colMap = new Map();
    const aliasMap = new Map();
    const inflectedMap = new Map();

    for (const m of dataModels) {
      const k = getEntityKey(m);
      byKey.set(k, m);

      const ek = normalizeKey(m.name);
      if (ek && !exactMap.has(ek)) exactMap.set(ek, m);

      if (m.collectionName) {
        const ck = normalizeKey(m.collectionName);
        if (ck && !colMap.has(ck)) colMap.set(ck, m);
      }
      if (Array.isArray(m.aliases)) {
        for (const a of m.aliases) {
          const ak = normalizeKey(a);
          if (ak && !aliasMap.has(ak)) aliasMap.set(ak, m);
        }
      }
      for (const variant of getInflections(ek)) {
        if (variant && !inflectedMap.has(variant)) inflectedMap.set(variant, m);
      }
      // Handle filename basename alias for un-regenerated analyses (e.g. conversation.js)
      const fileBase = cleanStr(m.file).split('/').pop()?.replace(/\.(js|ts|mjs|cjs|prisma|sql)$/i, '');
      if (fileBase) {
        const fk = normalizeKey(fileBase);
        if (fk && !aliasMap.has(fk)) aliasMap.set(fk, m);
      }
    }

    const resolveTarget = (rawRef, resolvedRef) => {
      if (resolvedRef) {
        const direct = exactMap.get(normalizeKey(resolvedRef));
        if (direct) return direct;
      }
      const key = normalizeKey(rawRef);
      if (!key) return null;
      if (exactMap.has(key)) return exactMap.get(key);
      if (colMap.has(key)) return colMap.get(key);
      if (aliasMap.has(key)) return aliasMap.get(key);
      for (const v of getInflections(key)) {
        if (inflectedMap.has(v)) return inflectedMap.get(v);
      }
      // Unambiguous prefix fallback for short aliases like "Convo" -> "conversation"
      if (key.length >= 4) {
        const matches = dataModels.filter((m) => normalizeKey(m.name).startsWith(key));
        if (matches.length === 1) return matches[0];
      }
      return null;
    };

    const rels = [];
    const unresolvedSet = new Set();
    const sMap = new Map();

    for (const m of dataModels) {
      sMap.set(getEntityKey(m), { out: 0, in: 0, unresolvedOut: 0 });
    }

    for (const m of dataModels) {
      const sourceKey = getEntityKey(m);
      for (const field of m.fields || []) {
        if (field.refPath) {
          rels.push({
            id: `${sourceKey}-${field.name}-dyn`,
            sourceKey,
            sourceName: m.name,
            targetKey: null,
            targetName: `Dynamic (${field.refPath})`,
            field: field.name,
            isArray: Boolean(field.isArray || field.type?.includes('[')),
            resolved: true,
            polymorphic: true,
          });
          sMap.get(sourceKey).out += 1;
          continue;
        }
        if (!field.ref) continue;
        const target = resolveTarget(field.ref, field.resolvedRef);
        const resolved = Boolean(target);
        const targetKey = target ? getEntityKey(target) : null;
        if (!resolved) unresolvedSet.add(field.ref);

        rels.push({
          id: `${sourceKey}-${field.name}-${field.ref}`,
          sourceKey,
          sourceName: m.name,
          targetKey,
          targetName: target ? target.name : field.ref,
          originalRef: field.ref,
          field: field.name,
          isArray: Boolean(field.isArray || field.type?.includes('[')),
          resolved,
          polymorphic: false,
        });

        sMap.get(sourceKey).out += 1;
        if (resolved && targetKey && sMap.has(targetKey)) {
          sMap.get(targetKey).in += 1;
        } else if (!resolved) {
          sMap.get(sourceKey).unresolvedOut += 1;
        }
      }
    }

    return {
      modelsByKey: byKey,
      relationships: rels,
      unresolvedRefs: Array.from(unresolvedSet),
      statsByKey: sMap,
      subschemaCount: dataModels.filter((m) => m.kind === 'subschema').length,
      collectionCount: dataModels.filter((m) => m.kind !== 'subschema').length,
      totalIndexes: dataModels.reduce((sum, m) => sum + (m.indexes?.length || 0), 0),
    };
  }, [dataModels]);

  const selectedEntity = selectedKey ? modelsByKey.get(selectedKey) || null : null;
  const focusedEntity = focusKey ? modelsByKey.get(focusKey) || null : null;

  const filteredModels = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return dataModels.filter((m) => {
      const k = getEntityKey(m);
      const st = statsByKey.get(k);
      if (scope === 'collections' && m.kind === 'subschema') return false;
      if (scope === 'subschemas' && m.kind !== 'subschema') return false;
      if (scope === 'unresolved' && !(st?.unresolvedOut > 0)) return false;
      if (!term) return true;
      return (
        m.name?.toLowerCase().includes(term) ||
        m.file?.toLowerCase().includes(term) ||
        m.collectionName?.toLowerCase().includes(term) ||
        m.fields?.some(
          (f) =>
            f.name?.toLowerCase().includes(term) ||
            f.ref?.toLowerCase().includes(term) ||
            f.resolvedRef?.toLowerCase().includes(term),
        )
      );
    });
  }, [dataModels, scope, searchTerm, statsByKey]);

  const dbSubtitle = useMemo(() => formatDatabaseSubtitle(databases), [databases]);

  // ── Graph Layout (Cluster Spine Overview OR Focused Ego-Relation Map) ──
  const { graphNodes, graphEdges } = useMemo(() => {
    if (viewMode !== 'graph') return { graphNodes: [], graphEdges: [] };

    const nodes = [];
    const edges = [];

    // 1. FOCUSED EGO-GRAPH: Incoming (left) → Selected Model (center) → Outgoing (right)
    if (focusedEntity) {
      const centerKey = getEntityKey(focusedEntity);
      const incoming = relationships.filter((r) => r.targetKey === centerKey && r.sourceKey !== centerKey);
      const outgoing = relationships.filter((r) => r.sourceKey === centerKey && !r.polymorphic);

      const maxRows = Math.max(incoming.length, outgoing.length, 1);
      const totalHeight = Math.max(180, (maxRows - 1) * FOCUS_ROW_STEP + LEAF_H);
      const centerY = totalHeight / 2;

      nodes.push({
        id: centerKey,
        type: 'entity',
        draggable: false,
        position: { x: -FOCUS_CENTER_W / 2, y: centerY - 74 },
        data: {
          model: focusedEntity,
          isFocusCenter: true,
          isHighlighted: true,
          outCount: outgoing.length,
          inCount: incoming.length,
          hasUnresolved: statsByKey.get(centerKey)?.unresolvedOut > 0,
        },
      });

      // Incoming refs on the left
      const inStartY = centerY - ((incoming.length - 1) * FOCUS_ROW_STEP + LEAF_H) / 2;
      incoming.forEach((rel, idx) => {
        const srcModel = modelsByKey.get(rel.sourceKey);
        if (!srcModel) return;
        const nodeId = `in-${rel.sourceKey}-${idx}`;
        nodes.push({
          id: nodeId,
          type: 'entity',
          draggable: false,
          position: { x: -FOCUS_OFFSET_X - FOCUS_SIDE_W, y: inStartY + idx * FOCUS_ROW_STEP },
          data: {
            entityKey: rel.sourceKey,
            model: srcModel,
            side: 'left',
            isFocusSide: true,
            isHighlighted: false,
            fieldLabel: `${rel.field}${rel.isArray ? ' []' : ''} →`,
            outCount: statsByKey.get(rel.sourceKey)?.out || 0,
            inCount: statsByKey.get(rel.sourceKey)?.in || 0,
          },
        });
        edges.push({
          id: `e-in-${nodeId}`,
          source: nodeId,
          sourceHandle: 'out',
          target: centerKey,
          targetHandle: 'in',
          type: 'default',
          style: {
            stroke: 'rgba(255, 255, 255, 0.28)',
            strokeWidth: 1.5,
            strokeDasharray: '5 5',
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 13,
            height: 13,
            color: 'rgba(255, 255, 255, 0.45)',
          },
        });
      });

      // Outgoing refs on the right
      const outStartY = centerY - ((outgoing.length - 1) * FOCUS_ROW_STEP + LEAF_H) / 2;
      outgoing.forEach((rel, idx) => {
        const nodeId = `out-${rel.targetKey || rel.targetName}-${idx}`;
        const y = outStartY + idx * FOCUS_ROW_STEP;
        if (!rel.resolved || !rel.targetKey) {
          nodes.push({
            id: nodeId,
            type: 'unresolved',
            draggable: false,
            position: { x: FOCUS_OFFSET_X, y },
            data: {
              label: rel.targetName,
              fieldLabel: `${rel.field}${rel.isArray ? ' []' : ''} (unresolved)`,
            },
          });
        } else {
          const tgtModel = modelsByKey.get(rel.targetKey);
          if (!tgtModel) return;
          nodes.push({
            id: nodeId,
            type: 'entity',
            draggable: false,
            position: { x: FOCUS_OFFSET_X, y },
            data: {
              entityKey: rel.targetKey,
              model: tgtModel,
              side: 'right',
              isFocusSide: true,
              isHighlighted: true,
              fieldLabel: `via ${rel.field}${rel.isArray ? ' []' : ''}`,
              outCount: statsByKey.get(rel.targetKey)?.out || 0,
              inCount: statsByKey.get(rel.targetKey)?.in || 0,
            },
          });
        }

        edges.push({
          id: `e-out-${nodeId}`,
          source: centerKey,
          sourceHandle: 'out',
          target: nodeId,
          targetHandle: 'in',
          type: 'default',
          animated: true,
          style: {
            stroke: rel.resolved ? '#ffffff' : 'rgba(244, 63, 94, 0.7)',
            strokeWidth: 1.75,
            strokeDasharray: '5 5',
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 13,
            height: 13,
            color: rel.resolved ? '#ffffff' : '#fb7185',
          },
        });
      });

      return { graphNodes: nodes, graphEdges: edges };
    }

    // 2. CLUSTER SPINE OVERVIEW (Zero Spaghetti — Mirrors ArchitectureGraph.jsx!)
    const grouped = new Map();
    for (const m of filteredModels) {
      const cluster = classifyCluster(m);
      if (!grouped.has(cluster)) grouped.set(cluster, []);
      grouped.get(cluster).push(m);
    }

    const orderedClusters = CLUSTER_ORDER.filter((c) => grouped.has(c)).map((name) => ({
      name,
      items: grouped.get(name).sort((a, b) => {
        const scoreA = (statsByKey.get(getEntityKey(a))?.in || 0) + (statsByKey.get(getEntityKey(a))?.out || 0);
        const scoreB = (statsByKey.get(getEntityKey(b))?.in || 0) + (statsByKey.get(getEntityKey(b))?.out || 0);
        return scoreB - scoreA;
      }),
    }));

    const rootId = 'data-root';
    nodes.push({
      id: rootId,
      type: 'dbRoot',
      draggable: false,
      position: { x: -ROOT_W / 2, y: 0 },
      data: {
        label: dbSubtitle,
        subLabel: `${filteredModels.length} entities · ${relationships.length} relations`,
      },
    });

    let cursorY = ROOT_H + 74;
    let prevSpineId = rootId;

    for (const cluster of orderedClusters) {
      const leftItems = [];
      const rightItems = [];
      cluster.items.forEach((item, idx) => {
        if (idx % 2 === 0) leftItems.push(item);
        else rightItems.push(item);
      });

      const maxSide = Math.max(leftItems.length, rightItems.length, 1);
      const sectionHeight = (maxSide - 1) * ROW_STEP + LEAF_H;
      const hubCenterY = cursorY + sectionHeight / 2;
      const hubId = `hub-${normalizeKey(cluster.name)}`;
      const isHighlighted = activeCluster === cluster.name;

      nodes.push({
        id: hubId,
        type: 'hub',
        draggable: false,
        position: { x: -HUB_W / 2, y: hubCenterY - HUB_H / 2 },
        data: {
          clusterName: cluster.name,
          label: cluster.name,
          count: cluster.items.length,
          isHighlighted,
        },
      });

      edges.push({
        id: `spine-${prevSpineId}-${hubId}`,
        source: prevSpineId,
        sourceHandle: 'bottom',
        target: hubId,
        targetHandle: 'top',
        type: 'straight',
        style: { stroke: 'rgba(255, 255, 255, 0.25)', strokeWidth: 2 },
      });
      prevSpineId = hubId;

      const placeSide = (items, side) => {
        const totalSideHeight = (items.length - 1) * ROW_STEP + LEAF_H;
        const startY = hubCenterY - totalSideHeight / 2;

        items.forEach((model, idx) => {
          const eKey = getEntityKey(model);
          const st = statsByKey.get(eKey) || { out: 0, in: 0, unresolvedOut: 0 };
          const x = side === 'left' ? -BRANCH_OFFSET_X - LEAF_W : BRANCH_OFFSET_X;
          const y = startY + idx * ROW_STEP;

          nodes.push({
            id: eKey,
            type: 'entity',
            draggable: false,
            position: { x, y },
            data: {
              entityKey: eKey,
              model,
              side,
              isHighlighted,
              outCount: st.out,
              inCount: st.in,
              hasUnresolved: st.unresolvedOut > 0,
            },
          });

          edges.push({
            id: `branch-${hubId}-${eKey}`,
            source: hubId,
            sourceHandle: side,
            target: eKey,
            targetHandle: 'in',
            type: 'default',
            animated: isHighlighted,
            style: {
              stroke: isHighlighted ? '#ffffff' : 'rgba(255, 255, 255, 0.26)',
              strokeWidth: isHighlighted ? 2 : 1.35,
              strokeDasharray: '5 5',
              transition: 'stroke 180ms ease, stroke-width 180ms ease',
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 13,
              height: 13,
              color: isHighlighted ? '#ffffff' : 'rgba(255, 255, 255, 0.42)',
            },
          });
        });
      };

      placeSide(leftItems, 'left');
      placeSide(rightItems, 'right');

      cursorY += sectionHeight + SECTION_GAP;
    }

    return { graphNodes: nodes, graphEdges: edges };
  }, [viewMode, focusedEntity, filteredModels, relationships, modelsByKey, statsByKey, dbSubtitle, activeCluster]);

  const [nodes, setNodes, onNodesChange] = useNodesState(graphNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphEdges);

  useEffect(() => {
    setNodes(graphNodes);
    setEdges(graphEdges);
  }, [graphNodes, graphEdges, setNodes, setEdges]);

  if (!dataModels || dataModels.length === 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500">
        <Database className="w-10 h-10 mb-3 opacity-40" strokeWidth={1.5} />
        <p className="text-sm font-medium text-zinc-400">No database models detected.</p>
        <p className="text-xs text-zinc-600 mt-1">Connect and analyze a repository containing Mongoose, Prisma, or SQL schemas.</p>
      </div>
    );
  }

  const selectedOutgoing = selectedEntity
    ? relationships.filter((r) => r.sourceKey === getEntityKey(selectedEntity))
    : [];
  const selectedIncoming = selectedEntity
    ? relationships.filter((r) => r.targetKey === getEntityKey(selectedEntity))
    : [];
  const filteredFields = selectedEntity
    ? (selectedEntity.fields || []).filter((f) => {
        if (!fieldQuery.trim()) return true;
        const q = fieldQuery.toLowerCase();
        return (
          f.name?.toLowerCase().includes(q) ||
          f.type?.toLowerCase().includes(q) ||
          f.ref?.toLowerCase().includes(q) ||
          f.resolvedRef?.toLowerCase().includes(q)
        );
      })
    : [];

  const scopeTabs = [
    { id: 'all', label: 'All' },
    { id: 'collections', label: 'Collections' },
    ...(subschemaCount > 0 ? [{ id: 'subschemas', label: 'Sub-schemas' }] : []),
    ...(unresolvedRefs.length > 0 ? [{ id: 'unresolved', label: 'Unresolved' }] : []),
  ];

  const openEntity = (key) => {
    if (!key || !modelsByKey.has(key)) return;
    setSelectedKey(key);
    setFieldQuery('');
    if (viewMode === 'graph') setFocusKey(key);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-transparent overflow-hidden">
      {/* Top Linear-Style Summary Header */}
      <div className="shrink-0 px-2 sm:px-4 pt-5 pb-4 border-b border-white/[0.06] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#15161a] flex items-center justify-center shrink-0">
              <Database className="w-[18px] h-[18px] text-white" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold tracking-tight text-white">Data Models</h2>
              <p className="text-xs text-zinc-400 truncate mt-0.5">{dbSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-7">
            <div>
              <p className="text-xl font-bold text-white tabular-nums leading-none">{collectionCount}</p>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mt-1">Models</p>
            </div>
            {subschemaCount > 0 && (
              <div>
                <p className="text-xl font-bold text-zinc-300 tabular-nums leading-none">{subschemaCount}</p>
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mt-1">Sub-schemas</p>
              </div>
            )}
            <div>
              <p className="text-xl font-bold text-white tabular-nums leading-none">{relationships.length}</p>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mt-1">Relations</p>
            </div>
            {totalIndexes > 0 && (
              <div>
                <p className="text-xl font-bold text-zinc-300 tabular-nums leading-none">{totalIndexes}</p>
                <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mt-1">Indexes</p>
              </div>
            )}
            {unresolvedRefs.length > 0 && (
              <div>
                <p className="text-xl font-bold text-rose-400 tabular-nums leading-none">{unresolvedRefs.length}</p>
                <p className="text-[10px] text-rose-400/70 font-semibold uppercase tracking-wider mt-1">Unresolved</p>
              </div>
            )}
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 bg-[#15161a] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setViewMode('cards');
                  setFocusKey(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'cards' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('graph')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'graph' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                Graph
              </button>
            </div>

            <div className="inline-flex items-center gap-1 bg-[#15161a] p-1 rounded-xl">
              {scopeTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setScope(tab.id);
                    setFocusKey(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    scope === tab.id
                      ? tab.id === 'unresolved'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-white/[0.12] text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full md:w-[260px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search models, fields, refs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#15161a] hover:bg-[#191b20] rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/25 transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden flex">
        {viewMode === 'graph' ? (
          <div className="flex-1 h-full relative">
            {/* Floating Graph Mode / Focus Navigation Pill */}
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
              {focusedEntity ? (
                <div className="flex items-center gap-2 bg-[#14151a]/95 backdrop-blur-xl rounded-xl px-2 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
                  <button
                    type="button"
                    onClick={() => {
                      setFocusKey(null);
                      setSelectedKey(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white hover:text-black text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    All Models
                  </button>
                  <span className="text-xs font-semibold text-white px-1.5 truncate max-w-[180px]">
                    {focusedEntity.name}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400 pr-1.5 hidden sm:inline">
                    {statsByKey.get(getEntityKey(focusedEntity))?.in || 0} in · {statsByKey.get(getEntityKey(focusedEntity))?.out || 0} out
                  </span>
                </div>
              ) : (
                <div className="bg-[#14151a]/90 backdrop-blur-xl rounded-xl px-3 py-1.5 text-[11px] font-medium text-zinc-400 shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
                  Click any model to inspect its incoming & outgoing relations
                </div>
              )}
            </div>

            <ReactFlow
              key={focusKey || `overview-${scope}-${filteredModels.length}`}
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={nodeTypes}
              onNodeClick={(_, node) => {
                if (node.type === 'hub') {
                  setActiveCluster((prev) =>
                    prev === node.data.clusterName ? null : node.data.clusterName,
                  );
                } else if (node.type === 'entity') {
                  const targetKey = node.data.entityKey || node.id;
                  openEntity(targetKey);
                }
              }}
              onNodeMouseEnter={(_, node) => {
                if (node.type === 'hub') setActiveCluster(node.data.clusterName);
              }}
              onNodeMouseLeave={(_, node) => {
                if (node.type === 'hub') setActiveCluster(null);
              }}
              onPaneClick={() => {
                setActiveCluster(null);
                setSelectedKey(null);
              }}
              fitView
              fitViewOptions={{ padding: 0.16, maxZoom: 1 }}
              minZoom={0.2}
              maxZoom={1.75}
              nodesConnectable={false}
              className="arch-flow bg-transparent"
            >
              <Background color="rgba(255,255,255,0.07)" gap={24} size={1.2} />
              <Controls showInteractive={false} className="arch-flow-controls" />
              <MiniMap
                pannable
                zoomable
                nodeColor={(n) => (n.type === 'dbRoot' || n.data?.isFocusCenter ? '#ffffff' : 'rgba(255,255,255,0.28)')}
                maskColor="rgba(0, 0, 0, 0.7)"
              />
            </ReactFlow>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-none px-2 sm:px-4 py-5">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filteredModels.map((model) => {
                const key = getEntityKey(model);
                const st = statsByKey.get(key) || { out: 0, in: 0, unresolvedOut: 0 };
                const isSelected = selectedKey === key;
                const isSub = model.kind === 'subschema';
                const topFields = [
                  ...(model.fields || []).filter((f) => f.ref || f.refPath || f.primaryKey || f.unique || f.name.toLowerCase().includes('id')),
                  ...(model.fields || []).filter((f) => !f.ref && !f.refPath && !f.primaryKey && !f.unique && !f.name.toLowerCase().includes('id')),
                ].slice(0, 3);

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => openEntity(key)}
                    className={`text-left rounded-2xl p-4 flex flex-col gap-3 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#1b1d24] shadow-[0_0_0_1px_rgba(255,255,255,0.32),0_12px_32px_rgba(0,0,0,0.6)]'
                        : st.unresolvedOut > 0
                          ? 'bg-[#171214] hover:bg-[#1e1619] shadow-[0_0_0_1px_rgba(244,63,94,0.28)]'
                          : 'bg-[#111215] hover:bg-[#18191f] shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <Table
                          className={`w-4 h-4 shrink-0 ${st.unresolvedOut > 0 ? 'text-rose-400' : 'text-zinc-400'}`}
                          strokeWidth={1.75}
                        />
                        <span className="font-semibold text-white text-[14px] truncate tracking-tight">
                          {model.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-400 shrink-0">
                        {isSub ? 'sub' : model.kind === 'table' ? 'table' : 'col'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                      <span className="font-mono truncate">{model.file?.split('/').pop()}</span>
                      <span className="tabular-nums shrink-0 font-mono">
                        {model.fields?.length || 0}f · {st.out}→ · ←{st.in}
                        {model.indexes?.length > 0 ? ` · ${model.indexes.length}idx` : ''}
                      </span>
                    </div>

                    {topFields.length > 0 && (
                      <div className="space-y-1.5 pt-1 mt-auto">
                        {topFields.map((f, idx) => {
                          const targetLabel = f.refPath
                            ? `dyn(${f.refPath})`
                            : f.resolvedRef || f.ref
                              ? `→ ${f.resolvedRef || f.ref}`
                              : f.type;
                          return (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 text-[11px] font-mono bg-white/[0.03] px-2.5 py-1.5 rounded-lg"
                            >
                              <span className="text-zinc-300 truncate flex items-center gap-1.5">
                                {f.primaryKey || f.name.toLowerCase() === '_id' || f.name.toLowerCase() === 'id' ? (
                                  <Key className="w-3 h-3 text-zinc-400 shrink-0" />
                                ) : f.ref || f.refPath ? (
                                  <Link2 className="w-3 h-3 text-zinc-500 shrink-0" />
                                ) : null}
                                <span className="truncate">{f.name}</span>
                              </span>
                              <span className="text-zinc-500 truncate shrink-0 max-w-[120px]">
                                {targetLabel}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </button>
                );
              })}

              {scope === 'unresolved' &&
                unresolvedRefs.map((ref) => (
                  <div
                    key={`unresolved-${ref}`}
                    className="rounded-2xl bg-[#1a1114] p-5 flex flex-col justify-center items-center text-center shadow-[0_0_0_1px_rgba(244,63,94,0.28)]"
                  >
                    <AlertCircle className="w-6 h-6 text-rose-400 mb-2" />
                    <h3 className="font-semibold text-rose-300 text-sm">{ref}</h3>
                    <p className="text-[11px] text-rose-400/70 mt-1">
                      Unresolved · referenced by {relationships.filter((r) => !r.resolved && r.targetName === ref).length} field(s)
                    </p>
                  </div>
                ))}
            </div>

            {filteredModels.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                <Search className="w-7 h-7 mb-2.5 opacity-30" />
                <p className="text-sm text-zinc-400">No models match your filters.</p>
              </div>
            )}
          </div>
        )}

        {/* Borderless Slide-Over Inspector Drawer */}
        {selectedEntity && (
          <div className="w-full max-w-[440px] shrink-0 bg-[#111215]/95 backdrop-blur-2xl flex flex-col h-full absolute right-0 top-0 shadow-[-24px_0_64px_rgba(0,0,0,0.75)] z-30 animate-in slide-in-from-right-8 duration-200">
            <div className="px-5 py-4 border-b border-white/[0.07] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Table className="w-4 h-4 text-zinc-300 shrink-0" />
                  <h3 className="text-lg font-bold text-white truncate tracking-tight">
                    {selectedEntity.name}
                  </h3>
                  <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.07] text-zinc-300 shrink-0">
                    {selectedEntity.kind === 'subschema' ? 'sub-schema' : selectedEntity.kind || 'collection'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono mt-1.5 truncate">
                  <FileCode className="w-3 h-3 shrink-0" />
                  <span className="truncate">{selectedEntity.file}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  {selectedEntity.collectionName && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300">
                      col: {selectedEntity.collectionName}
                    </span>
                  )}
                  {selectedEntity.timestamps && (
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300">
                      <Clock className="w-2.5 h-2.5" /> timestamps
                    </span>
                  )}
                  {selectedEntity.aliases?.length > 0 && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-400">
                      alias: {selectedEntity.aliases.join(', ')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('graph');
                      setFocusKey(getEntityKey(selectedEntity));
                    }}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-md bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                  >
                    <Network className="w-3 h-3" />
                    Inspect in Graph
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-zinc-400 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-none p-5 space-y-6">
              {/* Fields */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
                    Fields ({selectedEntity.fields?.length || 0})
                  </h4>
                  {(selectedEntity.fields?.length || 0) > 10 && (
                    <input
                      type="text"
                      value={fieldQuery}
                      onChange={(e) => setFieldQuery(e.target.value)}
                      placeholder="Filter fields..."
                      className="w-36 bg-white/[0.05] rounded-lg px-2.5 py-1 text-[11px] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/25"
                    />
                  )}
                </div>
                <div className="space-y-1.5">
                  {filteredFields.map((field, idx) => {
                    const targetRel = relationships.find(
                      (r) => r.sourceKey === getEntityKey(selectedEntity) && r.field === field.name,
                    );
                    return (
                      <div key={idx} className="bg-white/[0.03] rounded-xl px-3 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {field.primaryKey || field.name.toLowerCase() === 'id' || field.name.toLowerCase() === '_id' ? (
                              <Key className="w-3 h-3 text-zinc-300 shrink-0" />
                            ) : field.ref || field.refPath ? (
                              <Link2 className="w-3 h-3 text-zinc-400 shrink-0" />
                            ) : null}
                            <span className={`font-mono text-[12px] truncate ${field.required ? 'text-white font-semibold' : 'text-zinc-300'}`}>
                              {field.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {field.unique && (
                              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.08] text-zinc-200">
                                unique
                              </span>
                            )}
                            {field.index && !field.unique && (
                              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400">
                                idx
                              </span>
                            )}
                            {field.required && (
                              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.1] text-white">
                                req
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] font-mono">
                          <span className="text-zinc-400 bg-white/[0.05] px-1.5 py-0.5 rounded">
                            {field.type}
                          </span>
                          {targetRel?.resolved && targetRel.targetKey ? (
                            <button
                              type="button"
                              onClick={() => openEntity(targetRel.targetKey)}
                              className="inline-flex items-center gap-1 text-white bg-white/[0.1] hover:bg-white hover:text-black px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                            >
                              → {targetRel.targetName}
                            </button>
                          ) : field.refPath ? (
                            <span className="text-zinc-300 bg-white/[0.06] px-1.5 py-0.5 rounded">
                              refPath: {field.refPath}
                            </span>
                          ) : field.ref ? (
                            <span className="text-rose-300 bg-rose-500/15 px-1.5 py-0.5 rounded">
                              → {field.ref} (unresolved)
                            </span>
                          ) : null}
                          {field.default !== null && field.default !== undefined && field.default !== '' && (
                            <span className="text-zinc-500 truncate max-w-[180px]">
                              = {field.default}
                            </span>
                          )}
                        </div>

                        {Array.isArray(field.enum) && field.enum.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {field.enum.slice(0, 8).map((val, i) => (
                              <span key={i} className="text-[10px] font-mono text-zinc-400 bg-white/[0.04] px-1.5 py-0.5 rounded">
                                {val}
                              </span>
                            ))}
                            {field.enum.length > 8 && (
                              <span className="text-[10px] text-zinc-500">+{field.enum.length - 8}</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Indexes */}
              {selectedEntity.indexes?.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5" />
                    Indexes ({selectedEntity.indexes.length})
                  </h4>
                  <div className="space-y-1.5">
                    {selectedEntity.indexes.map((idx, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 bg-white/[0.03] rounded-xl px-3 py-2 text-[11px] font-mono">
                        <span className="text-zinc-200 truncate">{(idx.fields || []).join(', ')}</span>
                        {idx.unique && (
                          <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.1] text-white shrink-0">
                            unique
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Outgoing References */}
              {selectedOutgoing.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5" />
                    Outgoing ({selectedOutgoing.length})
                  </h4>
                  <div className="space-y-1.5">
                    {selectedOutgoing.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        disabled={!rel.targetKey}
                        onClick={() => rel.targetKey && openEntity(rel.targetKey)}
                        className="w-full flex items-center justify-between gap-2 bg-white/[0.03] hover:bg-white/[0.07] disabled:hover:bg-white/[0.03] rounded-xl px-3 py-2.5 text-xs transition-colors cursor-pointer disabled:cursor-default"
                      >
                        <span className="font-mono text-zinc-400 truncate">
                          {rel.field}{rel.isArray ? ' []' : ''}
                        </span>
                        <span className={`inline-flex items-center gap-1 font-semibold shrink-0 ${rel.resolved ? 'text-white' : 'text-rose-400'}`}>
                          {rel.targetName}
                          {rel.targetKey && <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Incoming References */}
              {selectedIncoming.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Incoming ({selectedIncoming.length})
                  </h4>
                  <div className="space-y-1.5">
                    {selectedIncoming.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => openEntity(rel.sourceKey)}
                        className="w-full flex items-center justify-between gap-2 bg-white/[0.03] hover:bg-white/[0.07] rounded-xl px-3 py-2.5 text-xs transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1 font-semibold text-white truncate">
                          {rel.sourceName}
                          <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                        </span>
                        <span className="font-mono text-zinc-400 shrink-0">
                          {rel.field}{rel.isArray ? ' []' : ''}
                        </span>
                      </button>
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
