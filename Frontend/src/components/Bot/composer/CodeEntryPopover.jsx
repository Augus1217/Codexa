import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X, Code2, ChevronDown } from "lucide-react";

const LANGUAGES = [
    { value: "auto", label: "Auto" },
    { value: "javascript", label: "JavaScript" },
    { value: "typescript", label: "TypeScript" },
    { value: "python", label: "Python" },
    { value: "java", label: "Java" },
    { value: "c", label: "C" },
    { value: "cpp", label: "C++" },
    { value: "csharp", label: "C#" },
    { value: "go", label: "Go" },
    { value: "rust", label: "Rust" },
    { value: "php", label: "PHP" },
    { value: "html", label: "HTML" },
    { value: "css", label: "CSS" },
    { value: "sql", label: "SQL" },
    { value: "json", label: "JSON" },
    { value: "bash", label: "Bash" },
    { value: "yaml", label: "YAML" },
    { value: "markdown", label: "Markdown" },
    { value: "plaintext", label: "Plain Text" },
];

const CodeEntryPopover = ({ onClose, onAdd }) => {
    const [code, setCode] = useState("");
    const [language, setLanguage] = useState("auto");
    const [fileName, setFileName] = useState("");
    const [isLangOpen, setIsLangOpen] = useState(false);
    const textareaRef = useRef(null);

    // Focus input on mount
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.focus();
        }
    }, []);

    // Simple heuristic to auto-detect basic languages if 'auto' is selected
    const detectLanguage = (text) => {
        if (text.includes("import React") || text.includes("className=")) return "javascript"; // or jsx
        if (text.includes("def ") && text.includes(":")) return "python";
        if (text.includes("public static void main")) return "java";
        if (text.includes("<!DOCTYPE html>")) return "html";
        if (text.includes("SELECT ") && text.includes(" FROM ")) return "sql";
        return "plaintext";
    };

    const handleKeyDown = (e) => {
        // Submit on Cmd+Enter or Ctrl+Enter. 
        // The user spec says "Enter = confirm/add code block", but usually in a textarea, Enter is a newline.
        // If they want Enter to submit, they can't type multiple lines easily without Shift+Enter.
        // Let's implement Enter to submit, and Shift+Enter for new line, as it matches typical chat apps.
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submitBlock();
        }
        if (e.key === "Escape") {
            onClose();
        }
    };

    const submitBlock = () => {
        if (!code.trim()) return;

        let finalLang = language;
        if (finalLang === "auto") {
            finalLang = detectLanguage(code);
        }

        // Auto-generate name based on language if empty
        let finalName = fileName.trim();
        if (!finalName) {
            const extMap = {
                javascript: "js", typescript: "ts", python: "py", java: "java",
                c: "c", cpp: "cpp", csharp: "cs", go: "go", rust: "rs", php: "php",
                html: "html", css: "css", sql: "sql", json: "json", bash: "sh",
                yaml: "yaml", markdown: "md", plaintext: "txt"
            };
            const ext = extMap[finalLang] || "txt";
            const shortId = Math.random().toString(36).substr(2, 4);
            finalName = `snippet-${shortId}.${ext}`;
        }

        const blockId = Date.now().toString(36) + Math.random().toString(36).substr(2);

        onAdd({
            id: blockId,
            type: "code",
            content: code,
            language: finalLang,
            title: finalName
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full left-0 w-[400px] max-w-[90vw] mb-4 bg-[#111116] border border-theme-border-primary/10 shadow-2xl rounded-2xl overflow-hidden z-50 flex flex-col"
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
                <div className="flex items-center gap-2 text-zinc-200 font-medium text-sm">
                    <Code2 className="w-4 h-4 text-purple-400" />
                    <span>Add code context</span>
                </div>
                <button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-white/10 text-theme-text-muted transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Context Name Input (Optional) */}
            <div className="px-4 py-2 border-b border-white/[0.04]">
                <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="Context name (optional, e.g., auth.js)"
                    className="w-full bg-transparent text-xs text-theme-text-secondary placeholder:text-zinc-600 focus:outline-none"
                />
            </div>

            {/* Code Input */}
            <div className="p-4 bg-[#0d0d12]">
                <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Paste or type your code here... (Shift+Enter for new line)"
                    className="w-full h-40 bg-transparent text-zinc-200 font-mono text-xs resize-none focus:outline-none scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
                    spellCheck="false"
                />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06] bg-white/[0.02]">
                {/* Custom Select */}
                <div className="relative">
                    <button
                        onClick={() => setIsLangOpen(!isLangOpen)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-theme-text-secondary transition-colors border border-white/[0.05]"
                    >
                        <span>{LANGUAGES.find(l => l.value === language)?.label || "Auto"}</span>
                        <ChevronDown className="w-3 h-3 text-theme-text-disabled" />
                    </button>

                    {isLangOpen && (
                        <div className="absolute bottom-full left-0 mb-1 w-32 max-h-48 overflow-y-auto scrollbar-none scrollbar-thin scrollbar-thumb-white/10 rounded-xl bg-[#1a1a21] border border-theme-border-primary/10 shadow-xl z-50">
                            {LANGUAGES.map(lang => (
                                <button
                                    key={lang.value}
                                    onClick={() => {
                                        setLanguage(lang.value);
                                        setIsLangOpen(false);
                                        textareaRef.current?.focus();
                                    }}
                                    className="w-full text-left px-3 py-2 text-xs text-theme-text-secondary hover:bg-white/10 transition-colors"
                                >
                                    {lang.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-[10px] text-zinc-600 font-medium hidden sm:inline-block">Enter ↵</span>
                    <button
                        onClick={submitBlock}
                        disabled={!code.trim()}
                        className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:hover:bg-purple-600 text-theme-text-primary text-xs font-semibold shadow-md transition-colors"
                    >
                        Add
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default CodeEntryPopover;
