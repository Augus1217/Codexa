import React, { useState } from 'react';
import ImageAttachment from './ImageAttachment';
import VideoAttachment from './VideoAttachment';
import DocumentAttachment from './DocumentAttachment';
import CodeAttachment from './CodeAttachment';
import GenericAttachment from './GenericAttachment';
import MediaPreviewModal from './MediaPreviewModal';

const getCategory = (mimeType) => {
    if (!mimeType || typeof mimeType !== 'string') return 'GENERIC';
    if (mimeType.startsWith('image/')) return 'IMAGE';
    if (mimeType.startsWith('video/')) return 'VIDEO';
    if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('msword')) return 'DOCUMENT';
    if (mimeType.includes('javascript') || mimeType.includes('json') || mimeType.includes('text/x-') || mimeType.includes('html')) return 'CODE';
    return 'GENERIC';
};

const AttachmentRenderer = ({ attachments, allChatMedia }) => {
    const [previewItem, setPreviewItem] = useState(null);

    if (!attachments || attachments.length === 0) return null;

    // Separate media (images/videos) from other files to render them differently if desired
    // For this MVP, we'll render a simple grid
    
    return (
        <div className="w-full flex flex-col gap-2 my-2">
            <div className={`grid gap-2 ${attachments.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {attachments.map((attachment) => {
                    if (!attachment || typeof attachment !== 'object') return null;
                    const category = getCategory(attachment.mimeType);
                    
                    switch (category) {
                        case 'IMAGE':
                            return <ImageAttachment key={attachment._id} attachment={attachment} onClick={() => setPreviewItem(attachment)} />;
                        case 'VIDEO':
                            return <VideoAttachment key={attachment._id} attachment={attachment} />;
                        case 'DOCUMENT':
                            return <DocumentAttachment key={attachment._id} attachment={attachment} onClick={() => setPreviewItem(attachment)} />;
                        case 'CODE':
                            return <CodeAttachment key={attachment._id} attachment={attachment} onClick={() => setPreviewItem(attachment)} />;
                        default:
                            return <GenericAttachment key={attachment._id} attachment={attachment} />;
                    }
                })}
            </div>

            {previewItem && (
                <MediaPreviewModal 
                    item={previewItem} 
                    allMedia={allChatMedia || []}
                    onClose={() => setPreviewItem(null)} 
                    onSelect={(newItem) => setPreviewItem(newItem)}
                />
            )}
        </div>
    );
};

export default AttachmentRenderer;
