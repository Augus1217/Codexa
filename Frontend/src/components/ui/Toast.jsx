import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

// Module-level registry to track all mounted toast instances across the app.
// This allows toasts to calculate their depth in a single visual stack 
// even if they are mapped inside different parent containers.
let toastInstances = [];
let forceUpdates = new Set();

const notifyAll = () => forceUpdates.forEach((fn) => fn());

const TOAST_DURATION = 4000;

const themes = {
    error: {
        icon: AlertCircle,
        iconColor: "text-[#e5484d]",
    },
    success: {
        icon: CheckCircle2,
        iconColor: "text-[#30a46c]",
    },
    warning: {
        icon: AlertTriangle,
        iconColor: "text-[#f5a623]",
    },
    notification: {
        icon: Info,
        iconColor: "text-[#0090ff]",
    }
};

const Toast = ({ id: propId, type = "error", title = "Error", message, onClose }) => {
    // Generate a stable internal ID if one isn't provided via props
    const [internalId] = useState(() => propId || Math.random().toString(36).substr(2, 9));
    const [paused, setPaused] = useState(false);
    
    // Register toast on mount and unregister on unmount
    useEffect(() => {
        toastInstances.push(internalId);
        notifyAll();
        return () => {
            toastInstances = toastInstances.filter(id => id !== internalId);
            notifyAll();
        };
    }, [internalId]);

    // Subscribe to mount/unmount events to dynamically calculate depth
    const [, forceUpdate] = useState(0);
    useEffect(() => {
        const update = () => forceUpdate(n => n + 1);
        forceUpdates.add(update);
        return () => {
            forceUpdates.delete(update);
        };
    }, []);

    // Timer management for auto-dismiss
    useEffect(() => {
        if (paused) return;
        const timer = setTimeout(onClose, TOAST_DURATION);
        return () => clearTimeout(timer);
    }, [paused, onClose]);

    const theme = themes[type] ?? themes.error;
    const Icon = theme.icon;

    // Calculate this toast's depth in the stack (0 = newest/front)
    const index = toastInstances.indexOf(internalId);
    const total = toastInstances.length;
    // If it's already removed from the registry (e.g. during exit animation), keep its last known visual state.
    const depth = index === -1 ? 0 : (total - 1 - index);
    const isActive = depth === 0;

    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 3D Tilt Effect Logic
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // Map mouse position to rotation angles (subtle premium tilt)
    const rotateX = useTransform(mouseY, [-40, 40], [6, -6]);
    const rotateY = useTransform(mouseX, [-200, 200], [-6, 6]);

    // Apply smooth but fast spring physics for snappy reaction
    const springRotateX = useSpring(rotateX, { stiffness: 1000, damping: 25 });
    const springRotateY = useSpring(rotateY, { stiffness: 1000, damping: 25 });

    const handleMouseMove = (e) => {
        if (!isActive || prefersReducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        mouseX.set(e.clientX - centerX);
        mouseY.set(e.clientY - centerY);
    };

    const handleMouseLeave = () => {
        setPaused(false);
        mouseX.set(0);
        mouseY.set(0);
    };

    // Animation variants
    const initial = prefersReducedMotion 
        ? { opacity: 0 } 
        : { opacity: 0, y: "120%", scale: 0.97 };

    const animate = prefersReducedMotion ? {
        opacity: isActive ? 1 : 0,
        y: 0,
        scale: 1,
    } : {
        opacity: depth === 0 ? 1 : depth === 1 ? 0.35 : 0,
        y: depth === 0 ? 0 : 8,
        scale: depth === 0 ? 1 : 0.94,
    };

    const exit = prefersReducedMotion 
        ? { opacity: 0 } 
        : { opacity: 0, y: "120%", scale: 0.98 };

    return (
        <motion.div
            layout
            initial={initial}
            animate={animate}
            exit={exit}
            transition={{ 
                duration: prefersReducedMotion ? 0.15 : 0.45, 
                ease: [0.22, 1, 0.36, 1] 
            }}
            onMouseEnter={() => setPaused(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            role="alert"
            aria-live="assertive"
            style={{ 
                zIndex: 9999 - depth,
                position: 'fixed',
                bottom: 'max(32px, env(safe-area-inset-bottom))',
                // Center horizontally using left/right auto margins to avoid conflicting with Framer's transform x/y
                left: 0,
                right: 0,
                margin: '0 auto',
                pointerEvents: isActive ? 'auto' : 'none',
                // Apply 3D rotation safely via framer motion values
                rotateX: isActive && !prefersReducedMotion ? springRotateX : 0,
                rotateY: isActive && !prefersReducedMotion ? springRotateY : 0,
                transformPerspective: 1000
            }}
            className="flex items-start gap-3 w-[calc(100vw-48px)] min-w-[300px] max-w-[400px] p-4 bg-[#0a0a0a] border border-theme-border-primary/10 rounded-xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl text-left"
        >
            <div className={`mt-0.5 flex-shrink-0 ${theme.iconColor}`}>
                <Icon size={18} strokeWidth={2.5} />
            </div>

            <div className="flex-1 flex flex-col gap-1 pr-4 pt-0.5">
                <h3 className="font-medium text-[14px] text-theme-text-primary leading-tight tracking-tight">
                    {title}
                </h3>
                {message && (
                    <p className="font-normal text-[13px] text-gray-400 leading-snug">
                        {message}
                    </p>
                )}
            </div>

            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                }}
                className="absolute top-4 right-4 text-gray-500 hover:text-theme-text-primary transition-colors"
                aria-label="Close notification"
            >
                <X size={16} strokeWidth={2.5} />
            </button>
        </motion.div>
    );
};

export default Toast;