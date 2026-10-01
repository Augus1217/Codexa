import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import './markdown-styles.css';

const CodeBlock = ({ inline, className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '');
    const language = match ? match[1] : '';
    const [copied, setCopied] = useState(false);

    if (inline) {
        return (
            <code className={className} {...props}>
                {children}
            </code>
        );
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="custom-code-block-container">
            {/* Header */}
            <div className="custom-code-block-header">
                <span className="text-xs font-semibold text-theme-text-muted uppercase tracking-wider">
                    {language || 'Code'}
                </span>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs font-medium text-theme-text-muted hover:text-theme-text-primary transition-colors px-2 py-1 rounded hover:bg-white/[0.05]"
                >
                    {copied ? (
                        <>
                            <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                            <span className="text-emerald-400">Copied</span>
                        </>
                    ) : (
                        <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            Copy
                        </>
                    )}
                </button>
            </div>
            {/* Code */}
            <div className="custom-code-block-body scrollbar-none">
                <SyntaxHighlighter
                    style={vscDarkPlus}
                    language={language || 'text'}
                    PreTag="div"
                    {...props}
                >
                    {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
            </div>
        </div>
    );
};

const ProjectMarkdownRenderer = ({ content }) => {
    if (!content) {
        return <span className="text-zinc-600 italic">No description provided.</span>;
    }

    return (
        <div className="markdown-body w-full max-w-none">
            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkBreaks]}
                rehypePlugins={[rehypeRaw, rehypeSanitize]}
                components={{
                    code: CodeBlock,
                    a: ({ node, ...props }) => (
                        <a {...props} target="_blank" rel="noopener noreferrer" />
                    ),
                    table: ({ node, ...props }) => (
                        <div className="table-wrapper">
                            <table {...props} />
                        </div>
                    ),
                    input: ({ node, ...props }) => {
                        if (props.type === 'checkbox') {
                            return <input {...props} disabled />;
                        }
                        return <input {...props} />;
                    },
                    li: ({ node, className, ...props }) => {
                        if (className && className.includes('task-list-item')) {
                            return <li className={className} {...props} />;
                        }
                        return <li className={className} {...props} />;
                    }
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
};

export default ProjectMarkdownRenderer;
