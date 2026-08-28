const express = require('express');
const supportRequestRouter = express.Router();
const SupportRequest = require('../models/supportRequest');

supportRequestRouter.post('/submit-request', async (req, res) => {
    try {
        const { 
            requestType, priority, areas, 
            title, description, outcome, deadline, scale, 
            name, email, org, links 
        } = req.body;

        // Basic validation
        if (!requestType || !priority || !areas || areas.length === 0 || !title || !description || !name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all the required fields.'
            });
        }

        const newRequest = new SupportRequest({
            requestType,
            priority,
            areas,
            title,
            description,
            outcome,
            deadline,
            scale,
            name,
            email,
            org,
            links
        });

        await newRequest.save();

        res.status(201).json({
            success: true,
            message: 'Support request submitted successfully.'
        });

    } catch (error) {
        console.error('Error submitting support request:', error);
        res.status(500).json({
            success: false,
            message: 'An error occurred while submitting your request. Please try again later.'
        });
    }
});

module.exports = supportRequestRouter;
