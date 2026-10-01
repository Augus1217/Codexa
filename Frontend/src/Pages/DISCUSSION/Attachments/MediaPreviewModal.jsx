import React, { useEffect, useState, useRef } from 'react';
import { X, Download, ZoomIn, ZoomOut, Play, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

const MediaPreviewModal = ({ item, allMedia = [], onClose, onSelect }) => {
    const [scale, setScale] = useState(1);
    
    // Video state
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [duration, setDuration] = useState(0);

    // Reset scale and video state when item changes
    useEffect(() => {
        setScale(1);
        setIsPlaying(false);
    }, [item]);

    const formatBytes = (bytes) => {
        if (!bytes || bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!item) return null;

    const isImage = item.mimeType?.startsWith('image/');
    const isVideo = item.mimeType?.startsWith('video/');
    
    return createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-theme-bg-primary/90 backdrop-blur-sm"
                onClick={onClose}
            >
                {/* Toolbar */}
                <div className="absolute top-4 left-4 bg-[#212121]/80 backdrop-blur-md px-4 py-2 rounded-full border border-theme-border-primary/10 z-50">
                    <span className="text-theme-text-primary text-sm font-semibold truncate max-w-[200px] sm:max-w-md block">
                        {item.originalName}
                    </span>
                </div>

                <div 
                    className="absolute top-4 right-4 flex items-center gap-4 bg-[#212121]/80 backdrop-blur-md px-4 py-2 rounded-full border border-theme-border-primary/10 z-50"
                    onClick={(e) => e.stopPropagation()}
                >
                    <a 
                        href={item.storageUrl} 
                        download={item.originalName}
                        target="_blank"
                        rel="noreferrer"
                        className="text-theme-text-primary/70 hover:text-theme-text-primary transition-colors"
                        title="Download"
                    >
                        <Download size={20} />
                    </a>
                    
                    {isImage && (
                        <>
                            <div className="w-px h-5 bg-white/20"></div>
                            <button 
                                onClick={() => setScale(s => Math.max(0.5, s - 0.25))}
                                className="text-theme-text-primary/70 hover:text-theme-text-primary transition-colors"
                            >
                                <ZoomOut size={20} />
                            </button>
                            <span className="text-xs font-mono text-theme-text-primary/50 w-12 text-center">
                                {Math.round(scale * 100)}%
                            </span>
                            <button 
                                onClick={() => setScale(s => Math.min(3, s + 0.25))}
                                className="text-theme-text-primary/70 hover:text-theme-text-primary transition-colors"
                            >
                                <ZoomIn size={20} />
                            </button>
                        </>
                    )}
                    
                    <div className="w-px h-5 bg-white/20"></div>
                    <button 
                        onClick={onClose}
                        className="text-theme-text-primary/70 hover:text-theme-text-primary hover:bg-white/10 p-1 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div 
                    className="w-full h-[calc(100%-100px)] p-12 flex flex-col items-center justify-center overflow-hidden"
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
                    ) : isVideo ? (
                        <div className="relative w-full h-full flex flex-col items-center justify-center pt-10 pb-8">
                            {/* Video Trimmer Mockup (Top Bar) */}
                            <div className="absolute top-0 left-0 w-full px-4 pt-2">
                                <div className="w-full h-12 bg-theme-bg-overlay/80 rounded-md border-2 border-white flex items-center relative overflow-hidden backdrop-blur-md">
                                    <div className="absolute left-0 top-0 bottom-0 w-2 bg-white flex items-center justify-center rounded-l-sm cursor-col-resize z-10">
                                        <div className="w-0.5 h-4 bg-theme-bg-primary/50 rounded-full" />
                                    </div>
                                    <div className="w-full h-full flex overflow-hidden opacity-50 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20" />
                                    <div className="absolute right-0 top-0 bottom-0 w-2 bg-white flex items-center justify-center rounded-r-sm cursor-col-resize z-10">
                                        <div className="w-0.5 h-4 bg-theme-bg-primary/50 rounded-full" />
                                    </div>
                                </div>
                            </div>

                            {/* Video Info Overlays */}
                            <div className="absolute top-16 left-4 flex items-center gap-2 z-20">
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (videoRef.current) {
                                            videoRef.current.muted = !isMuted;
                                            setIsMuted(!isMuted);
                                        }
                                    }}
                                    className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-theme-text-primary hover:bg-white/30 transition-colors"
                                >
                                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                </button>
                                <div className="px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-theme-text-primary text-xs font-semibold flex items-center shadow-sm">
                                    <span>{Math.floor(duration / 60)}:{(Math.floor(duration % 60)).toString().padStart(2, '0')} {item.size ? `• ${formatBytes(item.size)}` : ''}</span>
                                </div>
                            </div>

                            {/* Video Element */}
                            <video 
                                ref={videoRef}
                                src={item.storageUrl} 
                                className="max-w-full max-h-full object-contain rounded-xl cursor-pointer"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (videoRef.current) {
                                        if (isPlaying) videoRef.current.pause();
                                        else videoRef.current.play();
                                        setIsPlaying(!isPlaying);
                                    }
                                }}
                                onPlay={() => setIsPlaying(true)}
                                onPause={() => setIsPlaying(false)}
                                onLoadedMetadata={(e) => setDuration(e.target.duration)}
                                muted={isMuted}
                                playsInline
                                loop
                            />

                            {/* Central Play Button */}
                            {!isPlaying && (
                                <button 
                                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-black shadow-xl hover:scale-110 transition-transform pointer-events-none"
                                >
                                    <Play className="w-8 h-8 ml-1" />
                                </button>
                            )}
                        </div>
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
                {/* Bottom Strip */}
                {allMedia && allMedia.length > 1 && (
                    <div 
                        className="absolute bottom-0 w-full h-[100px] bg-theme-bg-primary/60 backdrop-blur-md border-t border-theme-border-primary/10 flex items-center px-6 overflow-x-auto gap-3 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent pb-2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {allMedia.map((mediaItem) => (
                            <div 
                                key={mediaItem._id || mediaItem.id}
                                onClick={() => onSelect && onSelect(mediaItem)}
                                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 transition-all duration-200 ${
                                    (item._id && mediaItem._id === item._id) || (item.id && mediaItem.id === item.id)
                                        ? 'border-green-500 scale-105 opacity-100'
                                        : 'border-transparent opacity-50 hover:opacity-100 hover:scale-105'
                                }`}
                            >
                                {mediaItem.mimeType?.startsWith('image/') ? (
                                    <img 
                                        src={mediaItem.storageUrl || mediaItem.previewUrl} 
                                        alt={mediaItem.originalName}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-theme-bg-overlay flex items-center justify-center">
                                        <span className="text-theme-text-primary text-[10px] font-bold">VIDEO</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};

export default MediaPreviewModal;
