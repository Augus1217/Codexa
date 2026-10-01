import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import {
    Copy,
    Check,
    ThumbsUp,
    ThumbsDown,
    Share2,
    RotateCcw,
    Edit3,
    ExternalLink,
    ArrowRight,
    Sparkles,
    Code2,
    AlignLeft,
} from "lucide-react";

import TTSButton from "./TTSButton";
import { ShastraThinking } from "./loaders/Loaders";

// Rich Technical Blocks
import CodeBlock from "./blocks/CodeBlock";
import DiagramBlock from "./blocks/DiagramBlock";
import TerminalBlock from "./blocks/TerminalBlock";
import DiffBlock from "./blocks/DiffBlock";
import FileTreeBlock from "./blocks/FileTreeBlock";
import { RoadmapShell } from "../../components/Roadmap";
import AlertBlock from "./blocks/AlertBlock";
import PromptBlock from "./blocks/PromptBlock";
import TechnicalTable from "./blocks/TechnicalTable";
import CreateGoalBlock from "./blocks/CreateGoalBlock";
import BlockInspectorModal from "./composer/BlockInspectorModal";

// Import Markdown Styles
import "./ShastraMarkdown.css";

/**
 * MessageBubble Component
 * Overhauled to use an AST-based Markdown renderer (ReactMarkdown)
 * Replaces fragile regex/string splitting with semantic component mapping.
 */
const MessageBubble = React.memo(function MessageBubble({
    message,
    isStreaming,
    onToggleReaction,
    onRegenerate,
    onEditUserMessage,
    isReadOnly = false,
}) {
    const navigate = useNavigate();
    const isUser = message.role === "user";
    const [copied, setCopied] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(message.text || "");
    const [feedbackNoteText, setFeedbackNoteText] = useState(message.feedbackNote || "");
    const [showFeedbackInput, setShowFeedbackInput] = useState(message.reaction === "dislike");
    const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
    const [inspectedBlock, setInspectedBlock] = useState(null);

    const handleCopy = () => {
        if (!message.text) return;
        navigator.clipboard.writeText(message.text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleEditSubmit = () => {
        if (editText.trim() && editText !== message.text) {
            onEditUserMessage?.(message._id || message.id, editText.trim());
        }
        setIsEditing(false);
    };

    const handleReactionClick = (newReaction) => {
        const msgId = message._id || message.id;
        const currentReaction = message.reaction;
        const targetReaction = currentReaction === newReaction ? null : newReaction;

        setShowFeedbackInput(targetReaction === "dislike");
        onToggleReaction?.(msgId, targetReaction, message.feedbackNote);
    };

    const handleFeedbackNoteSubmit = (e) => {
        e.preventDefault();
        const msgId = message._id || message.id;
        onToggleReaction?.(msgId, "dislike", feedbackNoteText.trim());
        setFeedbackSubmitted(true);
        setTimeout(() => setFeedbackSubmitted(false), 3000);
    };

    // --- User Message Parsing ---
    const parseUserMessage = (text) => {
        if (!text) return { cleanText: "", blocks: [] };
        
        const blocks = [];
        const regex = /\[\/\/\]: # \(ATTACHMENT\|([^|]*)\|([^|]*)\|([^)]*)\)\n```[a-z]*\n([\s\S]*?)```\n*/g;
        
        let match;
        while ((match = regex.exec(text)) !== null) {
            blocks.push({
                id: Math.random().toString(36).substr(2, 9),
                type: match[1],
                title: match[2],
                language: match[3],
                content: match[4].trim()
            });
        }

        const cleanText = text.replace(regex, "").trim();
        return { cleanText, blocks };
    };

    // --- User Message Rendering ---
    if (isUser) {
        const { cleanText, blocks: parsedBlocks } = parseUserMessage(message.text);
        // Use message.promptBlocks if available (current session), otherwise parsed blocks (history reload)
        const displayBlocks = message.promptBlocks || parsedBlocks;
        const textToEdit = message.promptBlocks ? message.text.replace(/\[\/\/\]: # \(ATTACHMENT[\s\S]*/, '').trim() : cleanText;
        if (isEditing) {
            return (
                <motion.div
                    className="flex justify-end w-full pl-6 sm:pl-12 my-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <div className="w-full max-w-[85%] sm:max-w-[75%] lg:max-w-4xl xl:max-w-5xl rounded-3xl p-4 bg-[#1f1f25]/90 backdrop-blur-lg shadow-2xl space-y-3">
                        <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                                    // If we are editing, we just submit the new text. 
                                    // In a full implementation, we'd preserve the attachments, but for now just send editText.
                                    handleEditSubmit();
                                }
                                if (e.key === "Escape") setIsEditing(false);
                            }}
                            className="w-full bg-transparent text-zinc-100 text-sm sm:text-base leading-relaxed focus:outline-none resize-y min-h-[70px] font-sans"
                            placeholder="Edit your prompt..."
                            autoFocus
                        />
                        <div className="flex items-center justify-end gap-2 pt-1 border-t border-theme-border-primary/10">
                            <span className="text-[11px] text-theme-text-disabled mr-auto hidden sm:inline">
                                Press Esc to cancel, Ctrl+Enter to save & regenerate
                            </span>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-semibold text-theme-text-secondary transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleEditSubmit}
                                disabled={!editText.trim() || editText.trim() === message.text || isStreaming}
                                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-theme-text-primary text-xs font-bold transition-all shadow-md"
                            >
                                Save & Submit
                            </button>
                        </div>
                    </div>
                </motion.div>
            );
        }

        return (
            <>
            <BlockInspectorModal 
                isOpen={!!inspectedBlock} 
                onClose={() => setInspectedBlock(null)} 
                block={inspectedBlock} 
            />
            <motion.div
                className="group flex justify-end w-full pl-6 sm:pl-12"
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
            >
                <div className="flex flex-col items-end w-full max-w-[85%] sm:max-w-[75%] lg:max-w-4xl xl:max-w-5xl">
                    {/* Main text bubble */}
                    {cleanText && (
                        <div className="relative rounded-[26px] px-5 py-3.5 text-[15px] sm:text-[16px] leading-relaxed text-zinc-100 bg-[#212126]/90 backdrop-blur-md shadow-lg selection:bg-purple-500/30">
                            {cleanText.split("\n").map((line, i, arr) => (
                                <React.Fragment key={i}>
                                    {line}
                                    {i < arr.length - 1 && <br />}
                                </React.Fragment>
                            ))}
                        </div>
                    )}
                    
                    {/* Render Prompt Attachments below text */}
                    {displayBlocks.length > 0 && (
                        <div className="flex flex-wrap gap-2 justify-end mt-2 w-full">
                            {displayBlocks.map((block) => (
                                <div 
                                    key={block.id} 
                                    onClick={() => setInspectedBlock(block)}
                                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-theme-border-primary/10 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-[0_0_15px_rgba(255,255,255,0.05)] shadow-sm max-w-sm transition-all cursor-pointer"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0">
                                        {block.type === 'code' ? (
                                            <Code2 className="w-4 h-4 text-purple-400" />
                                        ) : (
                                            <AlignLeft className="w-4 h-4 text-blue-400" />
                                        )}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-semibold text-zinc-200 truncate pr-2">{block.title || block.language}</span>
                                        <span className="text-[10px] text-theme-text-disabled">{block.language || 'text'} • {block.content?.split('\n').length || 0} lines</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    {/* Edit Hover Trigger */}
                    {!isStreaming && !isReadOnly && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="absolute -left-9 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-[#1e1e24] text-theme-text-muted hover:text-theme-text-primary shadow-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 hover:scale-105"
                            title="Edit message & regenerate"
                        >
                            <Edit3 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </motion.div>
            </>
        );
    }

    // --- Assistant Bot Message Rendering ---
    const isThinking = isStreaming && !message.text;

    // Detect if this is a Roadmap
    const isRoadmap = useMemo(() => {
        if (!message.text) return false;
        const lower = message.text.toLowerCase();
        return lower.includes("roadmap") && (lower.includes("milestone") || lower.includes("phase") || lower.includes("step"));
    }, [message.text]);

    // Markdown AST Components mapping
    const markdownComponents = useMemo(() => {
        return {
            p: ({ node, children }) => {
                let textContent = "";
                if (node.children && node.children.length > 0) {
                    const firstChild = node.children[0];
                    if (firstChild.type === "text") {
                        textContent = firstChild.value.trim();
                    }
                }

                // Callout Alert Check
                if (textContent.startsWith("⚠️")) {
                    return <AlertBlock type="warning" title="Security & Critical Consideration">{children}</AlertBlock>;
                }
                if (textContent.startsWith("💡")) {
                    return <AlertBlock type="tip" title="Performance & Architecture Tip">{children}</AlertBlock>;
                }
                if (textContent.startsWith("✅")) {
                    return <AlertBlock type="success" title="Recommended Best Practice">{children}</AlertBlock>;
                }
                if (textContent.startsWith("❌")) {
                    return <AlertBlock type="error" title="Common Pitfall / Anti-Pattern">{children}</AlertBlock>;
                }
                if (textContent.startsWith("ℹ️")) {
                    return <AlertBlock type="info" title="Engineering Note">{children}</AlertBlock>;
                }

                return <p>{children}</p>;
            },
            blockquote: ({ node, children }) => {
                let textContent = "";
                if (node.children && node.children.length > 0 && node.children[0].type === "element" && node.children[0].tagName === "p") {
                    const p = node.children[0];
                    if (p.children && p.children.length > 0 && p.children[0].type === "text") {
                        textContent = p.children[0].value.trim();
                    }
                }

                if (textContent.startsWith("[!WARNING]")) return <AlertBlock type="warning" title="Security & Critical Consideration">{children}</AlertBlock>;
                if (textContent.startsWith("[!TIP]")) return <AlertBlock type="tip" title="Performance & Architecture Tip">{children}</AlertBlock>;
                if (textContent.startsWith("[!RECOMMENDED]")) return <AlertBlock type="success" title="Recommended Best Practice">{children}</AlertBlock>;
                if (textContent.startsWith("[!CAUTION]")) return <AlertBlock type="error" title="Common Pitfall / Anti-Pattern">{children}</AlertBlock>;
                if (textContent.startsWith("[!NOTE]")) return <AlertBlock type="info" title="Engineering Note">{children}</AlertBlock>;

                return <blockquote className="border-l-2 border-purple-500/50 pl-4 py-1.5 my-3 bg-purple-500/5 text-theme-text-secondary italic rounded-r-lg">{children}</blockquote>;
            },
            a: ({ href, children }) => {
                const isExternal = href && href.startsWith("http");

                // INTERCEPT GOAL CREATION LINK
                if (href && href.includes("/app/goals?action=create-goal")) {
                    try {
                        const url = new URL(href, window.location.origin);
                        return <CreateGoalBlock urlParams={url.searchParams} />;
                    } catch (e) {
                        // Fallback if URL parsing fails
                    }
                }

                return (
                    <a
                        href={href}
                        onClick={(e) => {
                            e.preventDefault();
                            if (isExternal) window.open(href, "_blank", "noopener,noreferrer");
                            else navigate(href);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-purple-400 hover:text-pink-400 transition-colors border-b border-purple-400/30 hover:border-pink-400 cursor-pointer group/link align-baseline"
                    >
                        {children}
                        {isExternal ? (
                            <ExternalLink className="w-3 h-3 text-purple-400/70 group-hover/link:text-pink-400" />
                        ) : (
                            <ArrowRight className="w-3.5 h-3.5 opacity-70 group-hover/link:opacity-100 group-hover/link:translate-x-0.5 transition-all" />
                        )}
                    </a>
                );
            },
            strong: ({ children }) => <strong className="font-semibold text-purple-100 drop-shadow-sm">{children}</strong>,
            pre: ({ node }) => {
                if (node.children && node.children.length === 1 && node.children[0].tagName === "code") {
                    const codeNode = node.children[0];
                    
                    // Recursive function to extract all text properly
                    const extractText = (astNode) => {
                        if (astNode.type === "text") return astNode.value;
                        if (astNode.children) return astNode.children.map(extractText).join("");
                        return "";
                    };
                    
                    const textContent = extractText(codeNode);

                    const classNames = codeNode.properties?.className || [];
                    const match = /language-(\w+)/.exec(classNames.join(" ") || "");
                    const lang = match ? match[1].toLowerCase() : "code";
                    const codeContent = textContent.replace(/\n$/, "");

                    if (lang === "mermaid") {
                        return <DiagramBlock rawCode={codeContent} isStreaming={isStreaming} />;
                    }
                    if (["bash", "sh", "zsh", "shell", "cmd", "terminal"].includes(lang)) {
                        return <TerminalBlock rawCode={codeContent} />;
                    }
                    if (lang === "diff") {
                        return <DiffBlock rawCode={codeContent} />;
                    }
                    if (lang === "tree" || codeContent.includes("├──") || codeContent.includes("└──")) {
                        return <FileTreeBlock rawCode={codeContent} />;
                    }
                    if (lang === "prompt" || (lang === "text" && codeContent.startsWith("PROMPT"))) {
                        return <PromptBlock rawPrompt={codeContent} />;
                    }

                    return <CodeBlock rawCode={codeContent} language={lang} />;
                }

                // Fallback for non-standard pre blocks
                return <pre className="bg-[#121216]/80 backdrop-blur-md p-3 rounded-lg overflow-x-auto my-3 text-theme-text-secondary font-mono text-sm shadow-sm">{node.children}</pre>;
            },
            code: ({ className, children, ...props }) => {
                // Since block code is intercepted by `pre`, anything reaching `code` is strictly inline code.
                return (
                    <code className="px-1.5 py-0.5 rounded-md bg-[#121216] text-pink-300 font-mono text-[13px] shadow-sm mx-0.5 align-baseline" {...props}>
                        {children}
                    </code>
                );
            },
            table: ({ children }) => (
                <div className="w-full overflow-x-auto my-4 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                    <table className="w-full text-sm text-left border-collapse">
                        {children}
                    </table>
                </div>
            ),
            thead: ({ children }) => <thead className="bg-[#1e1e24] text-theme-text-secondary border-b border-theme-border-primary/10 uppercase text-xs">{children}</thead>,
            tbody: ({ children }) => <tbody className="divide-y divide-white/5">{children}</tbody>,
            tr: ({ children }) => <tr className="hover:bg-white/[0.02] transition-colors">{children}</tr>,
            th: ({ children }) => <th className="px-4 py-3 font-semibold">{children}</th>,
            td: ({ children }) => <td className="px-4 py-3 text-theme-text-muted">{children}</td>,
            hr: () => <hr className="border-t border-theme-border-primary/10 my-6" />
        };
    }, [navigate, isStreaming]);

    return (
        <motion.div
            className="flex flex-col items-start w-full pr-2 sm:pr-10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            {/* Header / Avatar Row */}
            <div className="flex items-center gap-2.5 mb-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-[10px] overflow-hidden shadow-[0_4px_15px_rgba(168,85,247,0.25)] bg-theme-bg-primary/60 flex-shrink-0 text-theme-text-primary p-1.5">
                    <svg className="-rotate-45" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 512 512">
                        <path fill="currentColor" d="m77.85 11.848l9.535 70.648l-69.418-11.174l41.508 56.07l-11.127 322.715c-11.712 13.235-20.716 28.85-25.823 47.914c74.198-55.834 152.88-71.602 223.606-101.383l-35.913-35.914c-53.122 25.232-105.774 42.49-142.547 71.347l9.674-280.54l8.06 10.888l2.2 4.47h71.304L358.723 394.03c15.618-13.627 29.605-28.41 42.66-44.645l-229.877-193.78V84.226l-11.86-9.165l273.594-10.66c-29.99 36.36-46.84 89.07-71.39 142.416l36.558 36.56c29.22-70.24 45.014-148.09 100.262-221.507c-18.54 4.97-33.69 13.015-46.604 23.603l-.02-.506l-315.437 12.29zm24.613 42.638l50.355 38.916v54.795H99.236l-.607-.146l-38.357-50.988l49 7.89l-6.81-50.466zm248.103 167.48a369 369 0 0 1-26.586 37.727l30.727 25.903c11.16-8.75 22.568-17.176 34.06-25.432l-38.2-38.2zm100.006 89.74C414.826 368.52 375.184 412.43 315.88 447.67c59.143 20.683 118.488 37.302 178.8 43.98c-8.706-60.66-23.977-120.562-44.108-179.94zm-184.08 5.774c-13.42 10.98-27.58 21.186-42.414 30.674l37.47 37.47c8.748-14.57 18.62-27.954 29.327-40.43z"></path>
                    </svg>
                </div>
                <span className="font-semibold text-[15px] text-zinc-100 tracking-wide">Shastra AI</span>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-300 shadow-sm flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    Copilot
                </span>
            </div>

            {/* Message Canvas */}
            <div className={`w-full pl-1 sm:pl-11 font-normal ${isRoadmap ? '' : 'text-[14.5px] sm:text-[15.5px] leading-7 text-zinc-200 selection:bg-purple-500/30'}`}>
                {isThinking ? (
                    <ShastraThinking />
                ) : isRoadmap ? (
                    <div className="w-full h-[600px] mt-2 mb-4 rounded-xl overflow-hidden border border-theme-border-primary/10 relative shadow-lg">
                        <div className="absolute inset-0 text-gray-900">
                            <RoadmapShell markdownData={message.text || ""} />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div className="codeSarthi-markdown-prose">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm, remarkBreaks]}
                                components={markdownComponents}
                            >
                                {message.text || ""}
                            </ReactMarkdown>
                        </div>
                        {isStreaming && (
                            <span className="inline-block w-2.5 h-5 ml-1 bg-purple-400 align-middle animate-pulse rounded-full shadow-[0_0_8px_rgba(192,132,252,0.8)]" />
                        )}
                    </div>
                )}
            </div>

            {/* Action Toolbar */}
            {!isThinking && !isStreaming && !isReadOnly && (
                <div className="flex flex-wrap items-center gap-1.5 mt-4 pl-1 sm:pl-11 text-theme-text-muted">
                    <TTSButton messageId={message._id || message.id} text={message.text} />

                    <div className="w-px h-3.5 bg-white/10 mx-1" />

                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-white/10 text-xs font-medium transition-colors duration-200 hover:text-zinc-200 cursor-pointer"
                        title="Copy response"
                    >
                        {copied ? (
                            <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                            </>
                        ) : (
                            <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                            </>
                        )}
                    </button>

                    <div className="w-px h-3.5 bg-white/10 mx-1" />

                    {/* Regenerate Action */}
                    <button
                        onClick={() => onRegenerate?.(message._id || message.id)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-white/10 text-xs font-medium transition-colors duration-200 hover:text-zinc-200 cursor-pointer"
                        title="Regenerate response"
                    >
                        <RotateCcw className="w-3.5 h-3.5 text-theme-text-muted" />
                        <span>Regenerate</span>
                    </button>

                    <div className="w-px h-3.5 bg-white/10 mx-1" />

                    {/* Like Reaction */}
                    <button
                        onClick={() => handleReactionClick("like")}
                        className={`p-1.5 rounded-xl hover:bg-white/10 transition-colors duration-200 cursor-pointer ${message.reaction === "like"
                            ? "text-purple-400 bg-purple-500/15"
                            : "hover:text-zinc-200"
                            }`}
                        title="Good response"
                    >
                        <ThumbsUp className="w-3.5 h-3.5" />
                    </button>

                    {/* Dislike Reaction */}
                    <button
                        onClick={() => handleReactionClick("dislike")}
                        className={`p-1.5 rounded-xl hover:bg-white/10 transition-colors duration-200 cursor-pointer ${message.reaction === "dislike"
                            ? "text-rose-400 bg-rose-500/15"
                            : "hover:text-zinc-200"
                            }`}
                        title="Needs improvement"
                    >
                        <ThumbsDown className="w-3.5 h-3.5" />
                    </button>

                    <div className="w-px h-3.5 bg-white/10 mx-1" />

                    <button
                        onClick={handleCopy}
                        className="p-1.5 rounded-xl hover:bg-white/10 transition-colors duration-200 hover:text-zinc-200 cursor-pointer"
                        title="Share discussion"
                    >
                        <Share2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            )}

            {/* Dislike Feedback Note Input */}
            <AnimatePresence>
                {showFeedbackInput && !isStreaming && (
                    <motion.form
                        onSubmit={handleFeedbackNoteSubmit}
                        initial={{ opacity: 0, y: -6, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -6, height: 0 }}
                        className="mt-3 pl-1 sm:pl-11 w-full max-w-lg overflow-hidden"
                    >
                        <div className="p-3 rounded-2xl bg-white/[0.03] shadow-lg space-y-2">
                            <div className="flex items-center justify-between text-xs font-semibold text-rose-300">
                                <span>What was unsatisfying about this answer? (Optional)</span>
                                {feedbackSubmitted && (
                                    <span className="text-emerald-400 text-[11px] font-medium animate-pulse">
                                        Thank you for your feedback!
                                    </span>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={feedbackNoteText}
                                    onChange={(e) => setFeedbackNoteText(e.target.value)}
                                    placeholder="E.g., Inaccurate code, too repetitive..."
                                    className="flex-1 bg-[#151519] text-xs text-zinc-200 placeholder:text-zinc-600 rounded-xl px-3 py-2 border border-theme-border-primary/10 focus:outline-none focus:border-rose-500/50"
                                />
                                <button
                                    type="submit"
                                    className="px-3 py-2 bg-rose-600/80 hover:bg-rose-600 text-theme-text-primary rounded-xl font-bold text-xs transition-colors cursor-pointer"
                                >
                                    Submit
                                </button>
                            </div>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>
        </motion.div>
    );
}, (prevProps, nextProps) => {
    return (
        prevProps.message.text === nextProps.message.text &&
        prevProps.message.reaction === nextProps.message.reaction &&
        prevProps.message._id === nextProps.message._id &&
        prevProps.message.id === nextProps.message.id &&
        prevProps.isStreaming === nextProps.isStreaming &&
        prevProps.isReadOnly === nextProps.isReadOnly
    );
});

export default MessageBubble;
