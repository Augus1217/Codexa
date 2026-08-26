import React, { useState, useEffect, useRef, useId } from "react";
import mermaid from "mermaid";
import { motion, AnimatePresence } from "framer-motion";
import {
    Network,
    Code,
    Copy,
    Check,
    Maximize2,
    X,
    ZoomIn,
    ZoomOut,
    RotateCcw,
    AlertCircle,
    Eye
} from "lucide-react";

// Initialize mermaid once with custom sleek dark theme
mermaid.initialize({
    startOnLoad: false,
    theme: "dark",
    themeVariables: {
        darkMode: true,
        background: "#0c0c10",
        primaryColor: "#7c3aed",
        primaryTextColor: "#f4f4f5",
        primaryBorderColor: "#a855f7",
        lineColor: "#c084fc",
        secondaryColor: "#1e1b4b",
        tertiaryColor: "#18181b",
        textColor: "#e4e4e7",
        mainBkg: "#181820",
        nodeBorder: "#a855f7",
        clusterBkg: "rgba(24, 24, 32, 0.7)",
        clusterBorder: "rgba(168, 85, 247, 0.4)",
        fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    },
    securityLevel: "loose",
    flowchart: {
        curve: "basis",
        htmlLabels: true,
        useMaxWidth: true,
    },
});

export default function DiagramBlock({ rawCode, isStreaming = false }) {
    const [viewMode, setViewMode] = useState("preview"); // "preview" | "source"
    const [svgContent, setSvgContent] = useState("");
    const [renderError, setRenderError] = useState(null);
    const [copied, setCopied] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [zoomLevel, setZoomLevel] = useState(1);

    const containerRef = useRef(null);
    const uniqueId = "mermaid-" + useId().replace(/[:]/g, "-") + "-" + Math.random().toString(36).substring(2, 7);

    const cleanCode = (rawCode || "").trim();

    useEffect(() => {
        if (!cleanCode) return;

        let isMounted = true;

        const renderDiagram = async () => {
            try {
                // Ensure mermaid can parse the syntax
                const isValid = await mermaid.parse(cleanCode).catch(() => false);
                if (!isValid && isValid !== undefined) {
                    if (isMounted) {
                        setRenderError("Invalid diagram syntax or incomplete stream.");
                    }
                    return;
                }

                // Render diagram to SVG
                const { svg } = await mermaid.render(uniqueId, cleanCode);
                if (isMounted) {
                    setSvgContent(svg);
                    setRenderError(null);
                }
            } catch (err) {
                if (isMounted) {
                    console.warn("Mermaid render error:", err.message);
                    setRenderError(err.message || "Failed to render diagram");
                }
            }
        };

        // If streaming, debounce slightly so rapid tokens don't spam mermaid parser
        const timer = setTimeout(renderDiagram, isStreaming ? 200 : 0);
        return () => {
            isMounted = false;
            clearTimeout(timer);
        };
    }, [cleanCode, uniqueId, isStreaming]);

    const handleCopy = () => {
        navigator.clipboard.writeText(cleanCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
    const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));
    const handleResetZoom = () => setZoomLevel(1);

    return (
        <div className="my-4 rounded-2xl overflow-hidden bg-[#0d0d12] border border-purple-500/25 shadow-[0_10px_35px_rgba(0,0,0,0.5)] font-sans text-xs transition-all duration-300 hover:border-purple-500/40">
            {/* Header / Toolbar */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#14141d] border-b border-white/[0.08] text-zinc-400 select-none">
                <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-purple-500/20 text-purple-300">
                        <Network className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-zinc-200 tracking-wide text-xs">
                        Architecture & Flow Diagram
                    </span>
                </div>

                <div className="flex items-center gap-1 sm:gap-2">
                    {/* Preview / Source Tab Switcher */}
                    <div className="flex items-center bg-black/40 p-0.5 rounded-lg border border-white/10">
                        <button
                            onClick={() => setViewMode("preview")}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-all ${
                                viewMode === "preview"
                                    ? "bg-purple-600 text-white shadow-sm"
                                    : "text-zinc-400 hover:text-zinc-200"
                            }`}
                        >
                            <Eye className="w-3 h-3" />
                            <span>Preview</span>
                        </button>
                        <button
                            onClick={() => setViewMode("source")}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-all ${
                                viewMode === "source"
                                    ? "bg-purple-600 text-white shadow-sm"
                                    : "text-zinc-400 hover:text-zinc-200"
                            }`}
                        >
                            <Code className="w-3 h-3" />
                            <span>Source</span>
                        </button>
                    </div>

                    {/* Copy Source Button */}
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-zinc-300 hover:text-white transition-all text-xs cursor-pointer"
                        title="Copy Mermaid source"
                    >
                        {copied ? (
                            <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400 font-medium">Copied</span>
                            </>
                        ) : (
                            <>
                                <Copy className="w-3 h-3 text-zinc-400" />
                                <span className="hidden sm:inline">Copy</span>
                            </>
                        )}
                    </button>

                    {/* Fullscreen Expand Button */}
                    {svgContent && !renderError && viewMode === "preview" && (
                        <button
                            onClick={() => setIsFullscreen(true)}
                            className="p-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer"
                            title="Expand Fullscreen"
                        >
                            <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Content Display */}
            <div className="p-4 overflow-x-auto min-h-[140px] flex items-center justify-center relative bg-gradient-to-b from-[#0e0e14] to-[#0a0a0e]">
                {viewMode === "source" ? (
                    <pre className="w-full text-zinc-300 font-mono text-xs leading-relaxed p-3 bg-black/40 rounded-xl border border-white/5 overflow-x-auto selection:bg-purple-500/30">
                        <code>{cleanCode}</code>
                    </pre>
                ) : renderError ? (
                    <div className="flex flex-col items-center justify-center p-6 text-center text-zinc-400 space-y-2 max-w-md">
                        <AlertCircle className="w-7 h-7 text-purple-400 opacity-80 animate-pulse" />
                        <span className="font-semibold text-zinc-300 text-sm">
                            Diagram rendering in progress or unavailable
                        </span>
                        <p className="text-xs text-zinc-500">
                            You can view and copy the raw Mermaid code directly.
                        </p>
                        <div className="flex gap-2 pt-2">
                            <button
                                onClick={() => setViewMode("source")}
                                className="px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-xs font-semibold transition-all cursor-pointer"
                            >
                                View Mermaid Source
                            </button>
                            <button
                                onClick={handleCopy}
                                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-all cursor-pointer"
                            >
                                {copied ? "Copied!" : "Copy Code"}
                            </button>
                        </div>
                    </div>
                ) : svgContent ? (
                    <div
                        ref={containerRef}
                        className="w-full flex justify-center items-center py-2 transition-all duration-300 [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:rounded-lg"
                        dangerouslySetInnerHTML={{ __html: svgContent }}
                    />
                ) : (
                    <div className="flex items-center gap-2 text-zinc-500 text-xs py-8">
                        <div className="w-4 h-4 border-2 border-purple-400/40 border-t-purple-400 rounded-full animate-spin" />
                        <span>Rendering diagram...</span>
                    </div>
                )}
            </div>

            {/* Fullscreen Modal View */}
            <AnimatePresence>
                {isFullscreen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col p-4 sm:p-8"
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-white/10 text-white">
                            <div className="flex items-center gap-2">
                                <Network className="w-5 h-5 text-purple-400" />
                                <h3 className="font-bold text-base sm:text-lg tracking-wide">
                                    Architecture & Flow Viewer
                                </h3>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Zoom Controls */}
                                <div className="flex items-center bg-white/10 rounded-xl p-1 gap-1 border border-white/10">
                                    <button
                                        onClick={handleZoomOut}
                                        className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                                        title="Zoom Out"
                                    >
                                        <ZoomOut className="w-4 h-4" />
                                    </button>
                                    <span className="text-xs font-mono px-2 text-zinc-300">
                                        {Math.round(zoomLevel * 100)}%
                                    </span>
                                    <button
                                        onClick={handleZoomIn}
                                        className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                                        title="Zoom In"
                                    >
                                        <ZoomIn className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={handleResetZoom}
                                        className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                                        title="Reset Zoom"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                <button
                                    onClick={handleCopy}
                                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
                                >
                                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                                    <span>{copied ? "Copied" : "Copy Source"}</span>
                                </button>

                                <button
                                    onClick={() => setIsFullscreen(false)}
                                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                                    title="Close fullscreen"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Modal Canvas */}
                        <div className="flex-1 overflow-auto flex items-center justify-center p-6 bg-[#0a0a0f] rounded-2xl my-4 border border-white/10">
                            <div
                                style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
                                className="transition-transform duration-150 ease-out [&>svg]:max-w-none [&>svg]:h-auto"
                                dangerouslySetInnerHTML={{ __html: svgContent }}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
