const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const IssueSchema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true }, // denormalized for direct scoping/index use
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  type: { type: String, enum: ['feature', 'problem', 'issue'], required: true },
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, maxlength: 10000, default: '' },
  status: { type: String, enum: ['open', 'in_progress', 'done', 'needs_review', 'changes_requested'], default: 'open' },
  verificationStatus: { 
    type: String, 
    enum: ['UNVERIFIED', 'VERIFIED', 'PARTIALLY_VERIFIED', 'NOT_VERIFIED', 'NOT_ADDRESSED', 'NEEDS_HUMAN_REVIEW', 'HUMAN_APPROVED', 'HUMAN_REJECTED'], 
    default: 'UNVERIFIED' 
  },
  lastVerifiedAt: { type: Date, default: null },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'Users', default: null }, // stays null this phase
  linkedGoalId: { type: Schema.Types.ObjectId, ref: 'Goals', default: null },
  links: [{
    title: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    category: {
      type: String,
      enum: ['vcs', 'website', 'social', 'other'],
      default: 'website'
    }
  }],
  assignmentSource: {
    type: String,
    enum: ['unassigned', 'self_claimed', 'leader_assigned'],
    default: 'unassigned'
  }, // field exists now so Phase 3 doesn't need a migration; logic stays untouched here
  assignedAt: { type: Date, default: null },
  allocatedTime: { type: Number, default: 0 }, // in hours
  ledgerStatus: { 
    type: String, 
    enum: ['UNASSIGNED', 'ASSIGNED', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'HUMAN_REVIEW'],
    default: 'UNASSIGNED' 
  },
  verifiedAt: { type: Date, default: null },
  archivedAt: { type: Date, default: null },
  conversationId: { type: Schema.Types.ObjectId, ref: 'conversation', default: null },
  deadline: { type: Date, default: null },
  estimatedTimeMinutes: { type: Number, default: 0 }
}, { timestamps: true });

IssueSchema.index({ projectId: 1, status: 1 });
IssueSchema.index({ teamId: 1, assignedTo: 1 }); // ready for Phase 3 "my issues" queries

module.exports = mongoose.model("Issue", IssueSchema);
