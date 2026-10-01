import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, 
    FileText, 
    Link as LinkIcon, 
    PenTool,
    Loader,
    CheckCircle2,
    Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const JobInputModal = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('paste');
    const [jobText, setJobText] = useState('');
    const [jobUrl, setJobUrl] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisStep, setAnalysisStep] = useState(0);

    const steps = [
        "Reading job description...",
        "Identifying role requirements...",
        "Comparing skills with CodeSarthi Profile...",
        "Reviewing project evidence...",
        "Evaluating career alignment...",
        "Building preparation plan..."
    ];

    const handleAnalyze = () => {
        setIsAnalyzing(true);
        setAnalysisStep(0);

        // Simulate analysis steps
        const interval = setInterval(() => {
            setAnalysisStep(prev => {
                if (prev < steps.length - 1) return prev + 1;
                clearInterval(interval);
                setTimeout(() => {
                    setIsAnalyzing(false);
                    onClose();
                    navigate('/app/career/job-match/job_1');
                }, 1000);
                return prev;
            });
        }, 800);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-theme-bg-primary/80 backdrop-blur-sm">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-3xl w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl"
            >
                {/* Header */}
                <div className="p-6 border-b border-[#1a1a1a] flex justify-between items-center bg-[#050505]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-500/10 rounded-xl border border-orange-500/20 text-orange-500">
                            <Search size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-theme-text-primary">Analyze Opportunity</h2>
                            <p className="text-sm text-theme-text-muted">Discover if this job fits your career profile.</p>
                        </div>
                    </div>
                    {!isAnalyzing && (
                        <button 
                            onClick={onClose}
                            className="p-2 hover:bg-[#1a1a1a] rounded-xl text-theme-text-muted transition-colors"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                {isAnalyzing ? (
                    <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
                        <div className="relative mb-8">
                            <div className="w-20 h-20 border-4 border-[#1a1a1a] rounded-full border-t-orange-500 animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Search size={24} className="text-orange-500 animate-pulse" />
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-theme-text-primary mb-6">ANALYZING OPPORTUNITY</h3>
                        
                        <div className="w-full max-w-md space-y-4">
                            {steps.map((step, idx) => (
                                <div key={idx} className={`flex items-center gap-3 ${idx > analysisStep ? 'opacity-30' : 'opacity-100'} transition-opacity duration-300`}>
                                    {idx < analysisStep ? (
                                        <CheckCircle2 size={18} className="text-green-500" />
                                    ) : idx === analysisStep ? (
                                        <Loader size={18} className="text-orange-500 animate-spin" />
                                    ) : (
                                        <div className="w-[18px] h-[18px] rounded-full border border-theme-border-subtle"></div>
                                    )}
                                    <span className={`text-sm ${idx === analysisStep ? 'text-theme-text-primary font-medium' : 'text-theme-text-muted'}`}>
                                        {step}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="p-6">
                        {/* Tabs */}
                        <div className="flex gap-2 mb-6 bg-[#121212] p-1.5 rounded-xl border border-[#2a2a2a]">
                            <button 
                                onClick={() => setActiveTab('paste')}
                                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                                    activeTab === 'paste' 
                                    ? 'bg-[#2a2a2a] text-theme-text-primary shadow-sm' 
                                    : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-[#1a1a1a]'
                                }`}
                            >
                                <FileText size={16} />
                                Paste Description
                            </button>
                            <button 
                                onClick={() => setActiveTab('url')}
                                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                                    activeTab === 'url' 
                                    ? 'bg-[#2a2a2a] text-theme-text-primary shadow-sm' 
                                    : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-[#1a1a1a]'
                                }`}
                            >
                                <LinkIcon size={16} />
                                Job URL
                            </button>
                        </div>

                        {/* Content */}
                        <div className="min-h-[250px]">
                            {activeTab === 'paste' ? (
                                <div className="space-y-4">
                                    <p className="text-sm text-theme-text-muted">Paste the full job description below for the most accurate analysis.</p>
                                    <textarea 
                                        value={jobText}
                                        onChange={(e) => setJobText(e.target.value)}
                                        placeholder="E.g. We are looking for a Backend Engineer with 2+ years of experience in Node.js..."
                                        className="w-full h-48 bg-[#121212] border border-[#2a2a2a] rounded-xl p-4 text-theme-text-secondary placeholder:text-zinc-600 focus:outline-none focus:border-orange-500/50 resize-none transition-colors"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <p className="text-sm text-theme-text-muted">If URL parsing is unavailable, please paste the description instead.</p>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <LinkIcon size={18} className="text-theme-text-disabled" />
                                        </div>
                                        <input 
                                            type="url"
                                            value={jobUrl}
                                            onChange={(e) => setJobUrl(e.target.value)}
                                            placeholder="https://company.com/careers/job-123"
                                            className="w-full bg-[#121212] border border-[#2a2a2a] rounded-xl py-4 pl-11 pr-4 text-theme-text-secondary placeholder:text-zinc-600 focus:outline-none focus:border-orange-500/50 transition-colors"
                                        />
                                    </div>
                                    
                                    <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl mt-4">
                                        <p className="text-sm text-orange-400 flex items-start gap-2">
                                            <span className="shrink-0 mt-0.5">ℹ️</span>
                                            <span>For best results, we recommend pasting the job description directly. Some career sites block automated reading.</span>
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="mt-8 pt-6 border-t border-[#1a1a1a] flex justify-end gap-3">
                            <button 
                                onClick={onClose}
                                className="px-6 py-2.5 rounded-xl font-medium text-theme-text-secondary hover:text-theme-text-primary hover:bg-[#1a1a1a] transition-all"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleAnalyze}
                                disabled={activeTab === 'paste' ? jobText.length < 50 : jobUrl.length < 10}
                                className="px-6 py-2.5 rounded-xl font-bold bg-white text-black hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                <Search size={18} />
                                Analyze Job
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default JobInputModal;
