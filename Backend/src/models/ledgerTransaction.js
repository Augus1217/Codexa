const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const LedgerTransactionSchema = new Schema({
  developerId: { type: Schema.Types.ObjectId, ref: 'Users', default: null }, // Null for ALLOCATE
  issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true },
  contractId: { type: Schema.Types.ObjectId, ref: 'VerificationContract', default: null },
  type: {
    type: String,
    enum: ['ALLOCATE', 'ASSIGN', 'VERIFY', 'REJECT', 'NEEDS_HUMAN_REVIEW', 'REASSIGN', 'REVISE'],
    required: true
  },
  hours: { type: Number, required: true }, // Signed (positive adds load, negative reduces load)
  resultingBalance: { type: Number, required: true, default: 0 },
  reason: { type: String, default: '' },
  reassignmentGroupId: { type: String, default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Users', default: null },
}, { timestamps: true });

// Ledger is append-only.
LedgerTransactionSchema.pre('updateOne', function (next) {
  next(new Error('LedgerTransaction is append-only. Updates are not allowed.'));
});
LedgerTransactionSchema.pre('findOneAndUpdate', function (next) {
  next(new Error('LedgerTransaction is append-only. Updates are not allowed.'));
});

// Indexes for fast retrieval
LedgerTransactionSchema.index({ developerId: 1, createdAt: -1 });
LedgerTransactionSchema.index({ issueId: 1, createdAt: -1 });

module.exports = mongoose.model('LedgerTransaction', LedgerTransactionSchema);
