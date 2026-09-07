import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

/**
 * Subtopic Node — Small leaf node connected to topics.
 * Cream/beige fill, compact size, minimal detail.
 */
const SubtopicNode = memo(function SubtopicNode({ data, selected }) {
    const status = data.status || 'not-started';
    
    const bg = status === 'completed' 
        ? 'bg-emerald-50 border-emerald-200' 
        : 'bg-amber-50/60 border-amber-200/60';

    return (
        <div
            className={`
                relative px-3 py-2 rounded-md border shadow-xs transition-all duration-200
                min-w-[140px] max-w-[180px]
                ${bg}
                ${selected ? 'ring-2 ring-blue-500 ring-offset-1 shadow-sm scale-105' : ''}
                cursor-pointer hover:shadow-sm hover:scale-[1.02]
            `}
        >
            <Handle type="target" position={Position.Left} className="!bg-gray-300 !border-gray-400 !w-1 !h-1" />
            <Handle type="target" position={Position.Top} className="!bg-gray-300 !border-gray-400 !w-1 !h-1" id="top" />
            
            <div className="flex items-center gap-1.5">
                {status === 'completed' ? (
                    <svg className="w-3 h-3 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                ) : data.isRecommended ? (
                    <svg className="w-3 h-3 text-blue-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                ) : null}
                <span className="text-[11px] font-medium text-gray-700 leading-tight line-clamp-2">
                    {data.label}
                </span>
            </div>

            <Handle type="source" position={Position.Right} className="!bg-gray-300 !border-gray-400 !w-1 !h-1" />
            <Handle type="source" position={Position.Bottom} className="!bg-gray-300 !border-gray-400 !w-1 !h-1" id="bottom" />
        </div>
    );
});

export default SubtopicNode;
