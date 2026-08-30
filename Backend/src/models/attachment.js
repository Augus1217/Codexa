const mongoose = require('mongoose');

const AttachmentSchema = new mongoose.Schema({
    // ID of the message this attachment belongs to (populated when message is sent)
    messageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'message',
        default: null
    },
    // User who uploaded the file
    uploaderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users',
        required: true
    },
    // ID of the conversation to handle permissions
    conversationId: {
        type: String, // String to handle both temporary and ObjectId convos
        required: true
    },
    
    // File Metadata
    originalName: {
        type: String,
        required: true
    },
    mimeType: {
        type: String,
        required: true
    },
    extension: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    
    // Storage
    storageKey: {
        type: String,
        required: true
    },
    storageUrl: {
        type: String,
        required: true
    },
    storageProvider: {
        type: String,
        default: 'cloudinary' // Or 's3' etc.
    },
    
    // Advanced Meta
    meta: {
        width: Number,
        height: Number,
        duration: Number,
        pageCount: Number,
        thumbnailUrl: String, // E.g., Cloudinary transformed URL
    },
    
    // States
    uploadStatus: {
        type: String,
        enum: ["PENDING", "UPLOADING", "PROCESSING", "READY", "FAILED", "CANCELLED"],
        default: "PENDING"
    },
    securityStatus: {
        type: String,
        enum: ["PENDING_SCAN", "QUARANTINED", "SAFE", "INFECTED"],
        default: "PENDING_SCAN"
    }

}, { timestamps: true });

// Indexes for cleanup and queries
AttachmentSchema.index({ messageId: 1 });
AttachmentSchema.index({ conversationId: 1, createdAt: -1 });
AttachmentSchema.index({ uploaderId: 1, uploadStatus: 1 });

module.exports = mongoose.model("Attachment", AttachmentSchema, "attachments");
