import { useState, useEffect, useRef } from 'react';
import { SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdvancedFilter = ({ config = [], value = {}, onChange, title = 'Filters', align = 'left' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const popoverRef = useRef(null);

    // Close on outside click or Escape
    useEffect(() => {
        if (!isOpen) return;
        const handleClickOutside = (e) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen]);

    const handleSelect = (categoryId, optionValue) => {
        onChange({ ...value, [categoryId]: optionValue });
    };

    const handleReset = () => {
        const resetVal = { ...value };
        config.forEach(c => {
            resetVal[c.id] = c.options?.length > 0 ? c.options[0].value : '';
        });
        onChange(resetVal);
    };

    const activeLabels = config
        .map(category => {
            const currentVal = value[category.id];
            const defaultVal = category.options?.length > 0 ? category.options[0].value : '';
            if (currentVal === defaultVal || currentVal === '' || currentVal === undefined) return null;
            return category.options.find(opt => opt.value === currentVal)?.label || null;
        })
        .filter(Boolean);

    const activeFilterCount = activeLabels.length;
    const summaryText = activeFilterCount > 0 ? activeLabels.join(' · ') : 'Filters';
    const colCount = config.length;
    const panelWidthClass = colCount >= 3
        ? 'w-[min(640px,calc(100vw-2rem))] sm:max-w-[calc(100vw-7.5rem)]'
        : colCount === 2
            ? 'w-[min(460px,calc(100vw-2rem))] sm:max-w-[calc(100vw-7.5rem)]'
            : 'w-[min(280px,calc(100vw-2rem))]';
    const gridClass = colCount >= 3
        ? 'grid grid-cols-1 sm:grid-cols-3 gap-2'
        : colCount === 2
            ? 'grid grid-cols-1 sm:grid-cols-2 gap-2'
            : 'grid grid-cols-1 gap-2';

    return (
        <div className="relative" ref={popoverRef}>
            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                className="h-11 px-4 rounded-2xl bg-[#15161a] hover:bg-[#1c1e24] text-sm font-semibold text-zinc-200 hover:text-white inline-flex items-center justify-between gap-2.5 transition-colors cursor-pointer max-w-[260px] sm:max-w-[300px]"
            >
                <span className="inline-flex items-center gap-2 min-w-0">
                    <SlidersHorizontal size={15} className="shrink-0 text-zinc-400" />
                    <span className="truncate">{summaryText}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                    {activeFilterCount > 0 && (
                        <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-white text-black text-[10px] font-bold inline-flex items-center justify-center leading-none">
                            {activeFilterCount}
                        </span>
                    )}
                    <ChevronDown
                        size={15}
                        className={`text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                </span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="menu"
                        aria-label={title}
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} top-full mt-2 z-50 ${panelWidthClass} rounded-2xl bg-[#15161a] shadow-[0_20px_56px_rgba(0,0,0,0.78)] p-2.5 overflow-hidden`}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-2 py-1.5 mb-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                                {title}
                            </span>
                            {activeFilterCount > 0 && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="text-[11px] font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>

                        {/* Body — Parallel Category Columns */}
                        <div className={`max-h-[70vh] overflow-y-auto scrollbar-none custom-scrollbar ${gridClass}`}>
                            {config.map((category) => (
                                <div key={category.id} className="min-w-0 rounded-xl bg-white/[0.025] p-1.5">
                                    <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                                        {category.label}
                                    </div>
                                    <div className="space-y-0.5 max-h-[260px] overflow-y-auto scrollbar-none custom-scrollbar">
                                        {category.options.map(opt => {
                                            const isSelected = value[category.id] === opt.value;
                                            return (
                                                <button
                                                    key={String(opt.value || 'all')}
                                                    type="button"
                                                    role="menuitemradio"
                                                    aria-checked={isSelected}
                                                    onClick={() => handleSelect(category.id, opt.value)}
                                                    className={`w-full text-left px-3 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-white/[0.1] text-white font-semibold'
                                                            : 'text-zinc-300 hover:text-white hover:bg-white/[0.05] font-medium'
                                                    }`}
                                                >
                                                    <span className="truncate">{opt.label}</span>
                                                    {isSelected && <Check size={14} className="shrink-0 text-white" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdvancedFilter;
