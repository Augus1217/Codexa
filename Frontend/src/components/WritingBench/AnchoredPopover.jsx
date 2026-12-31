import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Borderless frosted-obsidian anchored popover positioned relative to its trigger
 * without getting clipped by scrollable containers or modals.
 */
export function AnchoredPopover({
    triggerRef,
    onClose,
    width = 276,
    maxHeight = 420,
    align = "left",
    topLayer = true,
    ariaLabel,
    children,
}) {
    const popoverRef = useRef(null);
    const [style, setStyle] = useState({});

    useLayoutEffect(() => {
        const el = popoverRef.current;
        if (!el) return;

        const updatePosition = () => {
            const rect = triggerRef.current?.getBoundingClientRect();
            if (!rect) return;
            const resolvedWidth = Math.min(width, window.innerWidth - 24);
            const below = window.innerHeight - rect.bottom - 12;
            const above = rect.top - 12;
            const openAbove = below < 220 && above > below;
            const preferredLeft = align === "right" ? rect.right - resolvedWidth : rect.left;
            const left = Math.min(window.innerWidth - resolvedWidth - 12, Math.max(12, preferredLeft));
            const maxAllowedHeight = Math.max(160, Math.min(maxHeight, openAbove ? above : below));

            setStyle({
                position: "fixed",
                width: resolvedWidth,
                left,
                top: openAbove ? undefined : rect.bottom + 8,
                bottom: openAbove ? window.innerHeight - rect.top + 8 : undefined,
                maxHeight: maxAllowedHeight,
                margin: 0,
                zIndex: 10000,
            });
        };

        updatePosition();
        if (topLayer && typeof el.showPopover === "function") {
            el.setAttribute("popover", "manual");
            try {
                if (!el.matches(":popover-open")) el.showPopover();
            } catch {
                // Fallback to fixed positioning when top-layer promotion is unavailable.
            }
        }

        window.addEventListener("resize", updatePosition);
        window.addEventListener("scroll", updatePosition, true);
        return () => {
            window.removeEventListener("resize", updatePosition);
            window.removeEventListener("scroll", updatePosition, true);
            if (topLayer && typeof el.hidePopover === "function") {
                try {
                    if (el.matches(":popover-open")) el.hidePopover();
                } catch {
                    // Ignore if already closed.
                }
            }
        };
    }, [align, maxHeight, topLayer, triggerRef, width]);

    useEffect(() => {
        const handlePointerDown = (event) => {
            const target = event.target;
            if (!popoverRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
                onClose();
            }
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                if (popoverRef.current?.querySelector('[role="menu"], [role="dialog"]')) {
                    return;
                }
                event.preventDefault();
                event.stopImmediatePropagation();
                onClose();
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown, true);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown, true);
        };
    }, [onClose, triggerRef]);

    return (
        <div
            ref={popoverRef}
            role="dialog"
            aria-label={ariaLabel}
            style={style}
            className="wb-popover flex flex-col overflow-hidden rounded-2xl"
        >
            {children}
        </div>
    );
}
