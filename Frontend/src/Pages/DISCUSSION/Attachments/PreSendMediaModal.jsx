import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Crop, Type, Pen, Send, Smile, File as FileIcon, Play, Volume2, VolumeX } from 'lucide-react';
import ImageCropperModal from './ImageCropperModal';
import ImageTextEditorModal from './ImageTextEditorModal';
import EmojiTab from '../EmojiTab';

const PreSendMediaModal = ({ files: initialFiles = [], onClose, onSend }) => {
    const [files, setFiles] = useState(initialFiles);
    const [selectedId, setSelectedId] = useState(files[0]?.id);
    const [caption, setCaption] = useState("");
    const [showCropper, setShowCropper] = useState(false);
    const [showTextEditor, setShowTextEditor] = useState(false);
    const [emojiTab, setEmojiTab] = useState(false);
    const thumbnailRefs = useRef({});
    
    // Video state
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [duration, setDuration] = useState(0);

    const selectedFile = files.find(f => f.id === selectedId) || files[0];
    
    const isImage = selectedFile?.file?.type?.startsWith('image/');
    const isVideo = selectedFile?.file?.type?.startsWith('video/');
    const isMedia = isImage || isVideo;

    const formatBytes = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !showCropper && !showTextEditor) {
                onClose();
                return;
            }
            
            // Ignore arrow keys if user is typing in an input or textarea
            if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
                return;
            }

            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                const currentIndex = files.findIndex(f => f.id === selectedId);
                if (currentIndex === -1) return;

                if (e.key === 'ArrowLeft' && currentIndex > 0) {
                    setSelectedId(files[currentIndex - 1].id);
                } else if (e.key === 'ArrowRight' && currentIndex < files.length - 1) {
                    setSelectedId(files[currentIndex + 1].id);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, showCropper, showTextEditor, files, selectedId]);

    useEffect(() => {
        if (selectedId && thumbnailRefs.current[selectedId]) {
            thumbnailRefs.current[selectedId].scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
        
        // Reset video state when selection changes
        setIsPlaying(false);
    }, [selectedId, files.length]);

    const handleSendSubmit = (currentCaption) => {
        onSend(currentCaption.trim(), files);
    };

    if (files.length === 0) return null;

    return createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9999] bg-[#000000] flex flex-col justify-between"
            >
                {/* Top Navbar */}
                <div className="flex items-center justify-between p-4 px-6 relative z-10 bg-gradient-to-b from-black/80 to-transparent min-h-[72px]">
                    <button 
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-theme-text-primary transition-colors absolute left-6"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="flex-1 flex justify-center items-center px-16">
                        <span className="text-theme-text-primary text-sm font-semibold truncate max-w-md">
                            {selectedFile.file.name}
                        </span>
                    </div>

                    {isMedia && (
                        <div className="flex items-center gap-4 absolute right-6">
                            <button className="w-10 h-10 rounded-full bg-theme-border-primary/5 hover:bg-white/10 flex items-center justify-center text-theme-text-primary transition-colors" title="HD Quality">
                                <span className="text-xs font-bold">HD</span>
                            </button>
                            {isImage && (
                                <button 
                                    onClick={() => setShowCropper(true)}
                                    className="w-10 h-10 rounded-full bg-theme-border-primary/5 hover:bg-white/10 flex items-center justify-center text-theme-text-primary transition-colors" title="Crop">
                                    <Crop className="w-4 h-4" />
                                </button>
                            )}
                            <button className="w-10 h-10 rounded-full bg-theme-border-primary/5 hover:bg-white/10 flex items-center justify-center text-theme-text-primary transition-colors" title="Stickers">
                                <Smile className="w-4 h-4" />
                            </button>
                            {isImage && (
                                <button 
                                    onClick={() => setShowTextEditor(true)}
                                    className="w-10 h-10 rounded-full bg-theme-border-primary/5 hover:bg-white/10 flex items-center justify-center text-theme-text-primary transition-colors" title="Text">
                                    <Type className="w-4 h-4" />
                                </button>
                            )}
                            {isImage && (
                                <button className="w-10 h-10 rounded-full bg-theme-border-primary/5 hover:bg-white/10 flex items-center justify-center text-theme-text-primary transition-colors" title="Draw">
                                    <Pen className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Central Viewer */}
                <div className="flex-1 w-full flex items-center justify-center p-8 overflow-hidden relative">
                    <motion.div
                        key={selectedFile.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                        className="w-full h-full flex items-center justify-center"
                    >
                        {isImage ? (
                            <img 
                                src={selectedFile.previewUrl} 
                                alt="Preview" 
                                className="max-w-full max-h-full object-contain drop-shadow-2xl"
                            />
                        ) : isVideo ? (
                            <div className="relative w-full h-full flex flex-col items-center justify-center pt-10">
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
                                        <span>{Math.floor(duration / 60)}:{(Math.floor(duration % 60)).toString().padStart(2, '0')} • {formatBytes(selectedFile.file.size)}</span>
                                    </div>
                                </div>

                                {/* Video Element */}
                                <video 
                                    ref={videoRef}
                                    src={selectedFile.previewUrl} 
                                    className="max-w-full max-h-full object-contain rounded-xl cursor-pointer"
                                    onClick={() => {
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
                            <div className="flex flex-col items-center justify-center p-8">
                                <div className="w-32 h-32 bg-white/10 rounded-3xl flex items-center justify-center mb-6 shadow-xl border border-white/5">
                                    <FileIcon className="w-16 h-16 text-theme-text-primary/80" />
                                </div>
                                <span className="text-theme-text-primary/60 text-sm font-medium">
                                    {selectedFile.file.type || 'Document'} - {formatBytes(selectedFile.file.size)}
                                </span>
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* Bottom Bar (Caption & Send) */}
                <div className="w-full bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col items-center pb-6 pt-10 px-6 gap-6">
                    
                    {/* Thumbnail Strip (if multiple) */}
                    {files.length > 1 && (
                        <div className="flex items-center justify-start sm:justify-center gap-3 overflow-x-auto w-full max-w-full scrollbar-none px-4 py-2">
                            {files.map(f => (
                                <div 
                                    key={f.id}
                                    ref={el => thumbnailRefs.current[f.id] = el}
                                    onClick={() => setSelectedId(f.id)}
                                    className={`flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden cursor-pointer border-2 transition-all duration-200 ${
                                        f.id === selectedId 
                                            ? 'border-[#00A884] opacity-100 scale-110' 
                                            : 'border-transparent opacity-50 hover:opacity-100 hover:scale-105'
                                    }`}
                                >
                                    {f.file.type.startsWith('image/') ? (
                                        <img src={f.previewUrl} className="w-full h-full object-cover" alt="thumbnail" />
                                    ) : (
                                        <div className="w-full h-full bg-theme-bg-overlay flex items-center justify-center text-theme-text-primary">
                                            <span className="text-[8px] font-black">VIDEO</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="w-full flex items-end justify-center relative px-2 sm:px-6">
                        
                        <div className="absolute left-0 bottom-2">
                            <div className="px-4 py-1.5 bg-[#212121]/80 backdrop-blur-md rounded-full border border-theme-border-primary/10">
                                <span className="text-xs text-theme-text-primary font-medium">You</span>
                            </div>
                        </div>

                        <div className="w-full max-w-xl flex items-center px-4 py-2 bg-[#212121]/80 backdrop-blur-md rounded-full border border-theme-border-primary/10 shadow-xl mb-1">
                            <textarea 
                                value={caption}
                                onChange={(e) => setCaption(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendSubmit(e.target.value);
                                    }
                                }}
                                placeholder="Add a caption..."
                                className="flex-1 bg-transparent text-theme-text-primary placeholder:text-theme-text-disabled py-1.5 outline-none text-sm font-medium resize-none min-h-[20px] max-h-32 overflow-y-auto scrollbar-none"
                                rows={1}
                                autoFocus
                            />
                            <button 
                                onClick={() => setEmojiTab(!emojiTab)}
                                className="p-1 ml-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                            >
                                <Smile className="w-5 h-5" />
                            </button>
                        </div>
                        
                        {emojiTab && (
                            <>
                                <div onClick={() => setEmojiTab(false)} className="absolute z-30 inset-0 w-full h-full bg-transparent fixed" />
                                <EmojiTab setEmojiTab={setEmojiTab} setText={setCaption} replyHandeler={{isOpen: false}} />
                            </>
                        )}

                        <div className="absolute right-0 bottom-1 z-40">
                            <button 
                                onClick={() => handleSendSubmit(caption)}
                                className="w-[50px] h-[50px] rounded-full bg-white hover:bg-gray-200 flex items-center justify-center text-black shadow-xl hover:scale-105 active:scale-95 transition-all"
                            >
                                <Send className="w-5 h-5 ml-1" />
                            </button>
                        </div>
                    </div>

                </div>
            </motion.div>
            
            {showCropper && selectedFile && (
                <ImageCropperModal 
                    fileObj={selectedFile}
                    onClose={() => setShowCropper(false)}
                    onDone={(updatedFile) => {
                        setFiles(prev => prev.map(f => f.id === updatedFile.id ? updatedFile : f));
                        setShowCropper(false);
                    }}
                />
            )}

            {showTextEditor && selectedFile && (
                <ImageTextEditorModal 
                    fileObj={selectedFile}
                    onClose={() => setShowTextEditor(false)}
                    onDone={(updatedFile) => {
                        setFiles(prev => prev.map(f => f.id === updatedFile.id ? updatedFile : f));
                        setShowTextEditor(false);
                    }}
                />
            )}
        </AnimatePresence>,
        document.body
    );
};

export default PreSendMediaModal;
