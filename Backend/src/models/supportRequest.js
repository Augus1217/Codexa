const mongoose = require('mongoose');

const supportRequestSchema = new mongoose.Schema({
    requestType: {
        type: String,
        required: true,
        trim: true
    },
    priority: {
        type: String,
        required: true,
        trim: true
    },
    areas: {
        type: [String],
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    outcome: {
        type: String,
        trim: true
    },
    deadline: {
        type: String,
        trim: true
    },
    scale: {
        type: String,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    org: {
        type: String,
        trim: true
    },
    links: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

const SupportRequest = mongoose.model('SupportRequest', supportRequestSchema);
module.exports = SupportRequest;
