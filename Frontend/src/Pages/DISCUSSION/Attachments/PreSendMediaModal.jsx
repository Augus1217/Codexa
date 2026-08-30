import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Crop, Type, Pen, Send, Smile, Image as ImageIcon } from 'lucide-react';
import ImageCropperModal from './ImageCropperModal';
import ImageTextEditorModal from './ImageTextEditorModal';

const PreSendMediaModal = ({ files: initialFiles = [], onClose, onSend }) => {
    const [files, setFiles] = useState(initialFiles);
    const [selectedId, setSelectedId] = useState(files[0]?.id);
    const [caption, setCaption] = useState("");
    const [showCropper, setShowCropper] = useState(false);
    const [showTextEditor, setShowTextEditor] = useState(false);

    const selectedFile = files.find(f => f.id === selectedId) || files[0];

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !showCropper && !showTextEditor) onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, showCropper, showTextEditor]);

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
                <div className="flex items-center justify-between p-4 px-6 relative z-10 bg-gradient-to-b from-black/80 to-transparent">
                    <button 
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-4">
                        <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors" title="HD Quality">
                            <span className="text-xs font-bold">HD</span>
                        </button>
                        <button 
                            onClick={() => setShowCropper(true)}
                            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors" title="Crop">
                            <Crop className="w-4 h-4" />
                        </button>
                        <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors" title="Stickers">
                            <Smile className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => setShowTextEditor(true)}
                            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors" title="Text">
                            <Type className="w-4 h-4" />
                        </button>
                        <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors" title="Draw">
                            <Pen className="w-4 h-4" />
                        </button>
                    </div>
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
                        {selectedFile.file.type.startsWith('image/') ? (
                            <img 
                                src={selectedFile.previewUrl} 
                                alt="Preview" 
                                className="max-w-full max-h-full object-contain drop-shadow-2xl"
                            />
                        ) : (
                            <video 
                                src={selectedFile.previewUrl} 
                                controls 
                                className="max-w-full max-h-full object-contain rounded-xl"
                            />
                        )}
                    </motion.div>
                </div>

                {/* Bottom Bar (Caption & Send) */}
                <div className="w-full bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col items-center pb-6 pt-10 px-6 gap-6">
                    
                    {/* Thumbnail Strip (if multiple) */}
                    {files.length > 1 && (
                        <div className="flex items-center justify-center gap-3 overflow-x-auto max-w-full scrollbar-none px-4">
                            {files.map(f => (
                                <div 
                                    key={f.id}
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
                                        <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-white">
                                            <span className="text-[8px] font-black">VIDEO</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="w-full max-w-3xl flex items-end gap-3 relative">
                        <div className="flex-1 bg-[#212121]/80 backdrop-blur-md rounded-3xl flex items-center px-4 py-2 border border-white/10 focus-within:border-white/30 transition-colors shadow-xl">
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
                                className="w-full bg-transparent text-white placeholder:text-zinc-500 py-2 outline-none text-sm font-medium resize-none min-h-[20px] max-h-32 overflow-y-auto"
                                rows={1}
                                autoFocus
                            />
                            <button className="p-2 text-zinc-400 hover:text-white transition-colors">
                                <Smile className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <button 
                            onClick={() => handleSendSubmit(caption)}
                            className="flex-shrink-0 px-6 py-3 rounded-xl bg-white hover:bg-zinc-200 flex items-center justify-center text-black shadow-xl hover:scale-105 active:scale-95 transition-all border border-transparent font-semibold text-sm sm:text-base"
                        >
                            <span className="mr-2">Send</span>
                            <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                    </div>

                    <div className="absolute bottom-6 left-6 flex items-center justify-center px-4 py-1.5 bg-[#212121]/80 backdrop-blur-md rounded-full border border-white/10">
                        <span className="text-xs text-white font-medium">You</span>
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
