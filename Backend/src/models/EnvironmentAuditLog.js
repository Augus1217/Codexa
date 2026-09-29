const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const AUDIT_ACTIONS = [
  'ENV_CREATED',
  'ENV_UPDATED',
  'ENV_DELETED',
  'SECRET_CREATED',
  'SECRET_UPDATED',
  'SECRET_DELETED',
  'SECRET_REVEALED',
  'SECRET_EXPORTED',
  'SECRET_ROTATED',
  'SECRET_ROLLBACK',
  'SECRET_IMPORTED',
  'ACCESS_GRANTED',
  'ACCESS_UPDATED',
  'ACCESS_REVOKED',
  'ACCESS_DENIED',
  'PRODUCTION_ACCESS_ATTEMPT',
  'RATE_LIMIT_EXCEEDED'
];

const EnvironmentAuditLogSchema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  environmentId: { type: Schema.Types.ObjectId, ref: 'ProjectEnvironment', default: null },

  actorId: { type: Schema.Types.ObjectId, ref: 'Users', required: true },

  action: { type: String, enum: AUDIT_ACTIONS, required: true },

  resourceType: { type: String, enum: ['environment', 'secret', 'access'], required: true },
  resourceId: { type: Schema.Types.ObjectId, default: null },

  // Safe metadata — NEVER includes secret values
  metadata: { type: Schema.Types.Mixed, default: {} },

  ipAddress: { type: String, default: null },
  userAgent: { type: String, default: null, maxlength: 512 },

  success: { type: Boolean, default: true },
}, { timestamps: true });

// Immutable: no update operations should be performed on audit logs
// Query patterns: by project, by environment, by actor
EnvironmentAuditLogSchema.index({ projectId: 1, createdAt: -1 });
EnvironmentAuditLogSchema.index({ environmentId: 1, createdAt: -1 });
EnvironmentAuditLogSchema.index({ actorId: 1, createdAt: -1 });
EnvironmentAuditLogSchema.index({ teamId: 1, action: 1, createdAt: -1 });

module.exports = mongoose.model("EnvironmentAuditLog", EnvironmentAuditLogSchema);
module.exports.AUDIT_ACTIONS = AUDIT_ACTIONS;
