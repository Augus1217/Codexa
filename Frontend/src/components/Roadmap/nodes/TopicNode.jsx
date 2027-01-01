import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

/**
 * Topic Node — Standard topic card branching from the spine.
 * White fill, thin border, positioned left/right of the center.
 */
const TopicNode = memo(function TopicNode({ data, selected }) {
    const statusStyles = {
        'completed': {
            container: 'bg-white border-[#3291FF] opacity-90',
            badge: 'bg-[#0070F3]/10 text-[#0060DF] border-[#3291FF]',
        },
        'in-progress': {
            container: 'bg-white border-[#3291FF] animate-pulse-subtle',
            badge: 'bg-[#0070F3]/10 text-[#0060DF] border-[#3291FF]',
        },
        'not-started': {
            container: 'bg-white border-gray-200',
            badge: 'bg-gray-50 text-gray-500 border-gray-200',
        },
        'locked': {
            container: 'bg-gray-50 border-gray-200 opacity-50',
            badge: 'bg-gray-100 text-gray-400 border-gray-200',
        },
    };

    const status = data.status || 'not-started';
    const styles = statusStyles[status] || statusStyles['not-started'];

    return (
        <div
            className={`
                relative px-4 py-3 rounded-lg border shadow-sm transition-all duration-200
                min-w-[180px] max-w-[210px]
                ${styles.container}
                ${selected ? 'ring-2 ring-blue-500 ring-offset-1 shadow-md scale-105' : ''}
                cursor-pointer hover:shadow-md hover:border-gray-300 hover:scale-[1.02]
            `}
        >
            <Handle type="target" position={Position.Left} className="!bg-blue-400 !border-blue-600 !w-1.5 !h-1.5" />
            <Handle type="target" position={Position.Top} className="!bg-blue-400 !border-blue-600 !w-1.5 !h-1.5" id="top" />
            
            <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-gray-800 leading-tight">
                    {data.label}
                </span>
                
                {/* Badges row */}
                <div className="flex flex-wrap gap-1">
                    {data.isRecommended && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-200">
                            <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            Recommended
                        </span>
                    )}
                    {data.isAlternative && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#0070F3]/10 text-[#0060DF] border border-[#3291FF]">
                            Alternative
                        </span>
                    )}
                    {data.isOptional && !data.isAlternative && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-gray-50 text-gray-500 border border-gray-200">
                            Optional
                        </span>
                    )}
                    {data.category && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium bg-gray-50 text-gray-500 border border-gray-200 capitalize">
                            {data.category}
                        </span>
                    )}
                </div>
            </div>

            {/* Status indicator */}
            {status === 'completed' && (
                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#0070F3] rounded-full flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-theme-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            )}

            <Handle type="source" position={Position.Right} className="!bg-blue-400 !border-blue-600 !w-1.5 !h-1.5" />
            <Handle type="source" position={Position.Bottom} className="!bg-blue-400 !border-blue-600 !w-1.5 !h-1.5" id="bottom" />
        </div>
    );
});

export default TopicNode;
