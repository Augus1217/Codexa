import React from 'react';
import { ZoomIn, ZoomOut, Maximize, Target } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';

export default function RoadmapToolbar() {
    const { zoomIn, zoomOut, fitView } = useReactFlow();

    return (
        <div className="shastra-roadmap-toolbar">
            <button onClick={() => zoomIn()} aria-label="Zoom In" title="Zoom In">
                <ZoomIn className="w-5 h-5" />
            </button>
            <button onClick={() => zoomOut()} aria-label="Zoom Out" title="Zoom Out">
                <ZoomOut className="w-5 h-5" />
            </button>
            <button onClick={() => fitView({ padding: 0.2, duration: 800 })} aria-label="Fit View" title="Fit to Screen">
                <Maximize className="w-4 h-4" />
            </button>
        </div>
    );
}
