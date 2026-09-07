import React from 'react';
import { Target, Sparkles, ChevronLeft } from 'lucide-react';

export default function RoadmapHeader({ title, description, overallScore, onBack, onCustomize }) {
    return (
        <div className="shastra-roadmap-header">
            <div className="flex items-center gap-4">
                {onBack && (
                    <button 
                        onClick={onBack}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                        aria-label="Go back"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                )}
                
                <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">
                        <Target className="w-3.5 h-3.5" />
                        Personalized Roadmap
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{title || 'Your Learning Path'}</h2>
                    {description && (
                        <p className="text-sm text-gray-500 mt-1 max-w-2xl">
                            {description}
                        </p>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-4">
                {overallScore && (
                    <div className="hidden sm:flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Readiness Score</span>
                            <span className="text-lg font-bold text-gray-900 leading-none">{overallScore.score}<span className="text-gray-400 text-sm">/100</span></span>
                        </div>
                        <div className="w-10 h-10 rounded-full border-4 border-emerald-100 flex items-center justify-center relative">
                            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                                <path
                                    className="text-emerald-500"
                                    strokeDasharray={`${overallScore.score}, 100`}
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                />
                            </svg>
                        </div>
                    </div>
                )}
                
                {onCustomize && (
                    <button 
                        onClick={onCustomize}
                        className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-lg text-sm font-semibold transition-colors border border-blue-200"
                    >
                        <Sparkles className="w-4 h-4" />
                        Customize
                    </button>
                )}
            </div>
        </div>
    );
}
