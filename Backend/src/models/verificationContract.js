const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const RequirementSchema = new Schema({
    description: { type: String, required: true },
    category: { type: String }, // e.g. functional, behavioral, security
    priority: { type: String }, // e.g. Required, Suggested
    expectedOutcome: { type: String },
    verificationMethod: { type: String },
    evidenceTypes: [{ type: String }],
    confidence: { type: Number },
    status: { type: String, default: 'DRAFT' },
    source: { type: String, enum: ['explicit', 'inferred'], default: 'inferred' }
});

const CheckpointSchema = new Schema({
    description: { type: String, required: true },
    type: { type: String },
    priority: { type: String },
    expectedOutcome: { type: String },
    evidenceRequirements: [{ type: String }],
    verificationMethod: { type: String },
    dependencies: [{ type: String }],
    confidence: { type: Number },
    status: { type: String, default: 'DRAFT' }, // DRAFT, READY, REQUIRES_CLARIFICATION
    source: { type: String, enum: ['explicit', 'inferred'], default: 'inferred' }
});

const EdgeCaseSchema = new Schema({
    description: { type: String, required: true },
    required: { type: Boolean, default: false },
    source: { type: String, enum: ['explicit', 'inferred'], default: 'inferred' }
});

const ExpectedBehaviorSchema = new Schema({
    condition: { type: String, required: true },
    expectedBehavior: { type: String, required: true },
    expectedStatusCode: { type: Number },
    source: { type: String, enum: ['explicit', 'inferred'], default: 'inferred' }
});

const TestExpectationSchema = new Schema({
    description: { type: String, required: true },
    expectedEvidence: [{ type: String }],
    source: { type: String, enum: ['explicit', 'inferred'], default: 'inferred' }
});

const EvidenceRequirementSchema = new Schema({
    type: { type: String, required: true }, // e.g. CODE_DIFF, TEST, CI_RESULT
    description: { type: String, required: true },
    required: { type: Boolean, default: true },
    source: { type: String, enum: ['explicit', 'inferred'], default: 'inferred' }
});

const VerificationRuleSchema = new Schema({
    type: { type: String, required: true }, // e.g. code_change_required, test_required
    checkpointId: { type: String },
    mandatory: { type: Boolean, default: true }
});

const StrategicDirectiveSchema = new Schema({
    description: { type: String, required: true },
    category: { type: String }, // e.g. architecture, security, performance, maintainability
    priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' }
});

const SubtaskSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    estimatedMinutes: { type: Number },
    aiEstimatedMinutes: { type: Number },
    confidence: { type: Number },
    estimateSource: { type: String, enum: ['ai', 'manual'], default: 'ai' },
    source: { type: String, enum: ['ai', 'manual'], default: 'ai' },
    priority: { type: String },
    dependencies: [{ type: String }],
    affectedAreas: [{ type: String }],
    verificationCriteria: [{ type: String }]
});


const VerificationContractSchema = new Schema({
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
    version: { type: Number, required: true, default: 1 },
    status: { 
        type: String, 
        enum: ['DRAFT', 'REVIEW_REQUIRED', 'APPROVED', 'ACTIVE', 'SUPERSEDED', 'ARCHIVED'],
        default: 'DRAFT'
    },
    source: { type: String, enum: ['ai', 'human', 'hybrid'], required: true, default: 'ai' },
    summary: { type: String },
    preconditions: [{ type: String }],
    requirements: [RequirementSchema],
    checkpoints: [CheckpointSchema],
    edgeCases: [EdgeCaseSchema],
    expectedBehaviors: [ExpectedBehaviorSchema],
    testExpectations: [TestExpectationSchema],
    evidenceRequirements: [EvidenceRequirementSchema],
    verificationRules: [VerificationRuleSchema],
    subtasks: [SubtaskSchema],
    totalEstimatedMinutes: { type: Number, default: 0 },
    ambiguities: [{ type: String }],
    strategicDirectives: [StrategicDirectiveSchema],
    customFields: [{
        key: { type: String, required: true },
        value: { type: String, required: true }
    }],
    confidence: { type: Number },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'Users' },
    approvedAt: { type: Date },
    supersededBy: { type: Schema.Types.ObjectId, ref: 'VerificationContract' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Users' },
    generationAttemptId: { type: String }, // Useful for idempotency
    readinessScore: { type: Number, default: 0 }
}, { timestamps: true });

// Ensure versioning works safely. Only one active version per issue
VerificationContractSchema.index({ issueId: 1, version: 1 }, { unique: true });
VerificationContractSchema.index({ issueId: 1, status: 1 });
VerificationContractSchema.index({ teamId: 1, issueId: 1 });

VerificationContractSchema.post('save', async function(doc) {
    try {
        const Issue = mongoose.model('Issue');
        await Issue.findByIdAndUpdate(doc.issueId, { 
            estimatedTimeMinutes: doc.totalEstimatedMinutes || 0 
        });
    } catch (err) {
        console.error("Error syncing estimated time to Issue:", err);
    }
});

module.exports = mongoose.model("VerificationContract", VerificationContractSchema);
