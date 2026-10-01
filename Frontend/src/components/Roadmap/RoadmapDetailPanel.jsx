import React from 'react';
import { X, ExternalLink, PlayCircle, BookOpen, Target, Clock, AlertCircle } from 'lucide-react';

export default function RoadmapDetailPanel({ isOpen, nodeData, onClose }) {
    if (!nodeData) return null;

    const data = nodeData.data || {};
    const type = nodeData.type;

    return (
        <div className={`shastra-roadmap-detail-panel ${isOpen ? 'open' : ''}`}>
            <div className="detail-panel-header">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                            {type === 'stage' ? 'Major Milestone' : type === 'topic' ? 'Topic' : 'Subtopic'}
                        </span>
                        {data.status === 'completed' && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                                Completed
                            </span>
                        )}
                        {data.isRecommended && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded flex items-center gap-1">
                                <SparklesIcon className="w-3 h-3" />
                                Recommended
                            </span>
                        )}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 leading-tight">{data.label}</h3>
                </div>
                <button 
                    onClick={onClose}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="detail-panel-content">
                {/* Status / Meta bar */}
                {(data.estimatedTime || data.priority) && (
                    <div className="flex gap-4 mb-6 p-3 bg-gray-50 rounded-lg border border-gray-100">
                        {data.estimatedTime && (
                            <div>
                                <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-gray-400 tracking-wider mb-0.5">
                                    <Clock className="w-3 h-3" /> Time
                                </span>
                                <span className="text-sm font-medium text-gray-700">{data.estimatedTime}</span>
                            </div>
                        )}
                        {data.priority && (
                            <div>
                                <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-gray-400 tracking-wider mb-0.5">
                                    <Target className="w-3 h-3" /> Priority
                                </span>
                                <span className="text-sm font-medium text-gray-700 capitalize">{data.priority}</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Description / Why it matters */}
                {data.description && (
                    <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Why this matters</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            {data.description}
                        </p>
                    </div>
                )}

                {/* Success Metric */}
                {data.successMetric && (
                    <div className="mb-6 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-800 mb-2 flex items-center gap-1.5">
                            <Target className="w-4 h-4" /> Goal
                        </h4>
                        <p className="text-sm text-blue-900">
                            {data.successMetric}
                        </p>
                    </div>
                )}

                {/* Subtopics List (if stage) */}
                {type === 'stage' && data.stageIndex !== undefined && (
                    <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Topics Covered</h4>
                        <div className="text-sm text-gray-500 italic">
                            Select individual topics on the roadmap for detailed breakdowns.
                        </div>
                    </div>
                )}

                {/* Resources */}
                {data.resource && (
                    <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Recommended Resource</h4>
                        <a 
                            href={data.resource.url || '#'} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group block p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5 text-gray-400 group-hover:text-blue-500">
                                        {data.resource.type === 'video' || data.resource.type === 'course' ? (
                                            <PlayCircle className="w-5 h-5" />
                                        ) : (
                                            <BookOpen className="w-5 h-5" />
                                        )}
                                    </div>
                                    <div>
                                        <h5 className="text-sm font-semibold text-gray-900 group-hover:text-blue-700">
                                            {data.resource.name}
                                        </h5>
                                        {data.resource.type && (
                                            <span className="text-[11px] text-gray-500 capitalize">
                                                {data.resource.type}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-blue-400 flex-shrink-0" />
                            </div>
                        </a>
                    </div>
                )}

                {/* Shastra AI Insight */}
                {data.estimatedImpact === 'high' && (
                    <div className="mt-8 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 opacity-10">
                            <SparklesIcon className="w-16 h-16 text-indigo-500" />
                        </div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 mb-2 relative z-10 flex items-center gap-1.5">
                            <SparklesIcon className="w-4 h-4" /> Shastra AI Insight
                        </h4>
                        <p className="text-sm text-indigo-900 relative z-10 leading-relaxed">
                            This topic has a high estimated impact on your readiness for interviews. Prioritizing this will give you the highest ROI for your target roles.
                        </p>
                    </div>
                )}
            </div>
            
            {/* Actions Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50">
                <button className="w-full py-2.5 bg-gray-900 hover:bg-gray-800 text-theme-text-primary rounded-lg text-sm font-semibold transition-colors shadow-sm">
                    {data.status === 'completed' ? 'Review Material' : 'Start Learning'}
                </button>
            </div>
        </div>
    );
}

// Simple Sparkles Icon since it's not exported from lucide directly sometimes depending on version
function SparklesIcon(props) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
            <path d="M5 3v4"/>
            <path d="M19 17v4"/>
            <path d="M3 5h4"/>
            <path d="M17 19h4"/>
        </svg>
    );
}
