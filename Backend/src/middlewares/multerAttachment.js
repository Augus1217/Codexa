const multer = require("multer");
const fs = require('fs');
const path = require('path');
const os = require('os');

// Ensure tmp directory exists
const tmpDir = path.join(os.tmpdir(), 'codesarthi-attachments');
if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
}

// Use Disk Storage for attachments to prevent RAM exhaustion on large files
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, tmpDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// We don't filter here because we accept ANY safe file.
// We validate size and category in the controller.
const uploadAttachment = multer({ 
    storage: storage,
    limits: {
        fileSize: 1 * 1024 * 1024 * 1024 // 1GB absolute limit for multer, further restricted by uploadPolicy in controller
    }
});

module.exports = uploadAttachment;
