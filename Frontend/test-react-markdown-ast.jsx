import React from 'react';
import ReactMarkdown from 'react-markdown';
import { renderToString } from 'react-dom/server';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';

const md = `
\`\`\`mermaid
graph TD
    A-->B
    B-->C
\`\`\`
`;

const components = {
    pre: ({ node }) => {
        console.log("AST:", JSON.stringify(node, null, 2));
        return <pre>success</pre>;
    }
};

renderToString(<ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={components}>{md}</ReactMarkdown>);
