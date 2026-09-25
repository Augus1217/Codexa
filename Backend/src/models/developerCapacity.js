const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const DeveloperCapacitySchema = new Schema({
  developerId: { type: Schema.Types.ObjectId, ref: 'Users', required: true, unique: true },
  teamId: { type: Schema.Types.ObjectId, ref: 'Team' }, // Optional, useful for heatmap scoping
  committedHours: { type: Number, default: 0 },
  verifiedHoursTotal: { type: Number, default: 0 },
  capacityCeiling: { type: Number, default: 40 }, // Configurable default (e.g., 40 hrs/week)
  activeIssueCount: { type: Number, default: 0 },
  lastActivityAt: { type: Date, default: null }
}, { timestamps: true });

DeveloperCapacitySchema.index({ teamId: 1, committedHours: -1 });

module.exports = mongoose.model('DeveloperCapacity', DeveloperCapacitySchema);
