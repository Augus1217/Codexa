const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SecretSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  environmentId: { type: Schema.Types.ObjectId, ref: 'ProjectEnvironment', required: true },
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },

  key: { type: String, required: true, trim: true, maxlength: 256 },
  type: { type: String, enum: ['variable', 'file'], default: 'variable' },
  description: { type: String, maxlength: 500, default: '' },
  currentVersion: { type: Number, default: 1 },
  
  status: { type: String, enum: ['working', 'not working', 'needs a change'], default: 'working' },

  isActive: { type: Boolean, default: true },

  expiresAt: { type: Date, default: null },

  createdBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
}, { timestamps: true });

// Unique key per environment
SecretSchema.index({ environmentId: 1, key: 1 }, { unique: true });
// Project-level lookup
SecretSchema.index({ projectId: 1, environmentId: 1 });
// Expiration scan
SecretSchema.index({ expiresAt: 1 }, { sparse: true });

module.exports = mongoose.model("Secret", SecretSchema);
