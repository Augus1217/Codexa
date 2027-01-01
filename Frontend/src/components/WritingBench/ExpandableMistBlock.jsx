import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

function parseHexRgb(hex) {
    const normalized = String(hex || "").replace("#", "").trim();
    const full =
        normalized.length === 3
            ? normalized
                  .split("")
                  .map((c) => `${c}${c}`)
                  .join("")
            : normalized;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) {
        return "21, 22, 26";
    }
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
}

/**
 * Collapsible container with a smooth dark-surface mist veil when content overflows.
 */
export function ExpandableMistBlock({
    children,
    collapsedHeight = 180,
    overflowTolerance = 36,
    mistColor = "#0b0c0f",
    className = "",
    defaultExpanded = false,
}) {
    const contentId = useId();
    const innerRef = useRef(null);
    const toggleRef = useRef(null);
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const [isUnclipped, setIsUnclipped] = useState(defaultExpanded);
    const [metrics, setMetrics] = useState({ fullHeight: 0, hasMeasured: false });

    const measureHeight = () => {
        const el = innerRef.current;
        if (!el) return;
        const rectHeight = Math.ceil(el.getBoundingClientRect().height);
        const nextHeight = Math.max(el.scrollHeight, rectHeight);
        setMetrics((prev) =>
            prev.hasMeasured && prev.fullHeight === nextHeight
                ? prev
                : { fullHeight: nextHeight, hasMeasured: true },
        );
    };

    useLayoutEffect(() => {
        const el = innerRef.current;
        if (!el) return;
        measureHeight();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measureHeight);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isExpanded) {
            setIsUnclipped(false);
            return;
        }
        if (isUnclipped) return;
        const timer = window.setTimeout(() => setIsUnclipped(true), 520);
        return () => window.clearTimeout(timer);
    }, [isExpanded, isUnclipped]);

    const isOverflowing = metrics.hasMeasured && metrics.fullHeight > collapsedHeight + overflowTolerance;
    const isCollapsed = isOverflowing && !isExpanded;
    const mistRgb = parseHexRgb(mistColor);

    const clipStyle = isOverflowing
        ? isExpanded && isUnclipped
            ? undefined
            : {
                  maxHeight: `${
                      isExpanded ? Math.max(metrics.fullHeight, collapsedHeight) + 24 : collapsedHeight
                  }px`,
              }
        : undefined;

    const handleToggle = (nextExpanded, isKeyboard) => {
        measureHeight();
        if (!nextExpanded) setIsUnclipped(false);
        setIsExpanded(nextExpanded);
        if (isKeyboard) {
            window.requestAnimationFrame(() => toggleRef.current?.focus({ preventScroll: true }));
        }
    };

    return (
        <div className={className}>
            <div className="relative">
                <div
                    id={contentId}
                    onScrollCapture={(event) => {
                        if (isCollapsed && event.currentTarget.scrollTop > 0) {
                            event.currentTarget.scrollTop = 0;
                            setIsExpanded(true);
                        }
                    }}
                    onTransitionEnd={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            event.propertyName === "max-height" &&
                            isExpanded
                        ) {
                            setIsUnclipped(true);
                        }
                    }}
                    style={clipStyle}
                    className={`transition-[max-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isExpanded && isUnclipped ? "overflow-visible" : "overflow-hidden"
                    } ${isCollapsed ? "pb-10" : ""}`}
                >
                    <div ref={innerRef} className="flow-root pb-1">
                        {children}
                    </div>
                </div>

                {isOverflowing && !isExpanded && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24"
                    >
                        <div
                            className="absolute inset-0"
                            style={{
                                background: `linear-gradient(to bottom, rgba(${mistRgb}, 0) 0%, rgba(${mistRgb}, 0.72) 48%, rgb(${mistRgb}) 96%)`,
                            }}
                        />
                    </div>
                )}

                {isOverflowing && !isExpanded && (
                    <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center pb-0.5">
                        <button
                            ref={toggleRef}
                            type="button"
                            aria-expanded={false}
                            aria-controls={contentId}
                            onClick={(event) => handleToggle(true, event.detail === 0)}
                            className="group inline-flex items-center gap-1 rounded-full bg-white/[0.08] hover:bg-white/[0.14] px-3 py-1 text-[11px] font-bold text-zinc-200 hover:text-white transition-colors cursor-pointer backdrop-blur-sm"
                        >
                            <span>Read more</span>
                            <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
                        </button>
                    </div>
                )}
            </div>

            {isOverflowing && isExpanded && (
                <div className="mt-2.5 flex justify-center">
                    <button
                        ref={toggleRef}
                        type="button"
                        aria-expanded={true}
                        aria-controls={contentId}
                        onClick={(event) => handleToggle(false, event.detail === 0)}
                        className="group inline-flex items-center gap-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-3 py-1 text-[11px] font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                        <span>Show less</span>
                        <ChevronUp className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5" />
                    </button>
                </div>
            )}
        </div>
    );
}

export default ExpandableMistBlock;
