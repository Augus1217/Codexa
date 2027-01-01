import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload } from 'lucide-react';
import { parseEnvContent } from './utils/envParser';

const AddFromEnvModal = ({ isOpen, onClose, onProcess }) => {
    const [envContent, setEnvContent] = useState('');
    const fileInputRef = useRef(null);

    if (!isOpen) return null;

    const handleAdd = () => {
        if (!envContent.trim()) return;
        const parsed = parseEnvContent(envContent);
        onProcess(parsed);
        setEnvContent('');
        onClose();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setEnvContent(event.target.result);
            };
            reader.readAsText(file);
        }
        e.target.value = null; // Reset input
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#222] shadow-2xl flex flex-col max-h-[85vh]"
                    >
                        <div className="flex items-start justify-between p-6 border-b border-[#222] shrink-0">
                            <div>
                                <h3 className="text-[22px] font-medium text-[#f1f1f1]">Add from .env</h3>
                                <p className="text-[15px] text-[#888] mt-2">
                                    Paste your .env contents to add multiple environment variables at once. Read the <a href="#" className="text-[#3291FF] hover:underline">docs</a> for correct syntax.
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-[#888] hover:text-[#f1f1f1] transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto scrollbar-none custom-scrollbar flex-1 flex flex-col">
                            <div className="relative flex-1 min-h-[250px] border border-[#333] rounded-md overflow-hidden bg-black focus-within:border-[#888] transition-colors">
                                <textarea
                                    value={envContent}
                                    onChange={(e) => setEnvContent(e.target.value)}
                                    placeholder={`KEY_1=VALUE_1\nKEY_2=VALUE_2\nKEY_3=VALUE_3`}
                                    className="w-full h-full min-h-[250px] bg-transparent text-[#f1f1f1] text-[13px] font-mono p-4 resize-none focus:outline-none custom-scrollbar"
                                />
                                <div className="absolute bottom-4 right-4">
                                    <input 
                                        type="file" 
                                        accept=".env,text/plain" 
                                        className="hidden" 
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                    />
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex items-center gap-2 text-[#3291FF] hover:text-[#e4e4e7] text-sm font-medium transition-colors"
                                    >
                                        Choose a file <Upload className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-[#222] flex justify-start gap-3 shrink-0 bg-[#0a0a0a]">
                            <button
                                onClick={handleAdd}
                                disabled={!envContent.trim()}
                                className="px-4 py-2 text-sm font-medium text-black bg-[#f1f1f1] disabled:bg-[#333] disabled:text-[#888] disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                            >
                                Add variables <span className="text-xs opacity-60">⌘ ↵</span>
                            </button>
                            <button
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-[#f1f1f1] border border-[#333] hover:bg-[#111] transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default AddFromEnvModal;
