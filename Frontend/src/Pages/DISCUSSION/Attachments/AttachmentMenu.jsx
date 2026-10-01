import React, { useRef, useEffect } from 'react';
import { Image as ImageIcon, FileText, FileCode2, Paperclip } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AttachmentMenu = ({ isOpen, onClose, onSelectType }) => {
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                ref={menuRef}
                className="absolute bottom-[120%] left-0 w-56 bg-[#212121] rounded-2xl shadow-2xl border border-theme-border-primary/10 overflow-hidden z-50 flex flex-col py-2"
            >
                <div className="px-4 py-2 text-xs font-semibold text-theme-text-disabled uppercase tracking-wider">
                    Attach File
                </div>
                
                <button 
                    onClick={() => onSelectType('media')}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-theme-border-primary/5 transition-colors text-left"
                >
                    <div className="bg-blue-500/20 p-2 rounded-xl text-blue-400">
                        <ImageIcon size={20} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-theme-text-primary">Photos & Videos</p>
                    </div>
                </button>

                <button 
                    onClick={() => onSelectType('document')}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-theme-border-primary/5 transition-colors text-left"
                >
                    <div className="bg-emerald-500/20 p-2 rounded-xl text-emerald-400">
                        <FileText size={20} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-theme-text-primary">Document</p>
                        <p className="text-[10px] text-theme-text-disabled">PDF, Word, Excel, PPT</p>
                    </div>
                </button>

                <button 
                    onClick={() => onSelectType('code')}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-theme-border-primary/5 transition-colors text-left"
                >
                    <div className="bg-amber-500/20 p-2 rounded-xl text-amber-400">
                        <FileCode2 size={20} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-theme-text-primary">Code & Text</p>
                    </div>
                </button>
                
                <button 
                    onClick={() => onSelectType('all')}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-theme-border-primary/5 transition-colors text-left"
                >
                    <div className="bg-purple-500/20 p-2 rounded-xl text-purple-400">
                        <Paperclip size={20} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-theme-text-primary">All Files</p>
                    </div>
                </button>

            </motion.div>
        </AnimatePresence>
    );
};

export default AttachmentMenu;
