import React, { useState, useRef, useEffect } from 'react';
import ProjectMarkdownRenderer from './ProjectMarkdownRenderer';

const ToolbarButton = ({ icon, label, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        title={label}
        className="p-1.5 text-theme-text-muted hover:text-theme-text-primary hover:bg-white/[0.1] rounded transition-colors"
    >
        {icon}
    </button>
);

const ProjectMarkdownEditor = ({ value, onChange, placeholder = "Describe the issue, problem, or feature using Markdown..." }) => {
    const [mode, setMode] = useState('write'); // 'write', 'preview', 'split' (desktop)
    const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);
    const textareaRef = useRef(null);

    useEffect(() => {
        const handleResize = () => setIsDesktop(window.innerWidth >= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Set default mode based on screen size on mount
    useEffect(() => {
        if (isDesktop && mode !== 'split') {
            setMode('split');
        } else if (!isDesktop && mode === 'split') {
            setMode('write');
        }
    }, [isDesktop]);

    const insertText = (before, after = '') => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = value.substring(start, end);

        const newText = value.substring(0, start) + before + selected + after + value.substring(end);
        onChange(newText);

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
        }, 0);
    };

    const handleToolbarAction = (action) => {
        switch (action) {
            case 'bold': insertText('**', '**'); break;
            case 'italic': insertText('*', '*'); break;
            case 'strike': insertText('~~', '~~'); break;
            case 'h1': insertText('# '); break;
            case 'h2': insertText('## '); break;
            case 'h3': insertText('### '); break;
            case 'link': insertText('[', '](url)'); break;
            case 'quote': insertText('> '); break;
            case 'code': insertText('`', '`'); break;
            case 'codeblock': insertText('\n```\n', '\n```\n'); break;
            case 'ul': insertText('- '); break;
            case 'ol': insertText('1. '); break;
            case 'task': insertText('- [ ] '); break;
            case 'hr': insertText('\n---\n'); break;
            case 'table': insertText('\n| Column 1 | Column 2 |\n|---|---|\n| Value | Value |\n'); break;
            default: break;
        }
    };

    const charCount = value.length;
    const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

    return (
        <div className="flex flex-col border border-white/[0.08] rounded-xl bg-[#0a0a0a] overflow-hidden">
            {/* Header / Tabs */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#000000] px-2 pt-2">
                <div className="flex gap-1">
                    {!isDesktop && (
                        <>
                            <button
                                type="button"
                                onClick={() => setMode('write')}
                                className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${mode === 'write' ? 'bg-[#0a0a0a] text-theme-text-primary border-t border-x border-white/[0.08] -mb-[1px]' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
                            >
                                Write
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('preview')}
                                className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${mode === 'preview' ? 'bg-[#0a0a0a] text-theme-text-primary border-t border-x border-white/[0.08] -mb-[1px]' : 'text-theme-text-disabled hover:text-theme-text-secondary'}`}
                            >
                                Preview
                            </button>
                        </>
                    )}
                    {isDesktop && (
                        <div className="px-4 py-2 text-sm font-semibold text-theme-text-primary bg-[#0a0a0a] border-t border-x border-white/[0.08] rounded-t-lg -mb-[1px]">
                            Markdown Editor
                        </div>
                    )}
                </div>

                {/* Toolbar (only visible in write or split mode) */}
                {(mode === 'write' || mode === 'split') && (
                    <div className="flex items-center gap-0.5 pb-1 pr-2 flex-wrap justify-end">
                        <ToolbarButton label="Bold" onClick={() => handleToolbarAction('bold')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>} />
                        <ToolbarButton label="Italic" onClick={() => handleToolbarAction('italic')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>} />
                        <ToolbarButton label="Strikethrough" onClick={() => handleToolbarAction('strike')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" y1="12" x2="20" y2="12"/></svg>} />
                        <div className="w-px h-4 bg-white/10 mx-1" />
                        <ToolbarButton label="Heading 2" onClick={() => handleToolbarAction('h2')} icon={<span className="font-bold text-xs">H2</span>} />
                        <ToolbarButton label="Heading 3" onClick={() => handleToolbarAction('h3')} icon={<span className="font-bold text-xs">H3</span>} />
                        <div className="w-px h-4 bg-white/10 mx-1" />
                        <ToolbarButton label="Link" onClick={() => handleToolbarAction('link')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>} />
                        <ToolbarButton label="Quote" onClick={() => handleToolbarAction('quote')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25-.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>} />
                        <ToolbarButton label="Inline Code" onClick={() => handleToolbarAction('code')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>} />
                        <ToolbarButton label="Code Block" onClick={() => handleToolbarAction('codeblock')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M10 13l-2 2 2 2"/><path d="M14 17l2-2-2-2"/></svg>} />
                        <div className="w-px h-4 bg-white/10 mx-1" />
                        <ToolbarButton label="Bulleted List" onClick={() => handleToolbarAction('ul')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>} />
                        <ToolbarButton label="Numbered List" onClick={() => handleToolbarAction('ol')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>} />
                        <ToolbarButton label="Task List" onClick={() => handleToolbarAction('task')} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>} />
                    </div>
                )}
            </div>

            {/* Editor Area */}
            <div className={`flex flex-col md:flex-row ${mode === 'split' ? 'min-h-[300px]' : ''}`}>
                {(mode === 'write' || mode === 'split') && (
                    <div className={`flex-1 flex flex-col ${mode === 'split' ? 'border-r border-white/[0.08]' : ''}`}>
                        <textarea
                            ref={textareaRef}
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            placeholder={placeholder}
                            className="w-full flex-1 min-h-[250px] p-4 bg-transparent text-theme-text-primary text-sm font-mono leading-relaxed focus:outline-none resize-y"
                            spellCheck="false"
                        />
                    </div>
                )}
                {(mode === 'preview' || mode === 'split') && (
                    <div className="flex-1 bg-[#0a0a0a] p-4 min-h-[250px] max-h-[600px] overflow-y-auto scrollbar-none">
                        <ProjectMarkdownRenderer content={value} />
                    </div>
                )}
            </div>

            {/* Footer / Metadata */}
            <div className="bg-[#000000] border-t border-white/[0.08] px-4 py-2 flex justify-between items-center text-xs text-theme-text-disabled font-medium">
                <div className="flex gap-4">
                    <span>{charCount} characters</span>
                    <span>{wordCount} words</span>
                </div>
                <div>
                    Styling with <a href="https://guides.github.com/features/mastering-markdown/" target="_blank" rel="noopener noreferrer" className="hover:text-theme-text-primary transition-colors">Markdown</a> is supported
                </div>
            </div>
        </div>
    );
};

export default ProjectMarkdownEditor;
