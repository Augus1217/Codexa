import React, { useState } from 'react';
import WorkflowStage from './WorkflowStage';
import WorkflowDetailPanel from './WorkflowDetailPanel';
import { Target, ChevronLeft, Sparkles } from 'lucide-react';
import './workflow.css';

export default function WorkflowShell({ workflowData, onBack, onCustomize }) {
    const [selectedStage, setSelectedStage] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    if (!workflowData || !workflowData.stages) {
        return null;
    }

    const { title, description, stages } = workflowData;

    const handleStageClick = (stage) => {
        setSelectedStage(stage);
        setIsDetailOpen(true);
    };

    const handleCloseDetail = () => {
        setIsDetailOpen(false);
        setTimeout(() => setSelectedStage(null), 300);
    };

    return (
        <div className="shastra-workflow-shell bg-[#FAFAFA] min-h-screen">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-6 sticky top-0 z-30 shadow-sm">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {onBack && (
                            <button 
                                onClick={onBack}
                                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                        )}
                        <div>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600 mb-1">
                                <Target className="w-3.5 h-3.5" />
                                Execution Workflow
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                            {description && (
                                <p className="text-sm text-gray-500 mt-1">{description}</p>
                            )}
                        </div>
                    </div>
                    
                    {onCustomize && (
                        <button 
                            onClick={onCustomize}
                            className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg text-sm font-semibold transition-colors border border-indigo-200"
                        >
                            <Sparkles className="w-4 h-4" />
                            Customize
                        </button>
                    )}
                </div>
            </div>

            {/* Workflow Container */}
            <div className="shastra-workflow-container max-w-5xl mx-auto relative flex-1">
                {/* The central spine */}
                <div className="shastra-workflow-spine" />
                
                {/* The stages */}
                {stages.map((stage, index) => (
                    <WorkflowStage 
                        key={index}
                        stage={stage}
                        index={index}
                        isLeft={index % 2 === 0}
                        onClick={handleStageClick}
                    />
                ))}
                
                {/* End point marker */}
                <div className="relative z-20 mt-8 w-16 h-16 rounded-full border-4 border-gray-200 bg-gray-50 flex flex-col items-center justify-center text-gray-400">
                    <Target className="w-6 h-6 mb-1" />
                    <span className="text-[9px] font-bold uppercase tracking-wider">Goal</span>
                </div>
            </div>

            {/* Detail Panel Drawer */}
            <WorkflowDetailPanel 
                isOpen={isDetailOpen}
                stage={selectedStage}
                onClose={handleCloseDetail}
            />
        </div>
    );
}
