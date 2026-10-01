import React from 'react';
import { motion } from 'framer-motion';
import { X, Pause, Play, Check } from 'lucide-react';
import { useAudioVisualizer } from '../../hooks/useAudioVisualizer';

const AudioRecordingBar = ({ isListening, isPaused, onCancel, onSend, onTogglePause, interimText }) => {
    // We only want the visualizer to run if we are actually listening
    const frequencies = useAudioVisualizer(isListening, isPaused);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full flex flex-col items-center gap-2"
        >
            {/* Live Text Preview Floating Above */}
            <div className="h-6 w-full flex items-center justify-center px-4">
                <p className="text-theme-text-secondary text-sm font-medium italic line-clamp-1 text-center">
                    {interimText || (isPaused ? "Paused" : "Listening...")}
                </p>
            </div>

            {/* Main Bar */}
            <div className="flex items-center justify-between w-full h-[52px] bg-[#18181c] border border-white/15 rounded-full px-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
                {/* Cancel Button */}
                <button
                    onClick={onCancel}
                    className="w-10 h-10 flex items-center justify-center rounded-full text-theme-text-muted hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Cancel recording"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Dynamic Sound Wave */}
                <div className="flex-1 flex items-center justify-center gap-[3px] h-full overflow-hidden px-4">
                    {frequencies.map((val, i) => {
                        // val is 0 to 1
                        // Base height is 4px (flat line). Max height is 28px.
                        const height = isPaused ? 4 : Math.max(4, val * 28);
                        return (
                            <motion.div
                                key={i}
                                animate={{ height }}
                                transition={{ type: "spring", bounce: 0, duration: 0.1 }}
                                className="w-[3px] rounded-full bg-gradient-to-t from-purple-500 to-pink-400"
                            />
                        );
                    })}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-1">
                    {/* Pause / Resume */}
                    <button
                        onClick={onTogglePause}
                        className="w-10 h-10 flex items-center justify-center rounded-full text-theme-text-muted hover:text-blue-400 hover:bg-blue-500/10 transition-colors cursor-pointer"
                        title={isPaused ? "Resume" : "Pause"}
                    >
                        {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
                    </button>

                    {/* Send */}
                    <button
                        onClick={onSend}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-black hover:bg-zinc-200 transition-colors shadow-md cursor-pointer"
                        title="Send message"
                    >
                        <Check className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default AudioRecordingBar;
