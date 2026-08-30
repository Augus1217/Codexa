import React, { useEffect, useState } from 'react';
import { X, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MediaPreviewModal = ({ item, onClose }) => {
    const [scale, setScale] = useState(1);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!item) return null;

    const isImage = item.mimeType.startsWith('image/');
    
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
                onClick={onClose}
            >
                {/* Toolbar */}
                <div 
                    className="absolute top-4 right-4 flex items-center gap-4 bg-[#212121]/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10"
                    onClick={(e) => e.stopPropagation()}
                >
                    <a 
                        href={item.storageUrl} 
                        download={item.originalName}
                        target="_blank"
                        rel="noreferrer"
                        className="text-white/70 hover:text-white transition-colors"
                        title="Download"
                    >
                        <Download size={20} />
                    </a>
                    
                    {isImage && (
                        <>
                            <div className="w-px h-5 bg-white/20"></div>
                            <button 
                                onClick={() => setScale(s => Math.max(0.5, s - 0.25))}
                                className="text-white/70 hover:text-white transition-colors"
                            >
                                <ZoomOut size={20} />
                            </button>
                            <span className="text-xs font-mono text-white/50 w-12 text-center">
                                {Math.round(scale * 100)}%
                            </span>
                            <button 
                                onClick={() => setScale(s => Math.min(3, s + 0.25))}
                                className="text-white/70 hover:text-white transition-colors"
                            >
                                <ZoomIn size={20} />
                            </button>
                        </>
                    )}
                    
                    <div className="w-px h-5 bg-white/20"></div>
                    <button 
                        onClick={onClose}
                        className="text-white/70 hover:text-white hover:bg-white/10 p-1 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div 
                    className="w-full h-full p-12 flex flex-col items-center justify-center overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    {isImage ? (
                        <motion.img
                            src={item.storageUrl}
                            alt={item.originalName}
                            style={{ scale }}
                            className="max-w-full max-h-full object-contain select-none cursor-grab active:cursor-grabbing"
                            drag
                            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                            dragElastic={0.2}
                        />
                    ) : (
                        <div className="w-full h-full max-w-5xl bg-white rounded-xl overflow-hidden flex flex-col">
                            <div className="bg-zinc-100 px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
                                <span className="font-medium text-zinc-800 text-sm">{item.originalName}</span>
                            </div>
                            <iframe 
                                src={item.storageUrl} 
                                title={item.originalName}
                                className="w-full flex-1 bg-zinc-50"
                            />
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default MediaPreviewModal;
