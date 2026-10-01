import React from 'react';
import { X, File, ImageIcon, Film, FileText, Music, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) return <ImageIcon size={20} className="text-blue-400" />;
    if (file.type.startsWith('video/')) return <Film size={20} className="text-purple-400" />;
    if (file.type.startsWith('audio/')) return <Music size={20} className="text-yellow-400" />;
    if (file.type.includes('pdf') || file.type.includes('document') || file.type.includes('text')) 
        return <FileText size={20} className="text-emerald-400" />;
    return <File size={20} className="text-theme-text-muted" />;
};

const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const AttachmentTray = ({ pendingFiles, onRemoveFile }) => {
    if (!pendingFiles || pendingFiles.length === 0) return null;

    return (
        <div className="w-full flex gap-2 p-2 px-4 overflow-x-auto scrollbar-none border-b border-white/5 mb-2">
            <AnimatePresence>
                {pendingFiles.map((fileObj, idx) => (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        key={fileObj.id || idx}
                        className="relative flex-shrink-0 w-48 h-16 bg-[#2a2a2a] rounded-xl flex items-center p-2 gap-3 border border-theme-border-primary/10 group"
                    >
                        {/* Remove Button */}
                        <button
                            onClick={() => onRemoveFile(fileObj.id)}
                            className="absolute -top-2 -right-2 bg-red-500 text-theme-text-primary p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:scale-110"
                        >
                            <X size={12} strokeWidth={3} />
                        </button>

                        {/* Icon */}
                        <div className="w-10 h-10 rounded-lg bg-theme-bg-primary/40 flex items-center justify-center flex-shrink-0">
                            {fileObj.previewUrl && fileObj.file.type.startsWith('image/') ? (
                                <img src={fileObj.previewUrl} alt="preview" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                                getFileIcon(fileObj.file)
                            )}
                        </div>

                        {/* Details */}
                        <div className="flex flex-col flex-1 overflow-hidden">
                            <span className="text-xs text-theme-text-primary font-medium truncate">
                                {fileObj.file.name}
                            </span>
                            <span className="text-[10px] text-theme-text-muted font-mono">
                                {formatSize(fileObj.file.size)}
                            </span>
                        </div>

                        {/* Progress Overlay */}
                        {fileObj.status === 'UPLOADING' && (
                            <div className="absolute inset-0 bg-theme-bg-primary/60 rounded-xl flex items-center justify-center backdrop-blur-[1px]">
                                <Loader2 size={24} className="text-blue-500 animate-spin" />
                            </div>
                        )}
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default AttachmentTray;
