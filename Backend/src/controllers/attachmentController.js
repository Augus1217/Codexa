const Attachment = require('../models/attachment');
const { UPLOAD_POLICY, getCategoryForFile } = require('../config/uploadPolicy');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

exports.uploadAttachmentFile = async (req, res) => {
    try {
        const user = req.user;
        const file = req.file;
        const { conversationId } = req.body;

        if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });
        if (!file) return res.status(400).json({ success: false, message: "No file provided" });
        if (!conversationId) return res.status(400).json({ success: false, message: "Conversation ID is required" });

        const extension = path.extname(file.originalname).slice(1);
        const category = getCategoryForFile(file.mimetype, extension);

        const limit = UPLOAD_POLICY.LIMITS[category] || UPLOAD_POLICY.LIMITS.GENERIC;
        if (file.size > limit) {
            fs.unlinkSync(file.path); // clean up
            return res.status(400).json({
                success: false,
                message: `File size exceeds the ${limit / (1024 * 1024)}MB limit for ${category} files.`
            });
        }

        let resourceType = "raw"; // default to raw for files, pdfs, zips, code
        let folder = "CodeSarthi-Attachments/Raw";

        if (category === "IMAGE" || category === "GIF") {
            resourceType = "image";
            folder = "CodeSarthi-Attachments/Images";
        } else if (category === "VIDEO" || category === "AUDIO") {
            resourceType = "video";
            folder = "CodeSarthi-Attachments/Media";
        }

        // Upload to Cloudinary using stream
        const uploadResult = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    resource_type: resourceType,
                    folder: folder,
                    use_filename: true,
                    unique_filename: true,
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            fs.createReadStream(file.path).pipe(uploadStream);
        });

        // Clean up disk storage
        fs.unlinkSync(file.path);

        // Create Attachment Record
        const attachment = await Attachment.create({
            uploaderId: user._id,
            conversationId: conversationId,
            originalName: file.originalname,
            mimeType: file.mimetype,
            extension: extension,
            size: file.size,
            storageKey: uploadResult.public_id,
            storageUrl: uploadResult.secure_url,
            storageProvider: 'cloudinary',
            meta: {
                width: uploadResult.width,
                height: uploadResult.height,
                duration: uploadResult.duration,
                pageCount: uploadResult.pages
            },
            uploadStatus: 'READY',
            securityStatus: 'SAFE' // Auto-approved for MVP
        });

        res.status(200).json({
            success: true,
            message: "File uploaded successfully",
            attachment
        });

    } catch (error) {
        console.error("Attachment Upload Error:", error);
        // Clean up if it failed midway
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteAttachment = async (req, res) => {
    try {
        const { attachmentId } = req.params;
        const attachment = await Attachment.findById(attachmentId);

        if (!attachment) return res.status(404).json({ success: false, message: "Not found" });
        
        // Ownership check
        if (String(attachment.uploaderId) !== String(req.user._id)) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        // Delete from Cloudinary
        const resourceType = ['IMAGE', 'GIF'].includes(getCategoryForFile(attachment.mimeType, attachment.extension)) ? 'image' 
                           : ['VIDEO', 'AUDIO'].includes(getCategoryForFile(attachment.mimeType, attachment.extension)) ? 'video' 
                           : 'raw';
                           
        await cloudinary.uploader.destroy(attachment.storageKey, { resource_type: resourceType });

        // Delete from DB
        await Attachment.findByIdAndDelete(attachmentId);

        res.status(200).json({ success: true, message: "Attachment deleted" });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
