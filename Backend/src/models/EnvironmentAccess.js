const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const VALID_PERMISSIONS = [
  'ENV_READ',
  'ENV_WRITE',
  'ENV_DELETE',
  'ENV_REVEAL',
  'ENV_EXPORT',
  'ENV_MANAGE_ACCESS',
  'ENV_ROTATE',
  'ENV_ROLLBACK'
];

const EnvironmentAccessSchema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  environmentId: { type: Schema.Types.ObjectId, ref: 'ProjectEnvironment', required: true },

  userId: { type: Schema.Types.ObjectId, ref: 'Users', required: true },

  permissions: [{
    type: String,
    enum: VALID_PERMISSIONS
  }],

  grantedBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
}, { timestamps: true });

// One access record per user per environment
EnvironmentAccessSchema.index({ environmentId: 1, userId: 1 }, { unique: true });
// User's accessible environments
EnvironmentAccessSchema.index({ userId: 1, projectId: 1 });
// Team-wide access queries
EnvironmentAccessSchema.index({ teamId: 1, projectId: 1 });

module.exports = mongoose.model("EnvironmentAccess", EnvironmentAccessSchema);
module.exports.VALID_PERMISSIONS = VALID_PERMISSIONS;
