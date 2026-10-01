import React, { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-easy-crop';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Monitor, RefreshCcw } from 'lucide-react';
import getCroppedImg from '../../../utils/cropImage';

const ASPECT_RATIOS = [
    { label: 'Original', value: null },
    { label: 'Square', value: 1 },
    { label: '2:3', value: 2 / 3 },
    { label: '3:5', value: 3 / 5 },
    { label: '3:4', value: 3 / 4 },
    { label: '4:5', value: 4 / 5 },
    { label: '5:7', value: 5 / 7 },
];

const ImageCropperModal = ({ fileObj, onClose, onDone }) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0); // overall rotation
    const [aspectRatio, setAspectRatio] = useState(null); // null means original
    const [aspectMenuOpen, setAspectMenuOpen] = useState(false);
    
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

    const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const handleRotate90 = () => {
        setRotation((prev) => prev + 90);
    };

    const handleReset = () => {
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
        setAspectRatio(null);
    };

    const handleDone = async () => {
        try {
            const croppedBlob = await getCroppedImg(
                fileObj.previewUrl,
                croppedAreaPixels,
                rotation
            );
            
            // Create a new File from the blob
            const newFile = new File([croppedBlob], fileObj.file.name, {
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
            console.error("Failed to crop image", e);
            onClose();
        }
    };

    return createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[10000] bg-[#000000] flex flex-col font-sans"
            >
                {/* Main Cropper Area */}
                <div className="flex-1 relative w-full overflow-hidden">
                    <Cropper
                        image={fileObj.previewUrl}
                        crop={crop}
                        zoom={zoom}
                        rotation={rotation}
                        aspect={aspectRatio || undefined}
                        onCropChange={setCrop}
                        onRotationChange={setRotation}
                        onCropComplete={onCropComplete}
                        onZoomChange={setZoom}
                        classes={{
                            containerClassName: 'bg-theme-bg-primary',
                            cropAreaClassName: 'border-2 border-white'
                        }}
                    />
                </div>

                {/* Controls Area */}
                <div className="w-full h-auto bg-[#1a1a1a] flex flex-col justify-end pb-8 relative z-50">
                    
                    {/* Compass Dial (Simulated) */}
                    <div className="w-full flex flex-col items-center justify-center pt-4 pb-2 border-t border-[#333]">
                        <div className="text-theme-text-primary/70 text-xs mb-2 font-mono tabular-nums tracking-widest flex items-center justify-center w-full px-8 relative">
                            {/* Visual ticks */}
                            <div className="flex items-end justify-between w-[300px] h-6 border-b-2 border-white/30 relative">
                                {[-45, -30, -15, 0, 15, 30, 45].map((tick) => (
                                    <div key={tick} className="flex flex-col items-center">
                                        <span className="text-[10px] text-theme-text-primary/50 mb-1">{tick}</span>
                                        <div className={`w-0.5 bg-white/50 ${tick === 0 ? 'h-3' : 'h-2'}`}></div>
                                    </div>
                                ))}
                                <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-l-transparent border-r-transparent border-b-white"></div>
                            </div>
                        </div>
                        {/* Invisible slider for rotation fine-tuning overlayed or right below */}
                        <input
                            type="range"
                            value={rotation}
                            min={-180}
                            max={180}
                            step={1}
                            onChange={(e) => setRotation(Number(e.target.value))}
                            className="w-[300px] mt-2 accent-white opacity-20 hover:opacity-50 transition-opacity"
                        />
                        
                        <button 
                            onClick={handleReset}
                            className="mt-4 text-theme-text-primary/70 hover:text-theme-text-primary text-sm font-medium transition-colors"
                        >
                            Reset
                        </button>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="w-full flex items-center justify-between px-6 pt-4 pb-2">
                        
                        {/* Rotate 90deg (Left) */}
                        <div className="w-16 flex justify-start">
                            <button 
                                onClick={handleRotate90}
                                className="text-theme-text-primary hover:bg-white/10 p-2 rounded-lg transition-colors"
                            >
                                <RotateCcw className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Aspect Ratio Menu (Center/Right aligned in original, but let's put it on the right) */}
                        <div className="w-16 flex justify-end relative">
                            <button 
                                onClick={() => setAspectMenuOpen(!aspectMenuOpen)}
                                className="text-theme-text-primary hover:bg-white/10 p-2 rounded-lg transition-colors"
                            >
                                <Monitor className="w-5 h-5" />
                            </button>

                            {aspectMenuOpen && (
                                <div className="absolute bottom-12 right-0 w-48 bg-[#2C2C2C] rounded-2xl overflow-hidden shadow-2xl border border-theme-border-primary/10 py-2 z-50">
                                    {ASPECT_RATIOS.map((ratio, idx) => (
                                        <button
                                            key={ratio.label}
                                            onClick={() => {
                                                setAspectRatio(ratio.value);
                                                setAspectMenuOpen(false);
                                            }}
                                            className={`w-full text-center px-4 py-3 text-sm font-medium hover:bg-white/10 transition-colors ${
                                                aspectRatio === ratio.value ? 'text-[#00A884]' : 'text-theme-text-primary'
                                            } ${idx !== ASPECT_RATIOS.length - 1 ? 'border-b border-white/5' : ''}`}
                                        >
                                            {ratio.label}
                                        </button>
                                    ))}
                                    <div className="w-full px-4 pt-2">
                                        <button 
                                            onClick={() => setAspectMenuOpen(false)}
                                            className="w-full text-center px-4 py-2 mt-2 rounded-lg bg-white/10 hover:bg-white/20 text-theme-text-primary text-sm font-medium transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>

                    {/* Final Done/Cancel Bar */}
                    <div className="w-full flex items-center justify-between px-6 pt-2 border-t border-[#333]">
                        <button 
                            onClick={onClose}
                            className="text-theme-text-primary/70 hover:text-theme-text-primary py-4 px-2 text-sm font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleDone}
                            className="text-theme-text-primary font-bold py-4 px-2 text-sm hover:text-theme-text-primary/80 transition-colors"
                        >
                            Done
                        </button>
                    </div>

                </div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
};

export default ImageCropperModal;
