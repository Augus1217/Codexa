import React from 'react';
import { Mic } from 'lucide-react';

const VoiceInputButton = ({ isListening, isSupported, startListening, stopListening }) => {
    if (!isSupported) {
        return null; // Gracefully degrade if not supported
    }

    return (
        <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl transition-all duration-300 p-2 ${
                isListening
                    ? "bg-red-500/20 text-red-400 shadow-[0_0_15px_rgba(248,113,113,0.3)] animate-pulse hover:bg-red-500/30"
                    : "bg-white/[0.05] text-theme-text-muted hover:bg-white/[0.1] hover:text-zinc-200"
            }`}
            title={isListening ? "Stop voice input" : "Start voice input"}
            aria-label={isListening ? "Stop voice input" : "Start voice input"}
        >
            <Mic className="w-full h-full" />
        </button>
    );
};

export default VoiceInputButton;
