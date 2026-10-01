import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import burnTextToImage from '../../../utils/burnTextToImage';

const ImageTextEditorModal = ({ fileObj, onClose, onDone }) => {
    const [text, setText] = useState('');
    // Color is tracked by hue (0-360)
    const [hue, setHue] = useState(0);
    const [isTyping, setIsTyping] = useState(true);
    
    // Derived color for applying to text
    const color = `hsl(${hue}, 100%, 50%)`;
    
    // Position of the text in pixels relative to the image container
    const [position, setPosition] = useState({ x: 0, y: 0 });
    
    const containerRef = useRef(null);
    const imageRef = useRef(null);
    const inputRef = useRef(null);

    // Focus input on mount if typing
    useEffect(() => {
        if (isTyping && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isTyping]);

    const handleConfirm = async () => {
        if (!text.trim()) {
            onClose();
            return;
        }

        if (!imageRef.current || !containerRef.current) return;

        // Calculate natural rendered image bounds
        const imgRect = imageRef.current.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();

        // Calculate text center point relative to the container
        // Note: framer-motion drag gives us offset from original center.
        // The text starts perfectly centered.
        const textX = (containerRect.width / 2) + position.x;
        const textY = (containerRect.height / 2) + position.y;

        // Map to relative percentage of the actual image
        const imgLeft = imgRect.left - containerRect.left;
        const imgTop = imgRect.top - containerRect.top;

        const relativeX = (textX - imgLeft) / imgRect.width;
        const relativeY = (textY - imgTop) / imgRect.height;

        // Define font size relative to image height
        // e.g., standard text might be 5% of the image height
        const relativeFontSize = 0.05;

        try {
            const burnedBlob = await burnTextToImage(fileObj.previewUrl, {
                text,
                color,
                relativeX,
                relativeY,
                relativeFontSize
            });

            const newFile = new File([burnedBlob], fileObj.file.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
            });

            const newPreviewUrl = URL.createObjectURL(newFile);

            onDone({
                ...fileObj,
                file: newFile,
                previewUrl: newPreviewUrl
            });
        } catch (e) {
            console.error("Failed to burn text", e);
            onClose();
        }
    };

    return createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[10000] bg-theme-bg-primary flex flex-col items-center justify-center overflow-hidden font-sans"
            >
                <div className="absolute top-0 left-0 w-full p-4 flex items-center justify-between z-50 bg-gradient-to-b from-black/80 to-transparent">
                    <button 
                        onClick={handleConfirm}
                        className="w-10 h-10 rounded-full bg-[#00A884] flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
                    >
                        <Check className="w-6 h-6" color="#ffffff" strokeWidth={3} />
                    </button>
                </div>

                {/* Color Picker Slider (Right Edge) */}
                <div 
                    className="absolute right-4 top-1/2 -translate-y-1/2 h-[60%] w-6 rounded-full border-2 border-white shadow-xl z-50 overflow-hidden touch-none" 
                    style={{
                        background: `linear-gradient(to bottom, 
                            hsl(0, 100%, 50%), 
                            hsl(60, 100%, 50%), 
                            hsl(120, 100%, 50%), 
                            hsl(180, 100%, 50%), 
                            hsl(240, 100%, 50%), 
                            hsl(300, 100%, 50%), 
                            hsl(360, 100%, 50%))`
                    }}
                    onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        const rect = e.currentTarget.getBoundingClientRect();
                        const updateHue = (clientY) => {
                            let y = clientY - rect.top;
                            y = Math.max(0, Math.min(y, rect.height));
                            const percentage = y / rect.height;
                            setHue(percentage * 360);
                        };
                        updateHue(e.clientY);
                        
                        const handlePointerMove = (moveEvent) => {
                            updateHue(moveEvent.clientY);
                        };
                        
                        const handlePointerUp = (upEvent) => {
                            upEvent.currentTarget.removeEventListener('pointermove', handlePointerMove);
                            upEvent.currentTarget.removeEventListener('pointerup', handlePointerUp);
                            upEvent.currentTarget.removeEventListener('pointercancel', handlePointerUp);
                            upEvent.currentTarget.releasePointerCapture(upEvent.pointerId);
                        };

                        e.currentTarget.addEventListener('pointermove', handlePointerMove);
                        e.currentTarget.addEventListener('pointerup', handlePointerUp);
                        e.currentTarget.addEventListener('pointercancel', handlePointerUp);
                    }}
                >
                    {/* Indicator */}
                    <div 
                        className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full border-4 border-white shadow-md pointer-events-none"
                        style={{
                            backgroundColor: color,
                            top: `calc(${(hue / 360) * 100}% - 16px)`
                        }}
                    />
                </div>

                {/* Main Canvas Area */}
                <div 
                    ref={containerRef}
                    className="relative w-full h-full flex items-center justify-center"
                    onClick={() => {
                        if (!isTyping) setIsTyping(true);
                    }}
                >
                    <img 
                        ref={imageRef}
                        src={fileObj.previewUrl} 
                        alt="Background" 
                        className="max-w-full max-h-full object-contain select-none pointer-events-none"
                    />

                    {/* Draggable Text Overlay */}
                    <motion.div
                        drag
                        dragMomentum={false}
                        onDrag={(e, info) => {
                            setPosition({ x: info.offset.x, y: info.offset.y });
                        }}
                        onDragStart={() => setIsTyping(false)}
                        className="absolute flex items-center justify-center cursor-move"
                        style={{ 
                            x: position.x, 
                            y: position.y 
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsTyping(true);
                        }}
                    >
                        {isTyping ? (
                            <textarea
                                ref={inputRef}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                onBlur={() => setIsTyping(false)}
                                className="bg-transparent border-none outline-none resize-none text-center font-bold overflow-visible whitespace-pre-wrap min-w-[200px]"
                                style={{
                                    color: color,
                                    fontSize: 'clamp(24px, 5vh, 60px)',
                                    textShadow: '1px 1px 4px rgba(0,0,0,0.5)',
                                    height: 'auto'
                                }}
                                rows={text.split('\n').length}
                                placeholder="Type something..."
                            />
                        ) : (
                            <div 
                                className="text-center font-bold whitespace-pre-wrap pointer-events-none px-4"
                                style={{
                                    color: color,
                                    fontSize: 'clamp(24px, 5vh, 60px)',
                                    textShadow: '1px 1px 4px rgba(0,0,0,0.5)'
                                }}
                            >
                                {text || 'Type something...'}
                            </div>
                        )}
                    </motion.div>
                </div>
                
                {/* Cancel hint at bottom */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-theme-text-primary/50 text-sm pointer-events-none">
                    Drag text to move • Tap outside to finish
                </div>

            </motion.div>
        </AnimatePresence>,
        document.body
    );
};

export default ImageTextEditorModal;
