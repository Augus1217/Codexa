import React, { useState } from "react";
import { Sparkles, Copy, Check } from "lucide-react";

export default function PromptBlock({ rawPrompt }) {
    const [copied, setCopied] = useState(false);
    const cleanPrompt = (rawPrompt || "").trim();

    const handleCopy = () => {
        navigator.clipboard.writeText(cleanPrompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-3.5 rounded-2xl overflow-hidden bg-[#121018] border border-purple-500/30 shadow-[0_8px_30px_rgba(147,51,234,0.15)] font-sans text-xs sm:text-[13px] transition-all hover:border-purple-500/50">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#1a1526] border-b border-purple-500/20 select-none">
                <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-purple-500/20 text-purple-300">
                        <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-purple-200 text-xs tracking-wider uppercase">
                        AI Prompt / Workflow Specification
                    </span>
                </div>

                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-all text-xs font-semibold shadow-md cursor-pointer"
                    title="Copy prompt for Cursor / Antigravity"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5 text-white" />
                            <span>Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Prompt</span>
                        </>
                    )}
                </button>
            </div>

            {/* Prompt Body */}
            <div className="p-4 overflow-x-auto text-purple-100/90 leading-relaxed font-mono whitespace-pre-wrap selection:bg-purple-500/40">
                {cleanPrompt}
            </div>
        </div>
    );
}
