import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import BASE_URL from '../../auth/baseURL';

const DescriptionGenerator = ({ title, currentDescription, onGenerated }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationError, setGenerationError] = useState(null);
    const [draftStatus, setDraftStatus] = useState(null); // 'draft', 'edited'
    const [meta, setMeta] = useState(null);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showMissingTitleModal, setShowMissingTitleModal] = useState(false);
    const [showBroadTitleModal, setShowBroadTitleModal] = useState(false);

    const activeRequestRef = useRef(null);
    const latestTitleRef = useRef(title);

    useEffect(() => {
        latestTitleRef.current = title;
    }, [title]);

    // Detect user edits
    useEffect(() => {
        if (draftStatus === 'draft' && currentDescription !== meta?.originalMarkdown) {
            setDraftStatus('edited');
        }
    }, [currentDescription, draftStatus, meta]);

    const formatToMarkdown = (data) => {
        let md = ``;
        if (data.type) md += `### TYPE\n${data.type}\n\n`;
        if (data.context) md += `### CONTEXT\n${data.context}\n\n`;
        if (data.problem) md += `### PROBLEM\n${data.problem}\n\n`;
        if (data.objective) md += `### OBJECTIVE\n${data.objective}\n\n`;
        if (data.currentBehavior) md += `### CURRENT BEHAVIOR\n${data.currentBehavior}\n\n`;
        if (data.expectedBehavior) md += `### EXPECTED BEHAVIOR\n${data.expectedBehavior}\n\n`;

        if (data.scope?.length) md += `### SCOPE\n${data.scope.map(s => `- ${s}`).join('\n')}\n\n`;
        if (data.outOfScope?.length) md += `### OUT OF SCOPE\n${data.outOfScope.map(s => `- ${s}`).join('\n')}\n\n`;

        if (data.functionalRequirements?.length) {
            md += `### FUNCTIONAL REQUIREMENTS\n`;
            data.functionalRequirements.forEach((r, i) => {
                md += `- [ ] **${r.text}** *(Source: ${r.source})*\n`;
            });
            md += `\n`;
        }

        if (data.edgeCases?.length) {
            md += `### EDGE CASES\n`;
            data.edgeCases.forEach((e, i) => {
                md += `- [ ] ${e.text} ${e.type === 'suggested' ? '*(Suggested)*' : ''}\n`;
            });
            md += `\n`;
        }

        if (data.technicalConstraints?.length) md += `### TECHNICAL CONSTRAINTS\n${data.technicalConstraints.map(c => `- ${c}`).join('\n')}\n\n`;
        if (data.acceptanceConditions?.length) md += `### ACCEPTANCE CONDITIONS\n${data.acceptanceConditions.map(a => `- [ ] ${a}`).join('\n')}\n\n`;
        if (data.testExpectations?.length) md += `### TEST EXPECTATIONS\n${data.testExpectations.map(t => `- [ ] ${t}`).join('\n')}\n\n`;

        if (data.dependencies?.length) {
            md += `### DEPENDENCIES\n`;
            data.dependencies.forEach(d => {
                md += `- ${d.text} ${d.type === 'suggested' ? '*(Suggested)*' : ''}\n`;
            });
            md += `\n`;
        }

        if (data.notes?.length) md += `### NOTES\n${data.notes.map(n => `> ${n}`).join('\n')}\n\n`;
        if (data.implementationDetails?.length) md += `### IMPLEMENTATION DETAILS\n${data.implementationDetails.join('\n\n')}\n\n`;

        return md.trim();
    };

    const handleGenerateClick = (force = false) => {
        if (!title || title.trim() === '') {
            setShowMissingTitleModal(true);
            return;
        }

        const weakTitles = ["fix", "bug", "problem", "update", "test", "asdf", "hello", "issue"];
        if (!force && (weakTitles.includes(title.trim().toLowerCase()) || title.trim().length < 5)) {
            setShowBroadTitleModal(true);
            return;
        }

        if (draftStatus === 'edited' && currentDescription.trim().length > 0) {
            setShowConfirmModal(true);
            return;
        }

        triggerGeneration(force);
    };

    const triggerGeneration = async (force = false) => {
        setShowConfirmModal(false);
        setShowBroadTitleModal(false);
        setIsGenerating(true);
        setGenerationError(null);

        const controller = new AbortController();
        activeRequestRef.current = controller;

        const requestTitle = latestTitleRef.current.trim();

        try {
            const res = await axios.post(`${BASE_URL}/issues/generate-description`, {
                title: requestTitle,
                forceGenerate: force
            }, {
                withCredentials: true,
                signal: controller.signal
            });

            // Stale response protection
            if (latestTitleRef.current.trim() !== requestTitle) {
                console.log("Ignoring stale AI response.");
                return;
            }

            if (res.data?.success) {
                const { description, generationId } = res.data.data;
                const md = formatToMarkdown(description);
                setMeta({
                    generationId,
                    verificationReadiness: description.verificationReadiness,
                    ambiguities: description.ambiguities || [],
                    originalMarkdown: md
                });
                setDraftStatus('draft');
                onGenerated(md);
            }
        } catch (err) {
            if (axios.isCancel(err)) {
                console.log('Generation cancelled');
            } else {
                setGenerationError(err.response?.data?.error || "CodeSarthi couldn't generate the description right now.");
            }
        } finally {
            setIsGenerating(false);
            activeRequestRef.current = null;
        }
    };

    const cancelGeneration = () => {
        if (activeRequestRef.current) {
            activeRequestRef.current.abort();
        }
        setIsGenerating(false);
    };

    return (
        <div className="mt-4">
            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => handleGenerateClick(false)}
                    disabled={isGenerating}
                    className="flex items-center gap-2 bg-theme-bg-tertiary hover:bg-white/[0.1] text-theme-text-secondary font-semibold py-2 px-4 rounded-xl transition-all text-sm border border-theme-border-primary/10 hover:border-white/[0.15]"
                >
                    {draftStatus ? "Regenerate Draft" : "Generate AI Description"}
                    <svg className="w-4 h-4 text-theme-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </button>

                {draftStatus === 'draft' && (
                    <span className="text-xs text-theme-text-disabled font-medium tracking-wide">by Shastra Ai</span>
                )}
                {draftStatus === 'edited' && (
                    <span className="text-xs text-amber-500/80 font-medium tracking-wide">User edited draft</span>
                )}
            </div>

            {/* Inline Loading State */}
            <AnimatePresence>
                {isGenerating && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-3 "
                    >
                        <div className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-xl p-4 flex justify-between items-center">
                            <div className="space-y-2 text-sm text-theme-text-muted">
                                <div className="flex items-center gap-2 text-theme-text-primary">
                                    <svg className="animate-spin h-4 w-4 text-theme-text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span className="font-semibold">Analyzing title</span>
                                </div>
                                <ul className="list-disc pl-5 opacity-70">
                                    <li>Understanding intent</li>
                                    <li>Structuring requirements</li>
                                    <li>Identifying ambiguity</li>
                                </ul>
                            </div>
                            <button
                                type="button"
                                onClick={cancelGeneration}
                                className="text-xs text-theme-text-muted hover:text-theme-text-primary px-3 py-1.5 rounded-lg bg-theme-bg-tertiary"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Inline Error State */}
            {generationError && (
                <div className="mt-3 bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm flex justify-between items-center">
                    <span>{generationError}</span>
                    <button type="button" onClick={() => triggerGeneration(false)} className="text-xs hover:text-red-300">Retry</button>
                </div>
            )}

            {/* Results Metadata */}
            {meta && !isGenerating && (
                <div className="mt-3 flex gap-3 text-sm">
                    <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 rounded-lg px-3 py-2 flex-1">
                        <span className="text-theme-text-disabled block text-xs uppercase tracking-wider mb-0.5">Verification Readiness</span>
                        <span className="text-theme-text-primary font-semibold">{meta.verificationReadiness || 0} / 100</span>
                    </div>
                    {meta.ambiguities?.length > 0 && (
                        <div className="bg-theme-bg-tertiary border border-theme-border-primary/10 rounded-lg px-3 py-2 flex-1">
                            <span className="text-theme-text-disabled block text-xs uppercase tracking-wider mb-0.5">Ambiguities</span>
                            <span className="text-amber-400/90 font-medium">{meta.ambiguities.length} items need clarification</span>
                        </div>
                    )}
                </div>
            )}

            {/* Missing Title Modal */}
            <AnimatePresence>
                {showMissingTitleModal && (
                    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm" onClick={() => setShowMissingTitleModal(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-sm bg-[#0f0f0f] border border-white/[0.08] rounded-2xl p-4 md:p-6 shadow-2xl">
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">Create an issue</h3>
                            <p className="text-theme-text-muted text-sm mb-6">A title is required before CodeSarthi can generate the engineering description.</p>
                            <div className="flex justify-end">
                                <button type="button" onClick={() => setShowMissingTitleModal(false)} className="bg-theme-text-primary text-theme-bg-primary font-bold py-2.5 px-5 rounded-xl hover:opacity-90 transition-all">Got it</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Broad Title Modal */}
            <AnimatePresence>
                {showBroadTitleModal && (
                    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm" onClick={() => setShowBroadTitleModal(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-sm bg-[#0f0f0f] border border-white/[0.08] rounded-2xl p-4 md:p-6 shadow-2xl">
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">Title too broad</h3>
                            <p className="text-theme-text-muted text-sm mb-6">This title is too broad to generate a reliable engineering description. Try something more specific, for example: <em>"Fix expired JWT acceptance in authentication middleware"</em></p>
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowBroadTitleModal(false)} className="bg-theme-bg-primary border border-white/[0.1] text-theme-text-primary py-2.5 px-4 rounded-xl hover:bg-theme-bg-tertiary transition-all text-sm font-semibold">Edit Title</button>
                                <button type="button" onClick={() => triggerGeneration(true)} className="bg-theme-text-primary text-theme-bg-primary font-bold py-2.5 px-4 rounded-xl hover:opacity-90 transition-all text-sm">Generate Anyway</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Edit Overwrite Confirm Modal */}
            <AnimatePresence>
                {showConfirmModal && (
                    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-sm bg-[#0f0f0f] border border-white/[0.08] rounded-2xl p-4 md:p-6 shadow-2xl">
                            <h3 className="text-xl font-bold text-theme-text-primary mb-2">Regenerate description?</h3>
                            <p className="text-theme-text-muted text-sm mb-6">Your current description contains manual edits. Regenerating may replace those changes.</p>
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowConfirmModal(false)} className="bg-theme-bg-primary border border-white/[0.1] text-theme-text-primary py-2.5 px-4 rounded-xl hover:bg-theme-bg-tertiary transition-all text-sm font-semibold">Keep Current</button>
                                <button type="button" onClick={() => triggerGeneration(true)} className="bg-theme-text-primary text-theme-bg-primary font-bold py-2.5 px-4 rounded-xl hover:opacity-90 transition-all text-sm">Regenerate</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
};

export default DescriptionGenerator;
