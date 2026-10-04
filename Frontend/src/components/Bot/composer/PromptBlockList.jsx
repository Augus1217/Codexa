import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Code2, AlignLeft } from "lucide-react";
import BlockInspectorModal from "./BlockInspectorModal";

const PromptBlockList = ({ blocks, onRemove }) => {
    const [inspectedBlock, setInspectedBlock] = useState(null);

    return (
        <div className="w-full flex flex-wrap gap-3 mb-2 items-end max-h-[30vh] overflow-y-auto scrollbar-none scrollbar-thin scrollbar-thumb-white/10 pb-1">
            <BlockInspectorModal 
                isOpen={!!inspectedBlock} 
                onClose={() => setInspectedBlock(null)} 
                block={inspectedBlock} 
            />
            
            <AnimatePresence>
                {blocks.map((block) => (
                    <motion.div
                        key={block.id}
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setInspectedBlock(block)}
                        className="group relative flex flex-col min-w-[200px] max-w-[300px] bg-[#141419]/90 border border-theme-border-primary/10 hover:border-white/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.05)] rounded-2xl overflow-hidden shadow-lg backdrop-blur-xl transition-all cursor-pointer"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-3 py-2 bg-white/[0.03] border-b border-white/[0.05]">
                            <div className="flex items-center gap-2 overflow-hidden pr-2">
                                {block.type === "code" ? (
                                    <Code2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                ) : (
                                    <AlignLeft className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                                )}
                                <span className="text-[11px] font-medium text-theme-text-secondary truncate">
                                    {block.title}
                                </span>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onRemove(block.id);
                                }}
                                className="p-1 rounded-md hover:bg-white/10 text-theme-text-disabled hover:text-theme-text-primary transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>

                        {/* Preview */}
                        <div className="px-3 py-2 text-[10px] text-theme-text-muted font-mono whitespace-pre overflow-hidden relative">
                            {/* Constrain height and show a fade-out if long */}
                            <div className="max-h-[60px] overflow-hidden leading-relaxed opacity-80">
                                {block.content}
                            </div>
                            
                            {/* Gradient fade if content is likely taller than 60px */}
                            {block.content.split('\n').length > 4 && (
                                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#141419] to-transparent pointer-events-none" />
                            )}
                        </div>
                        
                        {/* Status Footer */}
                        <div className="px-3 py-1.5 bg-[#101014] text-[9px] text-theme-text-disabled flex justify-between items-center border-t border-white/[0.02]">
                            <span className="capitalize">{block.language || block.type}</span>
                            <span>{block.content.split('\n').length} lines</span>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default PromptBlockList;
