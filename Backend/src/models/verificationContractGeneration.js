const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const VerificationContractGenerationSchema = new Schema({
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    jobId: { type: String, required: true, unique: true }, // Deterministic job id for idempotency (e.g. vc:{issueId})
    status: { 
        type: String, 
        enum: ['queued', 'processing', 'completed', 'failed', 'cancelled'], 
        default: 'queued' 
    },
    stage: { 
        type: String,
        default: 'queued'
    },
    stages: {
        issueAnalysis: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
        repositoryAnalysis: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
        subtaskGeneration: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
        effortEstimation: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
        contractAssembly: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' }
    },
    attemptCount: { type: Number, default: 0 },
    error: {
        code: { type: String },
        message: { type: String }
    },
    startedAt: { type: Date },
    completedAt: { type: Date }
}, {
    timestamps: true
});

// Index for finding the latest generation for a given issue
VerificationContractGenerationSchema.index({ issueId: 1, createdAt: -1 });

module.exports = mongoose.model("VerificationContractGeneration", VerificationContractGenerationSchema);
