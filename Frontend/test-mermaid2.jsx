import React from 'react';
import mermaid from 'mermaid';

async function test() {
    mermaid.initialize({ startOnLoad: false });
    try {
        console.log('parsing...');
        const res = await mermaid.parse("graph TD\nA-->B");
        console.log('parse res:', res);
        console.log('rendering...');
        const { svg } = await mermaid.render("mermaid-123", "graph TD\nA-->B");
        console.log('render res:', svg.substring(0, 50));
    } catch(e) {
        console.error('error:', e);
    }
}
test();
