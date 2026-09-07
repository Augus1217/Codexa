import React from 'react';
import { Check, Target, Clock, ArrowRight } from 'lucide-react';

export default function WorkflowStage({ stage, index, isLeft, onClick }) {
    const status = stage.status || 'not-started';
    const isCompleted = status === 'completed';
    const isActive = status === 'in-progress';

    return (
        <div className={`shastra-workflow-stage flex ${isLeft ? 'flex-row' : 'flex-row-reverse'} items-center w-full max-w-4xl mx-auto group`}>
            
            {/* Content Side */}
            <div className={`w-1/2 flex ${isLeft ? 'justify-end pr-12' : 'justify-start pl-12'}`}>
                <div 
                    onClick={() => onClick(stage)}
                    className={`
                        relative w-[320px] bg-white rounded-xl border p-5 shadow-sm transition-all duration-300 cursor-pointer
                        ${isActive ? 'border-indigo-400 ring-4 ring-indigo-50 shadow-md transform scale-105' : 'border-gray-200 hover:border-indigo-300 hover:shadow-md hover:-translate-y-1'}
                        ${isCompleted ? 'bg-gray-50/50' : ''}
                    `}
                >
                    <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                            isCompleted ? 'bg-emerald-100 text-emerald-700' :
                            isActive ? 'bg-indigo-100 text-indigo-700' :
                            'bg-gray-100 text-gray-500'
                        }`}>
                            Stage {index + 1}
                        </span>
                        
                        {stage.estimatedTime && (
                            <span className="text-[10px] font-medium text-gray-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {stage.estimatedTime}
                            </span>
                        )}
                    </div>
                    
                    <h3 className={`text-base font-bold mb-2 ${isCompleted ? 'text-gray-700' : 'text-gray-900'}`}>
                        {stage.title}
                    </h3>
                    
                    <p className={`text-sm leading-relaxed line-clamp-2 mb-4 ${isCompleted ? 'text-gray-400' : 'text-gray-600'}`}>
                        {stage.description}
                    </p>
                    
                    {/* Progress indicator for tasks inside stage */}
                    {stage.tasks && stage.tasks.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-[11px] font-medium text-gray-500">
                                {stage.tasks.filter(t => t.status === 'completed').length} / {stage.tasks.length} tasks
                            </span>
                            <div className="flex -space-x-1">
                                {stage.tasks.slice(0, 3).map((task, i) => (
                                    <div key={i} className={`w-5 h-5 rounded-full border-2 border-white flex items-center justify-center ${
                                        task.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-400'
                                    }`}>
                                        {task.status === 'completed' ? <Check className="w-3 h-3" /> : <span className="text-[8px] font-bold">{i+1}</span>}
                                    </div>
                                ))}
                                {stage.tasks.length > 3 && (
                                    <div className="w-5 h-5 rounded-full border-2 border-white bg-gray-50 flex items-center justify-center text-[8px] font-bold text-gray-400">
                                        +{stage.tasks.length - 3}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Center Node */}
            <div className="relative flex justify-center items-center z-20">
                <div className={`
                    w-12 h-12 rounded-full border-4 flex items-center justify-center bg-white transition-all duration-300
                    ${isCompleted ? 'border-emerald-400' : isActive ? 'border-indigo-500 workflow-active-pulse' : 'border-gray-200'}
                `}>
                    {isCompleted ? (
                        <Check className="w-5 h-5 text-emerald-500" strokeWidth={3} />
                    ) : isActive ? (
                        <Target className="w-5 h-5 text-indigo-500" strokeWidth={2.5} />
                    ) : (
                        <span className="text-sm font-bold text-gray-400">{index + 1}</span>
                    )}
                </div>
                
                {/* Connector line to the card */}
                <div className={`
                    absolute top-1/2 -translate-y-1/2 w-12 h-0.5
                    ${isLeft ? 'right-full' : 'left-full'}
                    ${isCompleted ? 'bg-emerald-200' : isActive ? 'bg-indigo-300' : 'bg-gray-200'}
                `} />
            </div>
            
            {/* Empty space for alternating layout */}
            <div className="w-1/2" />
        </div>
    );
}
