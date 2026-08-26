import React, { useState } from "react";
import { FolderTree, Copy, Check } from "lucide-react";

export default function FileTreeBlock({ rawCode }) {
    const [copied, setCopied] = useState(false);
    const cleanTree = (rawCode || "").trim();

    const handleCopy = () => {
        navigator.clipboard.writeText(cleanTree);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-3.5 rounded-2xl overflow-hidden bg-[#0c0c11] border border-white/[0.12] shadow-[0_8px_25px_rgba(0,0,0,0.5)] font-mono text-xs sm:text-[13px] transition-all hover:border-purple-500/30">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#15151c] border-b border-white/[0.08] select-none">
                <div className="flex items-center gap-2">
                    <FolderTree className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-semibold text-zinc-300 text-xs tracking-wide">
                        Project File Structure
                    </span>
                </div>

                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-zinc-300 hover:text-white transition-all text-xs font-medium cursor-pointer"
                    title="Copy structure"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 font-semibold">Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>

            {/* Tree Body */}
            <pre className="p-4 overflow-x-auto text-purple-200/90 leading-relaxed font-mono selection:bg-purple-500/30">
                <code>{cleanTree}</code>
            </pre>
        </div>
    );
}
