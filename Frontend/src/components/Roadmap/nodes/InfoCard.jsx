import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

/**
 * InfoCard Node — Floating contextual information card.
 * Used for guidance text, project ideas, tips etc.
 */
const InfoCard = memo(function InfoCard({ data }) {
    return (
        <div className="px-4 py-3 rounded-lg bg-white border border-gray-200 shadow-sm max-w-[260px]">
            <Handle type="target" position={Position.Right} className="!bg-transparent !border-transparent" />
            <Handle type="target" position={Position.Left} className="!bg-transparent !border-transparent" id="left" />
            
            <p className="text-[12px] text-gray-600 leading-relaxed font-normal">
                {data.label}
            </p>
            
            {data.actionLabel && (
                <div className="mt-2 inline-block px-3 py-1.5 rounded bg-gray-100 text-[11px] font-medium text-gray-700 border border-gray-200">
                    {data.actionLabel}
                </div>
            )}
        </div>
    );
});

export default InfoCard;
