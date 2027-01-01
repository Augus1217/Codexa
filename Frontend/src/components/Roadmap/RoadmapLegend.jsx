import React from 'react';

export default function RoadmapLegend() {
    return (
        <div className="shastra-roadmap-legend">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Legend</h4>
            
            <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-blue-50 border border-blue-200 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <span className="text-xs text-gray-700 font-medium">Personal Recommendation</span>
                </div>
                
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-[#0070F3]/10 border border-[#3291FF] rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-[#0060DF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <span className="text-xs text-gray-700 font-medium">Alternative Option</span>
                </div>
                
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-[#0070F3]/10 border border-[#3291FF] rounded flex items-center justify-center">
                        <svg className="w-3 h-3 text-[#0060DF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <span className="text-xs text-gray-700 font-medium">Completed</span>
                </div>
                
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-[#0070F3]/10 border border-[#3291FF] rounded flex items-center justify-center animate-pulse-subtle"></div>
                    <span className="text-xs text-gray-700 font-medium">In Progress</span>
                </div>

                <div className="mt-2 pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-2 mt-1">
                        <div className="w-5 h-0.5 bg-white"></div>
                        <span className="text-xs text-gray-500">Primary Path</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                        <div className="w-5 h-0.5 bg-zinc-300 opacity-60" style={{ borderTop: '2px dashed #d4d4d8' }}></div>
                        <span className="text-xs text-gray-500">Optional / Alternative</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
