import React, { useState } from "react";
import { GitCompare, Copy, Check } from "lucide-react";

export default function DiffBlock({ rawCode }) {
    const [copied, setCopied] = useState(false);
    const cleanDiff = (rawCode || "").trim();

    const handleCopy = () => {
        navigator.clipboard.writeText(cleanDiff);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-3.5 rounded-2xl overflow-hidden bg-[#0d0d12]/90 backdrop-blur-md shadow-[0_8px_25px_rgba(0,0,0,0.5)] font-mono text-xs sm:text-[13px] transition-all">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#16161f]/80 select-none">
                <div className="flex items-center gap-2">
                    <GitCompare className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-semibold text-theme-text-secondary text-xs uppercase tracking-wider">
                        Git Diff / Code Changes
                    </span>
                </div>

                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-theme-text-secondary hover:text-theme-text-primary transition-all text-xs font-medium cursor-pointer"
                    title="Copy diff"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 font-semibold">Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5 text-theme-text-muted" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>

            {/* Diff Body */}
            <div className="p-3 overflow-x-auto text-zinc-200 leading-relaxed font-mono selection:bg-purple-500/30">
                {cleanDiff.split("\n").map((line, idx) => {
                    const isAddition = line.startsWith("+") && !line.startsWith("+++");
                    const isDeletion = line.startsWith("-") && !line.startsWith("---");
                    const isHeader = line.startsWith("@@") || line.startsWith("diff ") || line.startsWith("index ");

                    let lineStyle = "text-theme-text-secondary";
                    let bgStyle = "";

                    if (isAddition) {
                        lineStyle = "text-emerald-300 font-medium";
                        bgStyle = "bg-emerald-500/10 -mx-3 px-3 rounded";
                    } else if (isDeletion) {
                        lineStyle = "text-rose-300 font-medium";
                        bgStyle = "bg-rose-500/10 -mx-3 px-3 rounded";
                    } else if (isHeader) {
                        lineStyle = "text-purple-400 font-semibold";
                        bgStyle = "bg-purple-500/5 -mx-3 px-3";
                    }

                    return (
                        <div key={idx} className={`py-0.5 whitespace-pre ${bgStyle} ${lineStyle}`}>
                            {line}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
