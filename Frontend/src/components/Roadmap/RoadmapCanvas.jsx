import React, { useCallback, useEffect, useState, useMemo } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    addEdge,
    Panel,
    useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import StageNode from './nodes/StageNode';
import TopicNode from './nodes/TopicNode';
import SubtopicNode from './nodes/SubtopicNode';
import InfoCard from './nodes/InfoCard';
import { PrimaryEdge, SecondaryEdge, BranchEdge } from './edges/RoadmapEdges';

// Register custom node and edge types outside component to avoid re-renders
const nodeTypes = {
    stage: StageNode,
    topic: TopicNode,
    subtopic: SubtopicNode,
    info: InfoCard,
};

const edgeTypes = {
    primary: PrimaryEdge,
    secondary: SecondaryEdge,
    branch: BranchEdge,
};

const defaultViewport = { x: 0, y: 0, zoom: 0.8 };

export default function RoadmapCanvas({ initialNodes, initialEdges, onNodeClick }) {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const { fitView } = useReactFlow();

    // Update state if props change (e.g., new data loaded)
    useEffect(() => {
        setNodes(initialNodes);
        setEdges(initialEdges);
        // Add a small delay to allow React Flow to measure nodes before fitting
        setTimeout(() => {
            fitView({ padding: 0.2, duration: 800 });
        }, 100);
    }, [initialNodes, initialEdges, setNodes, setEdges, fitView]);

    const onConnect = useCallback(
        (params) => setEdges((eds) => addEdge({ ...params, type: 'primary' }, eds)),
        [setEdges],
    );

    const handleNodeClick = useCallback((event, node) => {
        if (onNodeClick) {
            onNodeClick(node);
        }
    }, [onNodeClick]);

    return (
        <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={handleNodeClick}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultViewport={defaultViewport}
            minZoom={0.1}
            maxZoom={2}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            attributionPosition="bottom-right"
            className="shastra-roadmap-canvas"
        >
            <Background color="#E5E7EB" gap={40} size={1} />
            <Controls showInteractive={false} className="bg-white border-gray-200 shadow-sm" />
            <MiniMap 
                nodeStrokeColor={(n) => {
                    if (n.type === 'stage') return '#0070F3';
                    if (n.type === 'topic') return '#3B82F6';
                    return '#9CA3AF';
                }}
                nodeColor={(n) => {
                    if (n.type === 'stage') return '#FEF3C7';
                    if (n.type === 'topic') return '#ffffff';
                    return '#F3F4F6';
                }}
                nodeBorderRadius={8}
                maskColor="rgba(249, 250, 251, 0.7)"
                className="bg-white border-gray-200 shadow-sm rounded-lg"
            />
        </ReactFlow>
    );
}


