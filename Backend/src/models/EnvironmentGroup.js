const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const EnvironmentGroupSchema = new Schema({
  teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, maxlength: 500, default: '' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
}, { timestamps: true });

module.exports = mongoose.model('EnvironmentGroup', EnvironmentGroupSchema);
