import React, { useState, useMemo, useEffect } from 'react';
import RoadmapHeader from './RoadmapHeader';
import RoadmapSidebar from './RoadmapSidebar';
import RoadmapCanvas from './RoadmapCanvas';
import RoadmapLegend from './RoadmapLegend';
import RoadmapToolbar from './RoadmapToolbar';
import RoadmapDetailPanel from './RoadmapDetailPanel';
import { parseMarkdownToRoadmap } from './utils/markdownToRoadmap';
import { parseGrowthPlanToRoadmap } from './utils/jsonToRoadmap';
import { buildSpineLayout } from './utils/layoutEngine';
import { ReactFlowProvider } from '@xyflow/react';
import './roadmap.css';

/**
 * Main orchestrator component for the Roadmap UI.
 * Can consume either raw Markdown (from Chat) or JSON data (from Growth Plan).
 */
export default function RoadmapShell({ 
    markdownData = null, 
    jsonData = null, 
    onBack = null,
    onCustomize = null,
}) {
    const [selectedNode, setSelectedNode] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // Parse input data into standard roadmap format
    const parsedData = useMemo(() => {
        if (markdownData) return parseMarkdownToRoadmap(markdownData);
        if (jsonData) return parseGrowthPlanToRoadmap(jsonData);
        return { title: 'Empty Roadmap', stages: [] };
    }, [markdownData, jsonData]);

    // Build the React Flow nodes and edges using our custom layout engine
    const { nodes, edges } = useMemo(() => {
        if (!parsedData.stages || parsedData.stages.length === 0) {
            return { nodes: [], edges: [] };
        }
        return buildSpineLayout(parsedData.stages);
    }, [parsedData.stages]);

    const handleNodeClick = (node) => {
        setSelectedNode(node);
        setIsDetailOpen(true);
    };

    const handleCloseDetail = () => {
        setIsDetailOpen(false);
        // Add a slight delay before clearing the node so the exit animation looks smooth
        setTimeout(() => setSelectedNode(null), 300);
    };

    if (nodes.length === 0) {
        return (
            <div className="flex items-center justify-center h-full w-full bg-gray-50 text-gray-400">
                <p>Generating roadmap visualization...</p>
            </div>
        );
    }

    return (
        <div className="shastra-roadmap-shell">
            <RoadmapHeader 
                title={parsedData.title}
                overallScore={parsedData.overallScore}
                onBack={onBack}
                onCustomize={onCustomize}
            />
            
            <div className="flex-1 relative flex overflow-hidden">
                <RoadmapSidebar stages={parsedData.stages} />
                
                <ReactFlowProvider>
                    <div className="flex-1 relative">
                        <RoadmapCanvas 
                            initialNodes={nodes} 
                            initialEdges={edges} 
                            onNodeClick={handleNodeClick}
                        />
                        
                        <RoadmapLegend />
                        <RoadmapToolbar />
                    </div>
                </ReactFlowProvider>
                
                <RoadmapDetailPanel 
                    isOpen={isDetailOpen} 
                    nodeData={selectedNode} 
                    onClose={handleCloseDetail} 
                />
            </div>
        </div>
    );
}
