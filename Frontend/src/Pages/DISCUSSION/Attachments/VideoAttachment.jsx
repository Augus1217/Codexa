import React from 'react';

const VideoAttachment = ({ attachment }) => {
    return (
        <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black max-h-[300px]">
            <video 
                src={attachment.storageUrl} 
                controls
                className="w-full h-full object-contain"
                preload="metadata"
            />
        </div>
    );
};

export default VideoAttachment;
