import React from 'react';
import { File, Download } from 'lucide-react';
import UploadProgressOverlay from './UploadProgressOverlay';

const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const GenericAttachment = ({ attachment, onClick }) => {
    return (
        <div 
            onClick={onClick}
            className="flex items-center gap-3 bg-[#242424] p-3 rounded-xl border border-theme-border-primary/10 hover:bg-[#2a2a2a] transition-colors cursor-pointer"
        >
            <div className="bg-zinc-500/20 p-3 rounded-lg text-theme-text-muted">
                <File size={24} />
            </div>
            
            <div className="flex flex-col flex-1 overflow-hidden">
                <span className="text-sm font-medium text-theme-text-primary truncate">
                    {attachment.originalName}
                </span>
                {attachment.uploadStatus !== 'UPLOADING' && (
                    <span className="text-xs text-theme-text-muted font-mono">
                        {formatSize(attachment.size)} • {attachment.extension?.toUpperCase() || 'FILE'}
                    </span>
                )}
                <UploadProgressOverlay attachment={attachment} type="inline" />
            </div>
            
            {attachment.uploadStatus !== 'UPLOADING' && (
                <a 
                    href={attachment.storageUrl} 
                    download={attachment.originalName}
                    onClick={(e) => e.stopPropagation()} 
                    className="p-2 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                    target="_blank"
                    rel="noreferrer"
                >
                    <Download size={18} />
                </a>
            )}
        </div>
    );
};

export default GenericAttachment;
