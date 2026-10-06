import React, { useState, useEffect, useRef } from 'react';
import { Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdvancedFilter = ({ config, value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const popoverRef = useRef(null);

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleSelect = (categoryId, optionValue) => {
        onChange({ ...value, [categoryId]: optionValue });
    };

    const handleReset = () => {
        const resetVal = {};
        config.forEach(c => {
            resetVal[c.id] = c.options.length > 0 ? c.options[0].value : '';
        });
        onChange(resetVal);
    };

    // Count how many filters are active (ignoring the default/first option for each category)
    const activeFilterCount = Object.values(value).filter((val, index) => {
        const categoryId = Object.keys(value)[index];
        const categoryConfig = config.find(c => c.id === categoryId);
        const defaultValue = categoryConfig?.options?.length > 0 ? categoryConfig.options[0].value : '';
        return val !== defaultValue && val !== '';
    }).length;

    return (
        <div className="relative" ref={popoverRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-semibold transition-all border ${
                    activeFilterCount > 0 
                    ? 'bg-theme-text-primary text-theme-bg-primary border-theme-text-primary' 
                    : 'bg-transparent text-theme-text-primary border-theme-border-primary/20 hover:border-theme-text-primary'
                }`}
            >
                <Filter className="w-4 h-4" />
                Filter
                {activeFilterCount > 0 && (
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-theme-bg-primary text-theme-text-primary text-[11px] ml-1">
                        {activeFilterCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }} // smooth apple-like spring
                        className="absolute left-0 top-full mt-3 w-[calc(100vw-40px)] sm:w-[480px] bg-theme-bg-primary border border-theme-border-primary/10 shadow-[0_24px_60px_rgba(0,0,0,0.12)] rounded-[24px] z-[100] overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-theme-border-primary/10">
                            <h3 className="text-2xl font-bold text-theme-text-primary tracking-tight">Filters</h3>
                            <button 
                                onClick={handleReset}
                                className="text-[15px] font-medium text-theme-text-muted hover:text-theme-text-primary transition-colors underline decoration-transparent hover:decoration-theme-text-primary underline-offset-4"
                            >
                                Reset filters
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-6 py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar">
                            {config.map(category => (
                                <div key={category.id} className="space-y-4">
                                    <h4 className="text-[14px] font-semibold text-theme-text-muted uppercase tracking-wider">{category.label}</h4>
                                    <div className="flex flex-wrap gap-2.5">
                                        {category.options.map(opt => {
                                            const isSelected = value[category.id] === opt.value;
                                            return (
                                                <button
                                                    key={opt.value}
                                                    onClick={() => handleSelect(category.id, opt.value)}
                                                    className={`px-5 py-2.5 rounded-full text-[15px] font-medium transition-all duration-200 ${
                                                        isSelected 
                                                        ? 'bg-theme-text-primary text-theme-bg-primary border-transparent shadow-sm' 
                                                        : 'bg-transparent text-theme-text-secondary border border-theme-border-primary/20 hover:border-theme-text-primary hover:text-theme-text-primary'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 border-t border-theme-border-primary/10 bg-theme-bg-primary flex items-center justify-end">
                            <button
                                onClick={() => setIsOpen(false)}
                                className="px-8 py-3 rounded-xl text-[16px] font-bold bg-theme-text-primary text-theme-bg-primary shadow-sm hover:opacity-90 transition-all active:scale-[0.98]"
                            >
                                Done
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdvancedFilter;
