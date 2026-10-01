import React from 'react';

const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const UploadProgressOverlay = ({ attachment, type = 'overlay' }) => {
    if (attachment.uploadStatus !== 'UPLOADING') return null;

    const total = attachment.size || attachment.total || 1;
    let loaded = attachment.loaded || 0;
    if (loaded > total) loaded = total; // Cap to file size to ignore FormData multipart headers

    let percentage = Math.round((loaded * 100) / total);

    // CRITICAL FIX: Never show 100% while the server is still processing the upload.
    // Real 100% only happens when the server response finishes.
    if (percentage === 100 && attachment.uploadStatus === 'UPLOADING') {
        percentage = 99;
    }

    if (type === 'inline') {
        return (
            <div className="flex flex-col gap-1 w-full mt-2">
                <div className="flex justify-between items-center text-[11px] text-theme-text-muted font-mono">
                    <span>{formatSize(loaded)} / {formatSize(total)}</span>
                    <span className="text-theme-text-primary font-semibold">{percentage}%</span>
                </div>
                <div className="w-full bg-theme-bg-primary/40 rounded-full h-1.5 overflow-hidden border border-white/5">
                    <div 
                        className="bg-blue-500 h-full rounded-full transition-all duration-300 ease-out shadow-[0_0_8px_rgba(59,130,246,0.5)]" 
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>
        );
    }

    // Default overlay (for images/videos)
    return (
        <div className="absolute inset-0 bg-theme-bg-primary/60 flex flex-col items-center justify-center z-20 backdrop-blur-[2px] rounded-xl">
            <div className="relative w-14 h-14 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90 drop-shadow-lg">
                    <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-theme-text-primary/20" />
                    <circle 
                        cx="28" cy="28" r="24" 
                        stroke="currentColor" 
                        strokeWidth="4" 
                        fill="transparent" 
                        strokeDasharray={24 * 2 * Math.PI} 
                        strokeDashoffset={24 * 2 * Math.PI - (percentage / 100) * 24 * 2 * Math.PI}
                        className="text-theme-text-primary transition-all duration-300 ease-out" 
                        strokeLinecap="round"
                    />
                </svg>
                <span className="absolute text-[11px] font-bold text-theme-text-primary">{percentage}%</span>
            </div>
            <div className="mt-3 bg-theme-bg-primary/40 px-3 py-1 rounded-full text-[11px] text-theme-text-primary font-mono font-medium border border-theme-border-primary/10 shadow-lg">
                {formatSize(loaded)} / {formatSize(total)}
            </div>
        </div>
    );
};

export default UploadProgressOverlay;
