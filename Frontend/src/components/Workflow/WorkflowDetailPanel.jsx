import React from 'react';
import { X, CheckCircle2, Circle, Clock, ExternalLink } from 'lucide-react';

export default function WorkflowDetailPanel({ isOpen, stage, onClose }) {
    if (!stage) return null;

    const isCompleted = stage.status === 'completed';

    return (
        <div className={`shastra-roadmap-detail-panel ${isOpen ? 'open' : ''}`}>
            <div className="detail-panel-header">
                <div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded mb-2 inline-block ${
                        isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                        {isCompleted ? 'Completed' : 'In Progress'}
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 leading-tight">{stage.title}</h3>
                </div>
                <button 
                    onClick={onClose}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="detail-panel-content">
                {stage.description && (
                    <div className="mb-8">
                        <p className="text-sm text-gray-600 leading-relaxed">
                            {stage.description}
                        </p>
                    </div>
                )}

                {stage.tasks && stage.tasks.length > 0 && (
                    <div className="mb-8">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center justify-between">
                            <span>Stage Tasks</span>
                            <span className="text-[10px] font-medium bg-gray-100 px-2 py-0.5 rounded text-gray-500">
                                {stage.tasks.filter(t => t.status === 'completed').length} / {stage.tasks.length}
                            </span>
                        </h4>
                        
                        <div className="space-y-3">
                            {stage.tasks.map((task, idx) => {
                                const taskCompleted = task.status === 'completed';
                                return (
                                    <div key={idx} className={`p-3 rounded-lg border transition-all ${
                                        taskCompleted ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-indigo-300 shadow-sm cursor-pointer'
                                    }`}>
                                        <div className="flex items-start gap-3">
                                            <div className="mt-0.5">
                                                {taskCompleted ? (
                                                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                ) : (
                                                    <Circle className="w-5 h-5 text-gray-300" />
                                                )}
                                            </div>
                                            <div>
                                                <h5 className={`text-sm font-medium leading-tight mb-1 ${taskCompleted ? 'text-gray-500 line-through decoration-gray-300' : 'text-gray-900'}`}>
                                                    {task.title}
                                                </h5>
                                                {task.description && (
                                                    <p className="text-[11px] text-gray-500 leading-snug">
                                                        {task.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {stage.resources && stage.resources.length > 0 && (
                    <div className="mb-8">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">Resources</h4>
                        <div className="space-y-2">
                            {stage.resources.map((res, idx) => (
                                <a 
                                    key={idx}
                                    href={res.url || '#'} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group"
                                >
                                    <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-700">{res.name}</span>
                                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-indigo-500" />
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-gray-50">
                <button className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm ${
                    isCompleted ? 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50' : 'bg-gray-900 hover:bg-gray-800 text-theme-text-primary'
                }`}>
                    {isCompleted ? 'Review Stage' : 'Continue Workflow'}
                </button>
            </div>
        </div>
    );
}
