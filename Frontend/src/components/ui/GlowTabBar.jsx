import React, { useId } from 'react';
import { motion } from 'framer-motion';

/**
 * Reusable monochrome tab bar inspired by the Team section header.
 * Renders a crisp white active underline with a strictly upward-only
 * stage-light reflection (zero glow bleeds below the bar).
 */
const GlowTabBar = ({
    tabs = [],
    activeTab,
    onChange,
    layoutId,
    className = '',
    rightContent = null,
    withBorder = true,
    tabClassName = '',
}) => {
    const autoId = useId();
    const resolvedLayoutId = layoutId || `glow-tab-${autoId}`;

    return (
        <div
            className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${
                withBorder ? 'border-b border-white/[0.08]' : ''
            } ${className}`}
        >
            <div
                role="tablist"
                className="flex items-center gap-6 overflow-x-auto scrollbar-none relative"
            >
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => onChange?.(tab.id)}
                            className={`relative pb-3 pt-2 text-sm font-medium transition-colors duration-200 whitespace-nowrap flex items-center gap-2 cursor-pointer shrink-0 ${
                                isActive
                                    ? 'text-white'
                                    : 'text-zinc-500 hover:text-zinc-300'
                            } ${tabClassName}`}
                        >
                            {Icon && <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />}
                            <span className="relative z-10">{tab.label}</span>

                            {isActive && (
                                <motion.span
                                    layoutId={resolvedLayoutId}
                                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-0 z-0"
                                >
                                    {/* Subtle upward radial light reflection — melts cleanly on left/right/top */}
                                    <span
                                        className="block absolute bottom-[1px] inset-x-0 h-7 pointer-events-none"
                                        style={{
                                            clipPath: 'inset(0 0 0 0)',
                                            background:
                                                'radial-gradient(58% 100% at 50% 100%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 48%, rgba(255,255,255,0) 82%)',
                                        }}
                                    />
                                    {/* Tight feathered upward sheen right above the white bar */}
                                    <span
                                        className="block absolute bottom-[1.5px] inset-x-1 h-2.5 pointer-events-none"
                                        style={{
                                            background:
                                                'radial-gradient(55% 100% at 50% 100%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 100%)',
                                        }}
                                    />
                                    {/* Crisp white base bar */}
                                    <span className="block absolute bottom-0 inset-x-0 h-[2px] rounded-t-full bg-white" />
                                </motion.span>
                            )}
                        </button>
                    );
                })}
            </div>

            {rightContent && (
                <div className="flex items-center gap-2 pb-2 sm:pb-2.5 shrink-0">
                    {rightContent}
                </div>
            )}
        </div>
    );
};

export default GlowTabBar;
