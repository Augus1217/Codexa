const express = require("express");
const feedbackRouter = express.Router();
const Feedback = require("../models/feedback");
const cloudinary = require("cloudinary").v2;
const getDataUrl = require("../utils/buffer");
const uploadFeedbackPhoto = require("../middlewares/multerGoals"); // Reusing this multer config for 10MB limit

// ➤ Create Feedback
feedbackRouter.post("/feedback", uploadFeedbackPhoto.single("photo"), async (req, res) => {
    try {
        const { type, title, description, stars, feedbackArea, name, email, howDidYouHearAboutCodeSarthi } = req.body;

        // ✅ Proper validation
        if (!type || !title || !description) {
            return res.status(400).json({
                success: false,
                message: "Type, title and description are required",
            });
        }

        let photoUrl = {
            url: "https://res.cloudinary.com/dggoaxqxl/image/upload/q_auto/f_auto/v1776576935/img_qbbodz.jpg",
            id: null
        };

        // If file is uploaded, upload to cloudinary
        if (req.file) {
            const fileBuffer = getDataUrl(req.file);
            const cloud = await cloudinary.uploader.upload(fileBuffer.content, {
                folder: "CodeSarthi-Feedback",
                resource_type: "image",
                transformation: [
                    { quality: "auto", fetch_format: "auto" }
                ]
            });
            photoUrl = {
                url: cloud.secure_url,
                id: cloud.public_id
            };
        }

        // ✅ Cleaner creation
        const feedback = new Feedback({
            type,
            title,
            description,
            stars: stars ? parseInt(stars) : undefined,
            feedbackArea,
            name,
            email,
            howDidYouHearAboutCodeSarthi,
            photoUrl
        });

        await feedback.save();

        res.status(201).json({
            success: true,
            message: "Feedback created successfully",
            data: feedback,
        });

    } catch (err) {
        console.error(err);

        // ✅ Handle mongoose validation errors
        if (err.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: err.message,
            });
        }

        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
});

module.exports = feedbackRouter;