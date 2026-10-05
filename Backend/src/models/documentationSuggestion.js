const mongoose = require('mongoose');

const documentationSuggestionSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  repositoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Repository',
    required: true
  },
  path: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'imported', 'ignored', 'merged'],
    default: 'pending'
  }
}, { timestamps: true });

// Prevent duplicate suggestions for the same file path in the same project if it's pending
documentationSuggestionSchema.index({ projectId: 1, path: 1 }, { unique: true });

module.exports = mongoose.model('DocumentationSuggestion', documentationSuggestionSchema);
