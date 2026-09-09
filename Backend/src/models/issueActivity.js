const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const IssueActivitySchema = new Schema({
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'Users', default: null }, // System actions may have no user
    type: {
        type: String,
        enum: [
            'STATUS_CHANGE',
            'VERIFICATION_SUBMITTED',
            'VERIFICATION_COMPLETED',
            'HUMAN_REVIEW_DECISION',
            'ASSIGNED',
            'UNASSIGNED',
            'DEADLINE_CHANGED',
            'PRIORITY_CHANGED',
            'SYSTEM_NOTE'
        ],
        required: true
    },
    metadata: {
        fromStatus: { type: String },
        toStatus: { type: String },
        verdict: { type: String },
        confidence: { type: Number },
        verificationRunId: { type: String },
        justification: { type: String },
        submissionId: { type: Schema.Types.ObjectId, ref: 'EvidenceSubmission' },
        verificationResultId: { type: Schema.Types.ObjectId, ref: 'VerificationResult' }
    },
    note: { type: String, default: '' },
    isSystem: { type: Boolean, default: false }
}, { timestamps: true });

IssueActivitySchema.index({ issueId: 1, createdAt: -1 });

module.exports = mongoose.model("IssueActivity", IssueActivitySchema);
