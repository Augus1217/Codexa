import dagre from 'dagre';

/**
 * Layout engine that uses dagre for automatic graph layout.
 * Takes an array of nodes and edges and returns positioned nodes.
 */
const NODE_WIDTHS = {
    stage: 220,
    topic: 200,
    subtopic: 170,
    milestone: 180,
    info: 240,
};

const NODE_HEIGHTS = {
    stage: 60,
    topic: 50,
    subtopic: 40,
    milestone: 50,
    info: 80,
};

/**
 * Apply dagre layout to nodes and edges.
 * @param {Array} nodes - React Flow nodes
 * @param {Array} edges - React Flow edges
 * @param {Object} options - Layout options
 * @returns {{ nodes: Array, edges: Array }}
 */
export function applyDagreLayout(nodes, edges, options = {}) {
    const {
        direction = 'TB', // TB = top-to-bottom, LR = left-to-right
        rankSep = 100,
        nodeSep = 60,
        edgeSep = 30,
    } = options;

    const g = new dagre.graphlib.Graph();
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({
        rankdir: direction,
        ranksep: rankSep,
        nodesep: nodeSep,
        edgesep: edgeSep,
        marginx: 40,
        marginy: 40,
    });

    // Add nodes to dagre graph
    nodes.forEach((node) => {
        const nodeType = node.type || 'topic';
        const width = NODE_WIDTHS[nodeType] || 200;
        const height = NODE_HEIGHTS[nodeType] || 50;
        g.setNode(node.id, { width, height });
    });

    // Add edges to dagre graph
    edges.forEach((edge) => {
        g.setEdge(edge.source, edge.target);
    });

    // Run layout
    dagre.layout(g);

    // Apply calculated positions back to nodes
    const layoutedNodes = nodes.map((node) => {
        const nodeType = node.type || 'topic';
        const dagreNode = g.node(node.id);
        const width = NODE_WIDTHS[nodeType] || 200;
        const height = NODE_HEIGHTS[nodeType] || 50;

        return {
            ...node,
            position: {
                x: dagreNode.x - width / 2,
                y: dagreNode.y - height / 2,
            },
            measured: { width, height },
        };
    });

    return { nodes: layoutedNodes, edges };
}

/**
 * Build a hierarchical roadmap layout for a central spine design.
 * Places stage nodes along a vertical center spine, with topics branching left/right.
 */
export function buildSpineLayout(stages) {
    const nodes = [];
    const edges = [];
    
    const SPINE_X = 400;
    const STAGE_GAP_Y = 200;
    const TOPIC_OFFSET_X = 300;
    const TOPIC_GAP_Y = 70;
    const SUBTOPIC_OFFSET_X = 220;
    const SUBTOPIC_GAP_Y = 50;

    let currentY = 60;

    stages.forEach((stage, stageIdx) => {
        const stageId = `stage-${stageIdx}`;
        
        // Stage node (centered on spine)
        nodes.push({
            id: stageId,
            type: 'stage',
            position: { x: SPINE_X - 110, y: currentY },
            data: {
                label: stage.title,
                description: stage.description || '',
                progress: stage.progress || 0,
                status: stage.status || 'not-started',
                isRecommended: stage.isRecommended || false,
                stageIndex: stageIdx,
            },
        });

        // Connect to previous stage
        if (stageIdx > 0) {
            edges.push({
                id: `e-stage-${stageIdx - 1}-${stageId}`,
                source: `stage-${stageIdx - 1}`,
                target: stageId,
                type: 'primary',
            });
        }

        // Topics branch left and right alternately
        const topics = stage.topics || [];
        let topicY = currentY;
        
        topics.forEach((topic, topicIdx) => {
            const topicId = `${stageId}-topic-${topicIdx}`;
            const isLeft = topicIdx % 2 === 0;
            const offsetX = isLeft ? -TOPIC_OFFSET_X : TOPIC_OFFSET_X;

            nodes.push({
                id: topicId,
                type: 'topic',
                position: { 
                    x: SPINE_X - 100 + offsetX, 
                    y: topicY + (topicIdx * TOPIC_GAP_Y) 
                },
                data: {
                    label: topic.title,
                    description: topic.description || '',
                    status: topic.status || 'not-started',
                    isRecommended: topic.isRecommended || false,
                    isAlternative: topic.isAlternative || false,
                    isOptional: topic.isOptional || false,
                    progress: topic.progress || 0,
                    category: topic.category || '',
                    estimatedTime: topic.estimatedTime || '',
                    priority: topic.priority || '',
                },
            });

            // Connect topic to stage
            edges.push({
                id: `e-${stageId}-${topicId}`,
                source: stageId,
                target: topicId,
                type: topic.isOptional || topic.isAlternative ? 'secondary' : 'primary',
            });

            // Subtopics
            const subtopics = topic.subtopics || [];
            subtopics.forEach((sub, subIdx) => {
                const subId = `${topicId}-sub-${subIdx}`;
                const subOffsetX = isLeft ? -SUBTOPIC_OFFSET_X : SUBTOPIC_OFFSET_X;

                nodes.push({
                    id: subId,
                    type: 'subtopic',
                    position: {
                        x: SPINE_X - 85 + offsetX + subOffsetX,
                        y: topicY + (topicIdx * TOPIC_GAP_Y) + ((subIdx + 1) * SUBTOPIC_GAP_Y),
                    },
                    data: {
                        label: sub.title || sub,
                        status: sub.status || 'not-started',
                        isRecommended: sub.isRecommended || false,
                    },
                });

                edges.push({
                    id: `e-${topicId}-${subId}`,
                    source: topicId,
                    target: subId,
                    type: 'secondary',
                });
            });
        });

        // Calculate next stage position
        const totalTopicHeight = topics.length * TOPIC_GAP_Y;
        const maxSubtopics = Math.max(0, ...topics.map(t => (t.subtopics || []).length));
        currentY += STAGE_GAP_Y + totalTopicHeight + (maxSubtopics * SUBTOPIC_GAP_Y);
    });

    return { nodes, edges };
}
