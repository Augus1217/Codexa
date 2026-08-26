import React from 'react';
import { renderToString } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';

const markdown = `
\`\`\`mermaid
graph TD
  A-->B
  B-->C
\`\`\`
`;

const components = {
  pre: ({ node }) => {
    console.log("PRE NODE:", JSON.stringify(node, null, 2));
    return <pre>block</pre>;
  }
};

const html = renderToString(<ReactMarkdown components={components}>{markdown}</ReactMarkdown>);
