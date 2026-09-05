const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ProjectSchema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', default: null },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, maxlength: 1000, default: '' },
  status: {
    type: String,
    enum: ['planning', 'active', 'on_hold', 'completed'],
    default: 'planning'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'private'
  },
  banner: {
    url: { type: String, default: null },
    source: { type: String, enum: ['cloudinary', 'github', null], default: null },
    public_id: { type: String, default: null }
  },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  githubRepo: { type: String, default: null },
  githubInstallationId: { type: Number, default: null },
  links: [{
    title: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    category: {
      type: String,
      enum: ['vcs', 'website', 'social', 'other'],
      default: 'website'
    }
  }],
  archivedAt: { type: Date, default: null }, // soft delete
  publicSlug: { type: String, unique: true, sparse: true, default: null }
}, { timestamps: true });

ProjectSchema.index({ teamId: 1, status: 1 });
ProjectSchema.index({ teamId: 1, createdAt: -1 }); // default list ordering

module.exports = mongoose.model("Project", ProjectSchema);
