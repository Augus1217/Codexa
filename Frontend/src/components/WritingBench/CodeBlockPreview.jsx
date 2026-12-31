import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { writingCodeLineNumbers, writingCodeTokens } from "./writingCode";

export function CodeBlockPreview({ code, language }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(String(code ?? ""));
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <div className="writing-code-block">
            <div className="writing-code-toolbar writing-code-toolbar-preview">
                <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2 w-2 rounded-full bg-white/15" />
                        <span className="h-2 w-2 rounded-full bg-white/15" />
                        <span className="h-2 w-2 rounded-full bg-white/15" />
                    </span>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                        {language || "code"}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100 transition-colors cursor-pointer"
                    aria-label="Copy code"
                >
                    {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                </button>
            </div>
            <div className="writing-code-grid">
                <div className="writing-code-gutter" aria-hidden="true">
                    {writingCodeLineNumbers(code)}
                </div>
                <pre className="writing-code-pre">
                    <code>
                        {writingCodeTokens(code, language).map(({ text, kind }, index) => (
                            <span key={index} className={kind ? `writing-code-token ${kind}` : undefined}>
                                {text}
                            </span>
                        ))}
                    </code>
                </pre>
            </div>
        </div>
    );
}
