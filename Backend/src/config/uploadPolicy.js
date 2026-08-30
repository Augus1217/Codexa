const UPLOAD_POLICY = {
    // Maximum number of attachments per message
    MAX_ATTACHMENTS_PER_MESSAGE: 10,
    
    // Absolute maximum size for a single message payload (sum of all attachments)
    MAX_TOTAL_PAYLOAD_SIZE: 1 * 1024 * 1024 * 1024, // 1 GB

    // Absolute system ceiling for any single file
    ABSOLUTE_SYSTEM_CEILING: 1 * 1024 * 1024 * 1024, // 1 GB

    // Size limits by category (in bytes)
    LIMITS: {
        IMAGE: 25 * 1024 * 1024,      // 25 MB
        GIF: 25 * 1024 * 1024,        // 25 MB
        VIDEO: 500 * 1024 * 1024,     // 500 MB
        PDF: 100 * 1024 * 1024,       // 100 MB
        DOCUMENT: 100 * 1024 * 1024,  // 100 MB (DOC/DOCX, PPT/PPTX, XLS/XLSX)
        SPREADSHEET: 100 * 1024 * 1024,
        PRESENTATION: 100 * 1024 * 1024,
        TEXT: 25 * 1024 * 1024,       // 25 MB (CSV, TXT, MD)
        CODE: 25 * 1024 * 1024,       // 25 MB (JS, PY, C, etc.)
        AUDIO: 100 * 1024 * 1024,     // 100 MB
        ARCHIVE: 500 * 1024 * 1024,   // 500 MB (ZIP, TAR, GZ)
        GENERIC: 100 * 1024 * 1024    // 100 MB
    },

    // Allowed MIME Types
    ALLOWED_MIME_TYPES: {
        IMAGE: [
            'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'
        ],
        VIDEO: [
            'video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska'
        ],
        DOCUMENT: [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ],
        PRESENTATION: [
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        ],
        SPREADSHEET: [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/csv'
        ],
        TEXT: [
            'text/plain', 'text/markdown'
        ],
        CODE: [
            'application/javascript', 'application/json', 'text/x-python', 'text/x-java-source',
            'text/x-c', 'text/x-c++', 'text/css', 'text/html'
            // Broadest checking should fall back to extension if MIME is generic text/plain
        ],
        ARCHIVE: [
            'application/zip', 'application/gzip', 'application/x-tar'
        ],
        AUDIO: [
            'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/webm'
        ]
    }
};

/**
 * Determines category based on mimeType and extension
 */
function getCategoryForFile(mimeType, extension) {
    for (const [category, mimeTypes] of Object.entries(UPLOAD_POLICY.ALLOWED_MIME_TYPES)) {
        if (mimeTypes.includes(mimeType)) {
            return category;
        }
    }
    // Fallback checks for code/text files if MIME is generic or application/octet-stream
    const codeExtensions = ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'h', 'cs', 'go', 'rs', 'php', 'rb', 'sql', 'sh', 'json', 'yaml', 'xml', 'html', 'css', 'scss'];
    if (codeExtensions.includes(extension.toLowerCase().replace('.', ''))) {
        return 'CODE';
    }
    
    return 'GENERIC';
}

module.exports = {
    UPLOAD_POLICY,
    getCategoryForFile
};
