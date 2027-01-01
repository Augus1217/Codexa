import React from 'react';
import { Volume2, Play, Pause, Loader2, StopCircle } from 'lucide-react';
import { useShastraPreferences } from '../../hooks/useShastraPreferences';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';

const TTSButton = ({ messageId, text }) => {
    const { activeMessageId, status, play, pause, resume, stop } = useTextToSpeech();
    const { preferences } = useShastraPreferences();

    const isActive = activeMessageId === messageId;

    const handleClick = () => {
        if (!isActive) {
            play(messageId, text, { language: preferences.language, speed: preferences.voiceSpeed });
        } else {
            if (status === 'playing') {
                pause();
            } else if (status === 'paused') {
                resume();
            } else if (status === 'completed' || status === 'error' || status === 'idle') {
                play(messageId, text, { language: preferences.language, speed: preferences.voiceSpeed });
            }
        }
    };

    // Determine the icon and tooltip based on state
    let Icon = Volume2;
    let tooltip = "Listen";
    let buttonClass = "text-theme-text-muted hover:text-zinc-200 hover:bg-white/10";
    let iconClass = "w-3.5 h-3.5";

    if (isActive) {
        if (status === 'loading') {
            Icon = Loader2;
            tooltip = "Preparing audio...";
            iconClass = "w-3.5 h-3.5 animate-spin text-zinc-300";
        } else if (status === 'playing') {
            Icon = Pause;
            tooltip = "Pause";
            buttonClass = "text-zinc-300 bg-white/15 border border-white/30 shadow-[0_0_12px_rgba(255, 255, 255,0.3)] hover:bg-white/25";
            iconClass = "w-3.5 h-3.5 text-zinc-300 fill-zinc-400 animate-pulse";
        } else if (status === 'paused') {
            Icon = Play;
            tooltip = "Resume";
            buttonClass = "text-[#3291FF] bg-[#0070F3]/15 border border-[#0070F3]/30 hover:bg-[#0070F3]/25";
            iconClass = "w-3.5 h-3.5 text-[#3291FF] fill-[#0070F3]";
        } else if (status === 'error') {
            tooltip = "Unable to play audio. Try again.";
            buttonClass = "text-rose-400 hover:bg-white/10";
        }
    }

    return (
        <button
            onClick={handleClick}
            disabled={isActive && status === 'loading'}
            className={`flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl transition-all duration-200 ${buttonClass}`}
            title={tooltip}
            aria-label={tooltip}
        >
            <Icon className={iconClass} />
            <span className="hidden sm:inline text-xs font-medium">
                {isActive && status === 'playing' ? 'Pause' : 
                 isActive && status === 'paused' ? 'Resume' : 'Listen'}
            </span>
        </button>
    );
};

export default TTSButton;
