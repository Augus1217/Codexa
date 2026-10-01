import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Send, Square, Plus, Code, AlignLeft } from "lucide-react";
import { useSpeechToText } from "../../../hooks/useSpeechToText";
import VoiceInputButton from "../VoiceInputButton";
import AudioRecordingBar from "../AudioRecordingBar";
import PromptBlockList from "./PromptBlockList";
import CodeEntryPopover from "./CodeEntryPopover";

const SystemAIComposer = ({ onSend, onStop, isStreaming, inChat = false }) => {
    const [value, setValue] = useState("");
    const [promptBlocks, setPromptBlocks] = useState([]);
    
    // UI states
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isCodeEntryOpen, setIsCodeEntryOpen] = useState(false);
    
    // New states for Audio Recording UI
    const [isRecordingUI, setIsRecordingUI] = useState(false);
    const [recordingBuffer, setRecordingBuffer] = useState("");
    const [isSTTPaused, setIsSTTPaused] = useState(false);
    
    const inputRef = useRef(null);
    const menuRef = useRef(null);

    const {
        isListening,
        isSupported,
        interimTranscript,
        startListening,
        stopListening,
        error: speechError
    } = useSpeechToText({
        language: "en-IN",
        onFinal: (text) => {
            if (isRecordingUI) {
                setRecordingBuffer(prev => {
                    const separator = prev && !prev.endsWith(' ') ? ' ' : '';
                    return prev + separator + text;
                });
            } else {
                setValue(prev => {
                    const separator = prev && !prev.endsWith(' ') ? ' ' : '';
                    return prev + separator + text;
                });
                autoResizeTextarea();
            }
        }
    });

    const handleSend = () => {
        if ((!value.trim() && promptBlocks.length === 0) || isStreaming) return;
        onSend(value, promptBlocks);
        setValue("");
        setPromptBlocks([]);
        
        if (inputRef.current) {
            inputRef.current.style.height = 'auto'; // Reset height
        }
        
        if (isListening) stopListening();
    };

    // Auto-close recording UI and preserve text if a fatal STT error occurs
    useEffect(() => {
        if (speechError && isRecordingUI) {
            setTimeout(() => {
                setIsRecordingUI(false);
                setIsSTTPaused(false);
                if (recordingBuffer) {
                    setValue(prev => {
                        const separator = prev && !prev.endsWith(' ') ? ' ' : '';
                        return prev + separator + recordingBuffer;
                    });
                    setRecordingBuffer("");
                    autoResizeTextarea();
                }
            }, 0);
        }
    }, [speechError, isRecordingUI, recordingBuffer]);
    
    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleAudioSend = () => {
        const finalBuffer = recordingBuffer + (interimTranscript ? (recordingBuffer && !recordingBuffer.endsWith(' ') ? ' ' : '') + interimTranscript : '');
        const fullMessage = value + (value && finalBuffer && !value.endsWith(' ') && !finalBuffer.startsWith(' ') ? ' ' : '') + finalBuffer;

        stopListening();
        setIsRecordingUI(false);
        setRecordingBuffer("");
        setIsSTTPaused(false);

        if ((!fullMessage.trim() && promptBlocks.length === 0) || isStreaming) return;

        onSend(fullMessage, promptBlocks);
        setValue("");
        setPromptBlocks([]);
        if (inputRef.current) inputRef.current.style.height = 'auto';
    };

    const handleAudioCancel = () => {
        stopListening();
        setIsRecordingUI(false);
        setRecordingBuffer("");
        setIsSTTPaused(false);
    };

    const handleTogglePause = () => {
        if (isSTTPaused) {
            setIsSTTPaused(false);
            startListening();
        } else {
            setIsSTTPaused(true);
            stopListening();
        }
    };

    const handleStartAudio = () => {
        setRecordingBuffer("");
        setIsSTTPaused(false);
        setIsRecordingUI(true);
        startListening();
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };
    
    const autoResizeTextarea = () => {
        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
            inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 240)}px`;
        }
    };
    
    // Auto-conversion for massive pastes
    const handlePaste = (e) => {
        const pastedText = e.clipboardData.getData('text');
        
        // Threshold: 3000 characters or 50 lines
        const lines = pastedText.split('\n').length;
        if (pastedText.length > 3000 || lines > 50) {
            e.preventDefault();
            
            // Generate a random ID for the block
            const blockId = Date.now().toString(36) + Math.random().toString(36).substr(2);
            
            // Simple heuristic for code vs text: presence of common code symbols/keywords in high density
            const isLikelyCode = /function|const|let|var|import|export|class|=>|{|}/.test(pastedText) && pastedText.includes(';');
            
            setPromptBlocks(prev => [...prev, {
                id: blockId,
                type: isLikelyCode ? "code" : "text",
                content: pastedText,
                title: isLikelyCode ? "snippet-" + blockId.substring(0,4) + ".js" : "document-" + blockId.substring(0,4) + ".txt",
                language: isLikelyCode ? "javascript" : "plaintext" // default guess
            }]);
            
            // Ensure focus is back on textarea
            inputRef.current?.focus();
        }
    };
    
    const handleAddBlock = (block) => {
        setPromptBlocks(prev => [...prev, block]);
        setIsCodeEntryOpen(false);
        setTimeout(() => {
            inputRef.current?.focus();
            autoResizeTextarea();
        }, 50);
    };
    
    const handleRemoveBlock = (id) => {
        setPromptBlocks(prev => prev.filter(b => b.id !== id));
        inputRef.current?.focus();
    };

    const hasText = value.trim().length > 0 || (!isRecordingUI && interimTranscript.length > 0) || promptBlocks.length > 0;
    const displayValue = value + (!isRecordingUI && interimTranscript ? (value && !value.endsWith(' ') ? ' ' : '') + interimTranscript : '');
    const audioLiveText = recordingBuffer + (interimTranscript ? (recordingBuffer && !recordingBuffer.endsWith(' ') ? ' ' : '') + interimTranscript : '');

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: inChat ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full flex flex-col items-center z-10"
        >
            <AnimatePresence>
                {inChat && isStreaming && (
                    <motion.button
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.9 }}
                        onClick={onStop}
                        className="mb-4 px-4 py-2 rounded-full bg-[#18181f] border border-purple-500/40 text-xs sm:text-sm font-semibold text-zinc-200 hover:bg-white/10 flex items-center gap-2 shadow-[0_4px_20px_rgba(0,0,0,0.6)] transition-all hover:scale-105 cursor-pointer"
                        title="Stop generating response"
                    >
                        <Square className="w-3.5 h-3.5 fill-current text-purple-400" />
                        <span>Stop Generating</span>
                    </motion.button>
                )}
            </AnimatePresence>
            
            {/* Popovers */}
            <AnimatePresence>
                {isCodeEntryOpen && (
                    <CodeEntryPopover 
                        onClose={() => {
                            setIsCodeEntryOpen(false);
                            inputRef.current?.focus();
                        }}
                        onAdd={handleAddBlock}
                    />
                )}
            </AnimatePresence>
            
            {isRecordingUI ? (
                <AudioRecordingBar
                    isListening={isListening && !isSTTPaused}
                    isPaused={isSTTPaused}
                    onCancel={handleAudioCancel}
                    onSend={handleAudioSend}
                    onTogglePause={handleTogglePause}
                    interimText={audioLiveText}
                />
            ) : (
                <div
                    className={`relative w-full flex flex-col rounded-[24px] border border-white/15 bg-[#18181c]/90 backdrop-blur-2xl transition-all shadow-[0_8px_32px_rgba(0,0,0,0.5)] focus-within:border-purple-500/50 focus-within:shadow-[0_0_40px_rgba(168,85,247,0.15)] overflow-visible ${inChat ? "p-3 sm:p-4" : "p-4 sm:p-5"}`}
                >
                    {/* 1. Prompt Attachments (Top) */}
                    {promptBlocks.length > 0 && (
                        <div className="w-full">
                            <PromptBlockList blocks={promptBlocks} onRemove={handleRemoveBlock} />
                        </div>
                    )}
                    
                    {/* 2. Main Textarea (Middle) */}
                    <div className="w-full flex">
                        <textarea
                            ref={inputRef}
                            value={displayValue}
                            onChange={(e) => {
                                if (isListening) stopListening();
                                setValue(e.target.value);
                                autoResizeTextarea();
                            }}
                            onKeyDown={handleKeyDown}
                            onPaste={handlePaste}
                            disabled={isStreaming}
                            placeholder={inChat ? "Message Shastra AI..." : "Ask Shastra anything..."}
                            className="w-full bg-transparent text-sm sm:text-base text-zinc-100 placeholder:text-theme-text-disabled focus:outline-none resize-none scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent leading-relaxed"
                            rows={1}
                            style={{ minHeight: "28px", maxHeight: "240px" }}
                        />
                    </div>

                    {/* 3. Toolbar (Bottom) */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.04]">
                        {/* Left: Plus Menu */}
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className={`flex items-center justify-center h-8 w-8 rounded-full transition-all duration-200 bg-white/[0.03] hover:bg-white/10 text-theme-text-muted hover:text-theme-text-primary border border-white/[0.05] shadow-sm ${isMenuOpen ? "bg-white/10 text-theme-text-primary border-white/20" : ""}`}
                                title="Attach context"
                            >
                                <Plus className={`w-4 h-4 transition-transform duration-200 ${isMenuOpen ? "rotate-45" : ""}`} />
                            </button>
                            
                            <AnimatePresence>
                                {isMenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute bottom-full left-0 mb-3 w-40 py-1.5 rounded-xl border border-white/[0.08] bg-[#1a1a1f] shadow-2xl backdrop-blur-xl z-50 overflow-hidden"
                                    >
                                        <button
                                            onClick={() => {
                                                setIsMenuOpen(false);
                                                setIsCodeEntryOpen(true);
                                            }}
                                            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-theme-text-secondary hover:bg-white/[0.06] hover:text-theme-text-primary transition-colors"
                                        >
                                            <div className="w-6 h-6 rounded-md bg-white/[0.05] flex items-center justify-center">
                                                <Code className="w-3.5 h-3.5 text-purple-400" />
                                            </div>
                                            <span className="font-medium">Code</span>
                                        </button>
                                        <button
                                            onClick={() => {
                                                setIsMenuOpen(false);
                                                setIsCodeEntryOpen(true);
                                            }}
                                            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-theme-text-secondary hover:bg-white/[0.06] hover:text-theme-text-primary transition-colors"
                                        >
                                            <div className="w-6 h-6 rounded-md bg-white/[0.05] flex items-center justify-center">
                                                <AlignLeft className="w-3.5 h-3.5 text-blue-400" />
                                            </div>
                                            <span className="font-medium">Text</span>
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        
                        {/* Right: Audio & Send */}
                        <div className="flex items-center gap-2">
                            <VoiceInputButton
                                isListening={false}
                                isSupported={isSupported}
                                startListening={handleStartAudio}
                                stopListening={stopListening}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!hasText || isStreaming}
                                className={`flex h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                                    hasText && !isStreaming
                                    ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.25)] hover:scale-105 cursor-pointer hover:bg-purple-50"
                                    : "bg-white/[0.04] text-zinc-600 cursor-not-allowed border border-white/[0.02]"
                                    }`}
                                aria-label="Send message"
                            >
                                <ArrowUp className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2.5} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {speechError && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="w-full mt-2 text-center text-[12px] text-red-400 font-medium px-4"
                    >
                        {speechError}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="mt-2 text-center text-[11px] text-theme-text-disabled font-medium px-4">
                Shastra AI can make mistakes. Check important info before use.
            </div>
        </motion.div>
    );
};

export default SystemAIComposer;
