import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Mic, Send, StopCircle, UserCircle, Activity, 
    Layers, Zap, AlertTriangle
} from 'lucide-react';
import { mockSimulationFlow } from './interviewLabMockData';

const InterviewLabLive = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [inputText, setInputText] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const messagesEndRef = useRef(null);

    const script = mockSimulationFlow.script;

    // Auto-scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [step]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        // Simulate processing the candidate's answer and moving to the next script item
        if (step === 0) {
            setInputText('');
            setStep(1); // Show candidate's answer
            
            // Simulate interviewer "thinking" and analyzing the answer to adapt
            setIsThinking(true);
            setTimeout(() => {
                setIsThinking(false);
                setStep(2); // Show the adaptive follow-up
            }, 2500);
        } else if (step === 2) {
            // End simulation demo
            navigate('/app/career/interview-debrief');
        }
    };

    return (
        <div className="h-screen bg-[#050505] text-neutral-100 font-sans flex flex-col overflow-hidden">
            
            {/* Minimal Header */}
            <header className="h-16 border-b border-[#1a1a1a] flex items-center justify-between px-6 shrink-0 bg-[#0a0a0a]">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                        <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Live Simulation</span>
                    </div>
                    <div className="w-px h-4 bg-[#2a2a2a]"></div>
                    <span className="text-xs text-theme-text-muted font-medium">System Design • Trade-offs</span>
                </div>
                
                <button 
                    onClick={() => navigate('/app/career/interview-debrief')}
                    className="flex items-center gap-2 text-xs font-bold text-theme-text-muted hover:text-theme-text-primary transition-colors bg-[#121212] border border-[#2a2a2a] px-3 py-1.5 rounded-lg"
                >
                    <StopCircle size={14} /> End Simulation
                </button>
            </header>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
                
                {/* Background ambient glow */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>

                {/* Main Interview Area */}
                <div className="flex-1 flex flex-col relative z-10">
                    
                    {/* Chat / Interviewer Script */}
                    <div className="flex-1 overflow-y-auto p-6 sm:p-12 space-y-8 pb-32">
                        <AnimatePresence>
                            {/* Initial Question */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                className="max-w-3xl mx-auto"
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full text-blue-400">
                                        <UserCircle size={20} />
                                    </div>
                                    <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest">Interviewer (Supportive)</span>
                                </div>
                                <p className="text-xl sm:text-2xl font-medium text-theme-text-primary leading-relaxed">
                                    "{script[0].text}"
                                </p>
                            </motion.div>

                            {/* Candidate Answer */}
                            {step >= 1 && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                    className="max-w-3xl mx-auto pt-8 border-t border-[#1a1a1a]/50 mt-8"
                                >
                                    <div className="flex justify-end mb-4">
                                        <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest">You</span>
                                    </div>
                                    <div className="bg-[#121212] border border-[#2a2a2a] rounded-2xl p-6 text-theme-text-secondary ml-auto w-11/12 md:w-5/6">
                                        <p className="text-sm md:text-base leading-relaxed">{script[1].text}</p>
                                    </div>
                                    
                                    {/* Evaluation Overlay (Normally hidden during realism, shown here for the Adaptive Engine Demo) */}
                                    <div className="mt-4 ml-auto w-11/12 md:w-5/6 flex items-start gap-3 bg-orange-500/5 border border-orange-500/20 p-4 rounded-xl">
                                        <Activity size={16} className="text-orange-500 shrink-0 mt-0.5" />
                                        <div>
                                            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block mb-1">Engine Analysis • {script[1].evaluation} Response</span>
                                            <p className="text-xs text-orange-200/70">{script[1].insight}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Thinking State */}
                            {isThinking && (
                                <motion.div 
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="max-w-3xl mx-auto pt-8 mt-8 flex items-center gap-3"
                                >
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    <span className="text-xs text-theme-text-disabled ml-2">Adapting follow-up...</span>
                                </motion.div>
                            )}

                            {/* Adaptive Follow-up */}
                            {step >= 2 && !isThinking && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                    className="max-w-3xl mx-auto pt-8 border-t border-[#1a1a1a]/50 mt-8"
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full text-blue-400">
                                            <UserCircle size={20} />
                                        </div>
                                        <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest">Interviewer</span>
                                    </div>
                                    <div className="mb-4 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest">
                                        <Zap size={10} /> Follow-up (Edge Case)
                                    </div>
                                    <p className="text-xl sm:text-2xl font-medium text-theme-text-primary leading-relaxed">
                                        "{script[2].text}"
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent">
                        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative">
                            <textarea 
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Respond to the interviewer..."
                                className="w-full bg-[#121212] border border-[#2a2a2a] text-theme-text-primary placeholder-zinc-500 rounded-2xl p-4 pr-32 min-h-[100px] resize-none focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all text-sm"
                                disabled={isThinking}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSubmit(e);
                                    }
                                }}
                            ></textarea>
                            
                            <div className="absolute bottom-4 right-4 flex gap-2">
                                <button type="button" className="p-3 rounded-xl bg-[#1a1a1a] hover:bg-[#212121] text-theme-text-muted hover:text-theme-text-primary transition-colors border border-[#2a2a2a]">
                                    <Mic size={18} />
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={!inputText.trim() || isThinking}
                                    className="p-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-[#1a1a1a] disabled:text-zinc-600 text-theme-text-primary transition-colors flex items-center justify-center"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Status Sidebar (Desktop) */}
                <div className="hidden lg:flex w-72 bg-[#0a0a0a] border-l border-[#1a1a1a] flex-col p-6 overflow-y-auto shrink-0 z-20">
                    <h3 className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest mb-6">Simulation Status</h3>
                    
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-theme-text-primary flex items-center gap-2"><Layers size={14} className="text-theme-text-muted"/> Technical</span>
                                <span className="text-xs text-blue-400">Deepening</span>
                            </div>
                            <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-[60%] transition-all duration-1000"></div>
                            </div>
                        </div>
                        
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-theme-text-primary flex items-center gap-2"><Briefcase size={14} className="text-theme-text-muted"/> Project</span>
                                <span className="text-xs text-theme-text-disabled">Pending</span>
                            </div>
                            <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-[10%]"></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-theme-text-primary flex items-center gap-2"><Users size={14} className="text-theme-text-muted"/> Behavioral</span>
                                <span className="text-xs text-theme-text-disabled">Pending</span>
                            </div>
                            <div className="h-1.5 w-full bg-[#1a1a1a] rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-[0%]"></div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl">
                        <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest flex items-center gap-1 mb-2">
                            <AlertTriangle size={12} /> Live Insights Hidden
                        </span>
                        <p className="text-xs text-orange-200/60 leading-relaxed">
                            During realistic simulation mode, scores and live insights are hidden until the debrief to preserve interview pressure.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default InterviewLabLive;
