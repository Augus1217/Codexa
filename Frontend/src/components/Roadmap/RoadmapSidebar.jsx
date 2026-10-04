import React from 'react';
import { BookOpen, Compass, CheckCircle2, Circle } from 'lucide-react';

export default function RoadmapSidebar({ stages }) {
    if (!stages || stages.length === 0) return null;

    // Calculate basic progress
    let totalTopics = 0;
    let completedTopics = 0;
    
    stages.forEach(stage => {
        if (stage.topics) {
            stage.topics.forEach(topic => {
                totalTopics++;
                if (topic.status === 'completed') completedTopics++;
            });
        }
    });

    const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    return (
        <div className="w-64 bg-white border-r border-gray-200 shadow-[2px_0_10px_rgba(0,0,0,0.02)] hidden lg:flex flex-col h-full z-10 overflow-y-auto scrollbar-none">
            <div className="p-6 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Compass className="w-4 h-4 text-blue-500" />
                    Overview
                </h3>
                
                <div className="mb-2 flex justify-between items-end">
                    <span className="text-xs text-gray-500 font-medium">Roadmap Progress</span>
                    <span className="text-lg font-bold text-gray-900">{progressPercentage}%</span>
                </div>
                
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
                    <div 
                        className="h-full bg-blue-500 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progressPercentage}%` }}
                    />
                </div>
                
                <div className="text-xs text-gray-500">
                    <span className="font-semibold text-gray-700">{completedTopics}</span> of {totalTopics} topics completed
                </div>
            </div>

            <div className="p-6 flex-1">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Stages</h3>
                
                <div className="flex flex-col gap-4">
                    {stages.map((stage, idx) => {
                        const isCompleted = stage.status === 'completed';
                        const inProgress = stage.status === 'in-progress';
                        
                        return (
                            <div key={idx} className="flex gap-3">
                                <div className="flex flex-col items-center mt-0.5">
                                    {isCompleted ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                    ) : inProgress ? (
                                        <div className="w-4 h-4 rounded-full border-2 border-amber-500 bg-amber-100 animate-pulse-subtle"></div>
                                    ) : (
                                        <Circle className="w-4 h-4 text-gray-300" />
                                    )}
                                    {idx < stages.length - 1 && (
                                        <div className={`w-0.5 h-full my-1 ${isCompleted ? 'bg-emerald-200' : 'bg-gray-100'}`}></div>
                                    )}
                                </div>
                                <div className="pb-4">
                                    <h4 className={`text-sm font-semibold leading-tight mb-1 ${
                                        isCompleted ? 'text-gray-900' : inProgress ? 'text-blue-700' : 'text-gray-500'
                                    }`}>
                                        {stage.title}
                                    </h4>
                                    <p className="text-[11px] text-gray-500 leading-snug line-clamp-2">
                                        {stage.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-gray-200">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                        <h5 className="text-[11px] font-bold text-gray-900 leading-tight">View Details</h5>
                        <p className="text-[10px] text-gray-500">Click any node on the canvas</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
