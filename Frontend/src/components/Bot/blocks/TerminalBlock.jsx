import React, { useState } from "react";
import { Terminal, Copy, Check } from "lucide-react";

export default function TerminalBlock({ rawCode }) {
    const [copied, setCopied] = useState(false);
    const cleanCommands = (rawCode || "").trim();

    const handleCopy = () => {
        // Strip leading $ or > if present when copying clean execution command
        const toCopy = cleanCommands
            .split("\n")
            .map((line) => line.replace(/^[$>]\s*/, ""))
            .join("\n");
        navigator.clipboard.writeText(toCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-3.5 rounded-2xl overflow-hidden bg-[#0c0c11] border border-white/[0.12] shadow-[0_8px_25px_rgba(0,0,0,0.5)] font-mono text-xs sm:text-[13px] transition-all hover:border-white/20">
            {/* Terminal Window Chrome */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#16161d] border-b border-white/[0.08] select-none">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]/90 inline-block shadow-sm" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]/90 inline-block shadow-sm" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]/90 inline-block shadow-sm" />
                    </div>
                    <div className="flex items-center gap-1.5 text-zinc-400 font-sans text-xs font-semibold">
                        <Terminal className="w-3.5 h-3.5 text-purple-400" />
                        <span>Terminal</span>
                    </div>
                </div>

                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-zinc-300 hover:text-white transition-all text-xs font-medium cursor-pointer"
                    title="Copy commands"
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

            {/* Terminal Body */}
            <div className="p-4 overflow-x-auto text-zinc-200 leading-relaxed font-mono selection:bg-purple-500/30">
                {cleanCommands.split("\n").map((line, idx) => {
                    const isComment = line.trim().startsWith("#");
                    const hasPrompt = line.trim().startsWith("$") || line.trim().startsWith(">");
                    return (
                        <div key={idx} className="flex items-start gap-2 py-0.5">
                            {isComment ? (
                                <span className="text-zinc-500 italic">{line}</span>
                            ) : (
                                <>
                                    <span className="text-purple-400/80 select-none font-bold">
                                        {hasPrompt ? "" : "$"}
                                    </span>
                                    <span className="text-emerald-300/90 font-medium">{line}</span>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
