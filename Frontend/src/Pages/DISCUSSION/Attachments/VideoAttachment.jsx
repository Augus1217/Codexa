import React from 'react';
import UploadProgressOverlay from './UploadProgressOverlay';

const VideoAttachment = ({ attachment }) => {
    return (
        <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black max-h-[300px]">
            <video 
                src={attachment.storageUrl} 
                controls={attachment.uploadStatus !== 'UPLOADING'}
                className="w-full h-full object-contain"
                preload="metadata"
            />
            <UploadProgressOverlay attachment={attachment} type="overlay" />
        </div>
    );
};

export default VideoAttachment;
