import React, { useState } from "react";
import { Table, Copy, Check } from "lucide-react";

export default function TechnicalTable({ rawMarkdownTable }) {
    const [copied, setCopied] = useState(false);
    const lines = (rawMarkdownTable || "").trim().split("\n").filter(Boolean);

    if (lines.length < 2) return null;

    // Parse header
    const headerLine = lines[0];
    const headers = headerLine
        .split("|")
        .map((cell) => cell.trim())
        .filter((cell, idx, arr) => (idx !== 0 || cell !== "") && (idx !== arr.length - 1 || cell !== ""));

    // Parse rows (skipping divider line like |---|---|)
    const rowLines = lines.slice(1).filter((l) => !/^[|\s-:]+$/.test(l));
    const rows = rowLines.map((row) =>
        row
            .split("|")
            .map((cell) => cell.trim())
            .filter((cell, idx, arr) => (idx !== 0 || cell !== "") && (idx !== arr.length - 1 || cell !== ""))
    );

    const handleCopy = () => {
        navigator.clipboard.writeText(rawMarkdownTable.trim());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-4 rounded-2xl overflow-hidden bg-[#0e0e13]/90 backdrop-blur-md shadow-xl text-xs sm:text-[13px] font-sans">
            <div className="flex items-center justify-between px-4 py-2 bg-[#16161e]/80 text-theme-text-muted select-none">
                <div className="flex items-center gap-2">
                    <Table className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-semibold text-theme-text-secondary text-xs uppercase tracking-wider">
                        Technical Comparison Table
                    </span>
                </div>

                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-theme-text-secondary hover:text-theme-text-primary transition-all text-xs font-medium cursor-pointer"
                    title="Copy table data"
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

            <div className="overflow-x-auto p-1 scrollbar-thin scrollbar-thumb-zinc-700">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-theme-border-primary/10 bg-white/[0.03]">
                            {headers.map((h, i) => (
                                <th key={i} className="p-3 text-purple-200 font-bold text-xs uppercase tracking-wider">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                        {rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-white/[0.02] transition-colors">
                                {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="p-3 text-theme-text-secondary leading-relaxed">
                                        {cell}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
