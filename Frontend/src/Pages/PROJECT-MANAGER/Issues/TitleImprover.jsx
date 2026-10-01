import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import BASE_URL from '../../auth/baseURL';

const TitleImprover = ({ title, setTitle, inputClassName }) => {
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [isImproving, setIsImproving] = useState(false);
    const [improvementData, setImprovementData] = useState(null);
    const [error, setError] = useState(null);
    const [showMissingTitleModal, setShowMissingTitleModal] = useState(false);
    const [showLengthModal, setShowLengthModal] = useState(false);

    const activeRequestRef = useRef(null);

    const handleImproveClick = async () => {
        if (!title || title.trim() === '') {
            setShowMissingTitleModal(true);
            return;
        }

        if (title.trim().length > 200) {
            setShowLengthModal(true);
            return;
        }

        setShowModal(true);
        setIsImproving(true);
        setError(null);

        if (activeRequestRef.current) {
            activeRequestRef.current.abort();
        }

        const controller = new AbortController();
        activeRequestRef.current = controller;

        try {
            const res = await axios.post(`${BASE_URL}/issues/improve-title`, {
                title: title.trim()
            }, {
                withCredentials: true,
                signal: controller.signal
            });

            if (res.data?.success) {
                setImprovementData(res.data.data);
            }
        } catch (err) {
            if (!axios.isCancel(err)) {
                setError(err.response?.data?.error || "Failed to generate title improvements.");
            }
        } finally {
            setIsImproving(false);
            activeRequestRef.current = null;
        }
    };

    const applySuggestion = (newTitle) => {
        setTitle(newTitle);
        setShowModal(false);
        setImprovementData(null);
    };

    const handleInputRef = useRef(null);
    const closeMissingModal = () => {
        setShowMissingTitleModal(false);
        handleInputRef.current?.focus();
    };

    const defaultInputClassName = "w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-3 text-theme-text-primary placeholder-zinc-600 focus:outline-none focus:border-white/[0.2] transition-all";

    return (
        <div className="relative w-full">
            <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider">Title *</label>
                <button
                    type="button"
                    onClick={handleImproveClick}
                    className="flex items-center gap-1.5 text-theme-text-muted hover:text-theme-text-primary text-xs font-semibold transition-all bg-theme-bg-tertiary hover:bg-white/[0.1] py-1 px-2.5 rounded-lg border border-theme-border-primary/10"
                >
                    <svg className="w-3 h-3 text-amber-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Improve title
                </button>
            </div>
            
            <div className="relative">
                <input
                    ref={handleInputRef}
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={200}
                    placeholder="Brief summary..."
                    className={inputClassName || defaultInputClassName}
                />
            </div>

            {/* Title Improve Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm" onClick={() => !isImproving && setShowModal(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-[#0f0f0f] border border-white/[0.08] rounded-2xl p-4 md:p-6 shadow-2xl overflow-hidden">
                            
                            <h3 className="text-xl font-bold text-theme-text-primary mb-6">Improve issue title</h3>
                            
                            {isImproving ? (
                                <div className="py-4 md:py-8 flex flex-col items-center justify-center space-y-4">
                                    <svg className="animate-spin h-6 w-6 text-theme-text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <p className="text-sm text-theme-text-muted font-medium">Refining scope and clarity...</p>
                                </div>
                            ) : error ? (
                                <div className="py-4">
                                    <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-xl p-4">
                                        {error}
                                    </div>
                                    <div className="flex justify-end mt-6">
                                        <button type="button" onClick={() => setShowModal(false)} className="bg-theme-text-primary text-theme-bg-primary font-bold py-2.5 px-5 rounded-xl hover:opacity-90 transition-all">Close</button>
                                    </div>
                                </div>
                            ) : improvementData ? (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-xs font-medium text-theme-text-disabled uppercase tracking-wider mb-2">Current</label>
                                        <div className="text-theme-text-secondary text-sm">{title}</div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-theme-text-disabled uppercase tracking-wider mb-2">Suggested</label>
                                        <button 
                                            type="button"
                                            onClick={() => applySuggestion(improvementData.suggestedTitle)}
                                            className="w-full text-left bg-theme-bg-tertiary border border-white/[0.1] hover:border-white/[0.3] p-4 rounded-xl transition-all group"
                                        >
                                            <div className="text-theme-text-primary font-semibold text-base group-hover:text-theme-text-primary">{improvementData.suggestedTitle}</div>
                                        </button>
                                    </div>

                                    {improvementData.issues?.length > 0 && (
                                        <div>
                                            <label className="block text-xs font-medium text-theme-text-disabled uppercase tracking-wider mb-2">Why</label>
                                            <ul className="text-theme-text-muted text-sm space-y-1">
                                                {improvementData.issues.map((iss, idx) => (
                                                    <li key={idx}>• {iss}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {improvementData.alternatives?.length > 0 && (
                                        <div>
                                            <label className="block text-xs font-medium text-theme-text-disabled uppercase tracking-wider mb-2">Alternatives</label>
                                            <div className="space-y-2">
                                                {improvementData.alternatives.map((alt, idx) => (
                                                    <button 
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => applySuggestion(alt)}
                                                        className="w-full text-left bg-theme-bg-secondary border border-theme-border-primary/10 hover:border-white/[0.2] p-3 rounded-lg transition-all"
                                                    >
                                                        <div className="text-theme-text-secondary text-sm font-medium">{alt}</div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex justify-end gap-3 pt-2">
                                        <button type="button" onClick={() => setShowModal(false)} className="bg-theme-bg-primary border border-white/[0.1] text-theme-text-primary py-2.5 px-5 rounded-xl hover:bg-theme-bg-tertiary transition-all text-sm font-semibold">Keep Current</button>
                                        <button type="button" onClick={() => applySuggestion(improvementData.suggestedTitle)} className="bg-theme-text-primary text-theme-bg-primary font-bold py-2.5 px-5 rounded-xl hover:opacity-90 transition-all text-sm">Use Suggestion</button>
                                    </div>
                                </div>
                            ) : null}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Missing Title Modal */}
            <AnimatePresence>
                {showMissingTitleModal && (
                    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm" onClick={closeMissingModal} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-sm bg-[#0f0f0f] border border-white/[0.08] rounded-2xl p-4 md:p-6 shadow-2xl">
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">Title required</h3>
                            <p className="text-theme-text-muted text-sm mb-6">Add a short description of the work first. CodeSarthi can then help make it more specific.</p>
                            <div className="flex justify-end">
                                <button type="button" onClick={closeMissingModal} className="bg-theme-text-primary text-theme-bg-primary font-bold py-2.5 px-5 rounded-xl hover:opacity-90 transition-all">Got it</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Length Modal */}
            <AnimatePresence>
                {showLengthModal && (
                    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm" onClick={() => setShowLengthModal(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-sm bg-[#0f0f0f] border border-white/[0.08] rounded-2xl p-4 md:p-6 shadow-2xl">
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">Title is too long</h3>
                            <p className="text-theme-text-muted text-sm mb-6">Keep the title concise and place additional details in the issue description.</p>
                            <div className="flex justify-end">
                                <button type="button" onClick={() => setShowLengthModal(false)} className="bg-theme-text-primary text-theme-bg-primary font-bold py-2.5 px-5 rounded-xl hover:opacity-90 transition-all">Edit title</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TitleImprover;
