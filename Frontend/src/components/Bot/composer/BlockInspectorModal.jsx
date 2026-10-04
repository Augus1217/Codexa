import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Code2, AlignLeft } from "lucide-react";
import CodeBlock from "../blocks/CodeBlock";

const BlockInspectorModal = ({ isOpen, onClose, block }) => {
    // Close on escape
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        if (isOpen) {
            document.addEventListener("keydown", handleKeyDown);
            // Prevent scrolling on body when modal is open
            document.body.style.overflow = "hidden";
        }
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "unset";
        };
    }, [isOpen, onClose]);

    if (!block) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-12">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm cursor-pointer"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="relative w-full max-w-4xl max-h-[85vh] bg-[#111116] border border-theme-border-primary/10 shadow-2xl rounded-2xl overflow-hidden flex flex-col z-10"
                        onClick={(e) => e.stopPropagation()} // Prevent clicking modal from closing it
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
                            <div className="flex items-center gap-3 text-zinc-200">
                                {block.type === "code" ? (
                                    <Code2 className="w-5 h-5 text-purple-400" />
                                ) : (
                                    <AlignLeft className="w-5 h-5 text-blue-400" />
                                )}
                                <div className="flex flex-col">
                                    <span className="text-sm font-semibold tracking-wide">
                                        {block.title || "Attached Context"}
                                    </span>
                                    <span className="text-[10px] text-theme-text-disabled uppercase tracking-wider">
                                        {block.language || block.type}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1.5 rounded-lg hover:bg-white/10 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Body / Code Display */}
                        <div className="flex-1 overflow-y-auto scrollbar-none scrollbar-thin scrollbar-thumb-white/10 p-0 md:p-4 bg-[#0d0d12]">
                            {block.type === "code" || block.language !== "plaintext" ? (
                                <CodeBlock 
                                    rawCode={block.content} 
                                    language={block.language || "javascript"} 
                                    filename={block.title}
                                />
                            ) : (
                                <div className="p-4 text-theme-text-secondary font-mono text-sm leading-relaxed whitespace-pre-wrap">
                                    {block.content}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default BlockInspectorModal;
