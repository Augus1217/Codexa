import React from 'react';
import UploadProgressOverlay from './UploadProgressOverlay';

const ImageAttachment = ({ attachment, onClick }) => {
    return (
        <div 
            onClick={onClick}
            className="relative cursor-pointer rounded-xl overflow-hidden border border-theme-border-primary/10 hover:opacity-90 transition-opacity bg-theme-bg-primary max-h-[300px] flex items-center justify-center"
        >
            <img 
                src={attachment.storageUrl} 
                alt={attachment.originalName} 
                className="max-w-full max-h-full object-contain"
                loading="lazy"
            />
            <UploadProgressOverlay attachment={attachment} type="overlay" />
        </div>
    );
};

export default ImageAttachment;
