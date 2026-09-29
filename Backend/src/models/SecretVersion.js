const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SecretVersionSchema = new Schema({
  secretId: { type: Schema.Types.ObjectId, ref: 'Secret', required: true },
  version: { type: Number, required: true },

  encryptedValue: {
    ciphertext: { type: String, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    encryptedDataKey: { type: String, required: true },
    kmsKeyId: { type: String, required: true },
    algorithm: { type: String, default: 'aes-256-gcm' }
  },

  createdBy: { type: Schema.Types.ObjectId, ref: 'Users', required: true },

  revokedAt: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Unique version per secret
SecretVersionSchema.index({ secretId: 1, version: 1 }, { unique: true });
// Fast current version lookup
SecretVersionSchema.index({ secretId: 1, isActive: 1 });

module.exports = mongoose.model("SecretVersion", SecretVersionSchema);
