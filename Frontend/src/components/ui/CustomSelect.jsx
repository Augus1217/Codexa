import React, { useState, useRef, useEffect, Children } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CustomSelect = ({ value, onChange, children, className, required, id, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const buttonRef = useRef(null);
    const [menuWidth, setMenuWidth] = useState('100%');

    // Extract options from children
    const options = Children.toArray(children).map(child => {
        if (child.type === 'option') {
            return {
                value: child.props.value,
                label: child.props.children,
                disabled: child.props.disabled,
                className: child.props.className
            };
        }
        return null;
    }).filter(Boolean);

    const selectedOption = options.find(opt => opt.value === value) || options[0];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Update menu width to precisely match button width
    useEffect(() => {
        if (isOpen && buttonRef.current) {
            setMenuWidth(`${buttonRef.current.offsetWidth}px`);
        }
    }, [isOpen]);

    const handleSelect = (option) => {
        if (option.disabled) return;
        
        // Simulate event object for onChange
        if (onChange) {
            onChange({ target: { value: option.value } });
        }
        setIsOpen(false);
    };

    return (
        <div className="relative inline-block w-full" ref={containerRef} id={id}>
            <button
                ref={buttonRef}
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`flex items-center justify-between text-left ${className || 'w-full bg-theme-bg-primary border border-white/[0.1] rounded-xl px-4 py-2.5 text-sm text-theme-text-primary'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} focus:outline-none`}
            >
                <span className={selectedOption?.disabled ? "text-theme-text-disabled truncate" : "truncate"}>
                    {selectedOption?.label || '-- Select --'}
                </span>
                <ChevronDown className={`w-4 h-4 shrink-0 text-theme-text-muted transition-transform duration-200 ml-2 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.15 }}
                        style={{ width: menuWidth }}
                        className="absolute z-50 mt-1 bg-[#0a0a0a] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden left-0"
                    >
                        {/* Custom thin scrollbar */}
                        <div className="max-h-60 overflow-y-auto scrollbar-none custom-scrollbar" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>
                            {options.map((option, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={option.disabled}
                                    onClick={() => handleSelect(option)}
                                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors
                                        ${option.disabled ? 'text-zinc-600 cursor-not-allowed bg-[#050505]' : 'text-theme-text-secondary hover:text-theme-text-primary hover:bg-white/[0.05] cursor-pointer'}
                                        ${String(option.value) === String(value) ? 'font-bold text-theme-text-primary bg-white/[0.02]' : ''}
                                    `}
                                >
                                    <span className="truncate">{option.label}</span>
                                    {String(option.value) === String(value) && !option.disabled && (
                                        <Check className="w-4 h-4 shrink-0 text-theme-text-primary" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Native hidden select for form validation if required */}
            <select
                className="hidden"
                value={value}
                required={required}
                onChange={() => {}}
                name={id}
            >
                {children}
            </select>
        </div>
    );
};

export default CustomSelect;
