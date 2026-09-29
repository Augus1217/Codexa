const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ProjectEnvironmentSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },

  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 80 },

  type: {
    type: String,
    enum: ['development', 'staging', 'production', 'custom'],
    required: true
  },

  description: { type: String, maxlength: 500, default: '' },
  linkedGroups: [{ type: Schema.Types.ObjectId, ref: 'EnvironmentGroup' }],

  isActive: { type: Boolean, default: true },

  secretCount: { type: Number, default: 0 },
  memberCount: { type: Number, default: 0 },

  createdBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
}, { timestamps: true });

// Unique environment per project by slug
ProjectEnvironmentSchema.index({ projectId: 1, slug: 1 }, { unique: true });
// Fast lookup by team + project
ProjectEnvironmentSchema.index({ teamId: 1, projectId: 1 });
// Soft-filter by active status
ProjectEnvironmentSchema.index({ projectId: 1, isActive: 1 });

module.exports = mongoose.model("ProjectEnvironment", ProjectEnvironmentSchema);
