import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, X, Globe, Volume2, FastForward, PlayCircle } from 'lucide-react';
import { useShastraPreferences } from '../../hooks/useShastraPreferences';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';

const ShastraSettings = ({ isOpen, onClose }) => {
    const { preferences, updatePreference } = useShastraPreferences();
    const { play, status, activeMessageId } = useTextToSpeech();

    // We treat the preview button as a special messageId
    const previewMessageId = "preview-tts-message";
    const previewing = activeMessageId === previewMessageId && (status === 'playing' || status === 'loading');

    if (!isOpen) return null;

    const languages = [
        {
            id: 'hinglish',
            label: 'Hinglish',
            desc: 'Natural mix of Hindi & English',
            sample: "Bilkul! Let’s break this down step-by-step — simple rakhenge, but the insights will be sharp."
        },
        {
            id: 'english',
            label: 'English',
            desc: 'Clear, polished & professional',
            sample: "Absolutely. Let’s simplify the complexity, focus on what matters, and turn the idea into something actionable."
        },
        {
            id: 'hindi',
            label: 'Hindi',
            desc: 'Clear & professional Hindi',
            sample: "बिल्कुल। आइए इसे सरल तरीके से समझते हैं—मुख्य विचार पर ध्यान देंगे और उसे एक उपयोगी समाधान में बदलेंगे।"
        }
    ];

    const speeds = [0.8, 0.9, 1.0, 1.1, 1.2];

    const handlePreview = () => {
        const langObj = languages.find(l => l.id === preferences.language);
        play(previewMessageId, langObj ? langObj.sample : "Testing preview.", {
            language: preferences.language,
            speed: preferences.voiceSpeed
        });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-theme-bg-primary/60 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    {/* Settings Panel */}
                    <motion.div
                        initial={{ x: '100%', opacity: 0.5 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: '100%', opacity: 0.5 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[#0d0d0f]/95 border-l border-theme-border-primary/10 shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-theme-border-primary/10">
                            <div className="flex items-center gap-2">
                                <Settings className="w-5 h-5 text-purple-400" />
                                <h2 className="text-lg font-semibold text-zinc-100 font-poppins tracking-wide">Settings</h2>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl hover:bg-white/10 text-theme-text-muted hover:text-zinc-200 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto scrollbar-none p-5 space-y-8 scrollbar-none">

                            {/* Language Section */}
                            <section className="space-y-4">
                                <div className="flex items-center gap-2 text-sm font-medium text-theme-text-muted">
                                    <Globe className="w-4 h-4" />
                                    <span>Language & Voice</span>
                                </div>

                                <div className="grid gap-2">
                                    {languages.map((lang) => (
                                        <button
                                            key={lang.id}
                                            onClick={() => updatePreference('language', lang.id)}
                                            className={`relative flex flex-col items-start p-3 rounded-xl border transition-all duration-200 ${preferences.language === lang.id
                                                    ? 'bg-purple-500/10 border-purple-500/50'
                                                    : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.06]'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between w-full">
                                                <span className={`font-semibold ${preferences.language === lang.id ? 'text-purple-300' : 'text-zinc-200'}`}>
                                                    {lang.label}
                                                </span>
                                                {preferences.language === lang.id && (
                                                    <div className="w-2 h-2 rounded-full bg-purple-400" />
                                                )}
                                            </div>
                                            <span className="text-[11px] text-theme-text-disabled mt-1">{lang.desc}</span>
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={handlePreview}
                                    disabled={previewing}
                                    className="flex items-center justify-center w-full gap-2 py-2.5 mt-2 rounded-xl bg-theme-border-primary/5 hover:bg-white/10 border border-theme-border-primary/10 text-theme-text-secondary text-sm font-medium transition-colors"
                                >
                                    {previewing ? (
                                        <div className="flex gap-1 items-center">
                                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" />
                                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0.1s' }} />
                                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
                                        </div>
                                    ) : (
                                        <>
                                            <PlayCircle className="w-4 h-4 text-purple-400" />
                                            Preview {preferences.language} Voice
                                        </>
                                    )}
                                </button>
                            </section>

                            {/* Playback Settings */}
                            <section className="space-y-4">
                                <div className="flex items-center gap-2 text-sm font-medium text-theme-text-muted">
                                    <FastForward className="w-4 h-4" />
                                    <span>Voice Speed</span>
                                </div>

                                <div className="bg-white/[0.02] border border-white/5 p-1 rounded-xl flex items-center justify-between">
                                    {speeds.map((speed) => (
                                        <button
                                            key={speed}
                                            onClick={() => updatePreference('voiceSpeed', speed)}
                                            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${preferences.voiceSpeed === speed
                                                    ? 'bg-[#2a2a30] text-zinc-100 shadow-sm'
                                                    : 'text-theme-text-disabled hover:text-theme-text-secondary'
                                                }`}
                                        >
                                            {speed}x
                                        </button>
                                    ))}
                                </div>
                            </section>

                            <section className="space-y-4">
                                <div className="flex items-center gap-2 text-sm font-medium text-theme-text-muted">
                                    <Volume2 className="w-4 h-4" />
                                    <span>Playback</span>
                                </div>

                                <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer hover:bg-white/[0.04] transition-colors">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-zinc-200">Auto-play Shastra responses</span>
                                        <span className="text-xs text-theme-text-disabled">Play audio automatically for new messages</span>
                                    </div>
                                    <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out ${preferences.autoPlay ? 'bg-purple-500' : 'bg-zinc-700'}`}>
                                        <input
                                            type="checkbox"
                                            className="sr-only"
                                            checked={preferences.autoPlay}
                                            onChange={(e) => updatePreference('autoPlay', e.target.checked)}
                                        />
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${preferences.autoPlay ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </div>
                                </label>
                            </section>

                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ShastraSettings;
