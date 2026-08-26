import React from 'react';
import ReactMarkdown from 'react-markdown';
import { renderToString } from 'react-dom/server';

const md = `
\`\`\`mermaid
graph TD
  A[Node A] --> B[Node B]
\`\`\`
`;

const components = {
    pre: ({ node }) => {
        console.log("AST:", JSON.stringify(node, null, 2));
        return <pre>block</pre>;
    }
};

renderToString(<ReactMarkdown components={components}>{md}</ReactMarkdown>);
