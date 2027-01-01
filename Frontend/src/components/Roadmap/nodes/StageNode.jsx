import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

/**
 * Stage Node — Major milestone on the central spine.
 * Yellow/amber fill, bold text, centered on the roadmap spine.
 */
const StageNode = memo(function StageNode({ data, selected }) {
    const statusStyles = {
        'completed': 'bg-[#0070F3]/10 border-[#0070F3] text-[#0060DF]',
        'in-progress': 'bg-[#0070F3]/10 border-[#0070F3] text-[#0060DF]',
        'not-started': 'bg-[#0070F3]/10 border-[#3291FF] text-[#0060DF]',
        'locked': 'bg-gray-100 border-gray-300 text-gray-500',
    };

    const status = data.status || 'not-started';
    const baseStyle = statusStyles[status] || statusStyles['not-started'];

    return (
        <div
            className={`
                relative px-6 py-3.5 rounded-xl border-2 font-semibold text-center
                shadow-sm transition-all duration-200 min-w-[200px] max-w-[240px]
                ${baseStyle}
                ${selected ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white shadow-lg scale-105' : ''}
                ${data.isRecommended ? 'ring-2 ring-blue-400 ring-offset-1 ring-offset-white' : ''}
                cursor-pointer hover:shadow-md hover:scale-[1.02]
            `}
        >
            <Handle type="target" position={Position.Top} className="!bg-amber-400 !border-amber-600 !w-2 !h-2" />
            
            <div className="flex flex-col items-center gap-1">
                <span className="text-[15px] font-bold leading-tight tracking-tight">
                    {data.label}
                </span>
                {data.description && (
                    <span className="text-[11px] font-normal opacity-60 leading-snug line-clamp-1">
                        {data.description}
                    </span>
                )}
            </div>

            {/* Status indicators */}
            {status === 'completed' && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-[#0070F3] rounded-full flex items-center justify-center shadow-sm">
                    <svg className="w-3 h-3 text-theme-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            )}

            {data.isRecommended && status !== 'completed' && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
                    <svg className="w-3 h-3 text-theme-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            )}

            <Handle type="source" position={Position.Bottom} className="!bg-amber-400 !border-amber-600 !w-2 !h-2" />
        </div>
    );
});

export default StageNode;
