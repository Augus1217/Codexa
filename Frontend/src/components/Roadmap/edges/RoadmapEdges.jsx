import React, { memo } from 'react';
import { BaseEdge, getStraightPath, getBezierPath } from '@xyflow/react';

/**
 * Primary Edge — Solid connector for main progression path.
 * Blue/indigo solid line.
 */
export const PrimaryEdge = memo(function PrimaryEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd }) {
    const [edgePath] = getBezierPath({
        sourceX, sourceY, targetX, targetY,
        sourcePosition, targetPosition,
    });

    return (
        <BaseEdge
            path={edgePath}
            markerEnd={markerEnd}
            style={{
                stroke: '#6366F1',
                strokeWidth: 2.5,
                strokeLinecap: 'round',
            }}
        />
    );
});

/**
 * Secondary Edge — Dotted connector for optional/alternative paths.
 * Blue dotted line.
 */
export const SecondaryEdge = memo(function SecondaryEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd }) {
    const [edgePath] = getBezierPath({
        sourceX, sourceY, targetX, targetY,
        sourcePosition, targetPosition,
    });

    return (
        <BaseEdge
            path={edgePath}
            markerEnd={markerEnd}
            style={{
                stroke: '#6366F1',
                strokeWidth: 1.5,
                strokeDasharray: '6 4',
                strokeLinecap: 'round',
                opacity: 0.6,
            }}
        />
    );
});

/**
 * Branch Edge — Connector for specialization branches.
 * Lighter blue solid line.
 */
export const BranchEdge = memo(function BranchEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd }) {
    const [edgePath] = getStraightPath({
        sourceX, sourceY, targetX, targetY,
    });

    return (
        <BaseEdge
            path={edgePath}
            markerEnd={markerEnd}
            style={{
                stroke: '#93C5FD',
                strokeWidth: 1.5,
                strokeLinecap: 'round',
            }}
        />
    );
});
