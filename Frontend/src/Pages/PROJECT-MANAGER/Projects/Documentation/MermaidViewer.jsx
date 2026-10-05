import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'inherit',
});

const MermaidViewer = ({ code }) => {
    const [svg, setSvg] = useState('');
    const [error, setError] = useState(null);
    const id = useRef(`mermaid-${Math.random().toString(36).substring(2, 11)}`);

    useEffect(() => {
        let isMounted = true;
        
        const renderMermaid = async () => {
            try {
                // Clear previous error
                setError(null);
                
                // Mermaid is sometimes problematic with concurrent renders, so we wrap it
                const { svg: svgResult } = await mermaid.render(id.current, code);
                
                if (isMounted) {
                    setSvg(svgResult);
                }
            } catch (err) {
                if (isMounted) {
                    setError('Invalid mermaid syntax');
                    console.error('Mermaid render error:', err);
                }
            }
        };

        if (code) {
            renderMermaid();
        }

        return () => {
            isMounted = false;
            // Clean up the mermaid element if it got left in the DOM
            const el = document.getElementById(id.current);
            if (el) el.remove();
        };
    }, [code]);

    if (error) {
        return (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-mono overflow-auto">
                <div className="font-bold mb-2">Mermaid Error</div>
                <pre>{code}</pre>
            </div>
        );
    }

    return (
        <div 
            className="flex justify-center p-6 bg-theme-bg-secondary/50 rounded-xl overflow-x-auto border border-theme-border-primary/10 my-4"
            dangerouslySetInnerHTML={{ __html: svg }} 
        />
    );
};

export default MermaidViewer;
