/**
 * Crypto Service — AES-256-GCM envelope encryption using Node.js native crypto.
 * 
 * Responsibilities:
 * - Encrypt plaintext using a DEK from KMS
 * - Decrypt ciphertext using a recovered DEK
 * - Generate cryptographically secure random IVs
 * 
 * SECURITY:
 * - Uses AES-256-GCM (authenticated encryption)
 * - Fresh random IV for every encryption operation — never reused
 * - Plaintext DEK exists only in memory during crypto operations
 * - No plaintext is ever logged or persisted
 */

const crypto = require('crypto');
const kmsService = require('./kmsService');

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96-bit IV recommended for GCM
const AUTH_TAG_LENGTH = 16; // 128-bit auth tag

/**
 * Encrypt a plaintext secret value using envelope encryption.
 * 
 * Flow:
 * 1. Request a new data key from AWS KMS
 * 2. Use the plaintext DEK to AES-256-GCM encrypt the secret
 * 3. Store { ciphertext, iv, authTag, encryptedDataKey, kmsKeyId, algorithm }
 * 4. The plaintext DEK is discarded after this function returns
 * 
 * @param {string} plaintext - The secret value to encrypt
 * @returns {Object} Encrypted payload for storage in MongoDB
 */
async function encryptSecret(plaintext) {
  // Step 1: Get a fresh data key from KMS
  const { plaintextKey, encryptedKey, kmsKeyId } = await kmsService.generateDataKey();

  try {
    // Step 2: Generate a cryptographically random IV
    const iv = crypto.randomBytes(IV_LENGTH);

    // Step 3: Encrypt with AES-256-GCM
    const cipher = crypto.createCipheriv(ALGORITHM, plaintextKey, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });

    let ciphertext = cipher.update(plaintext, 'utf8', 'base64');
    ciphertext += cipher.final('base64');
    const authTag = cipher.getAuthTag();

    return {
      ciphertext,
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64'),
      encryptedDataKey: encryptedKey.toString('base64'),
      kmsKeyId,
      algorithm: ALGORITHM,
    };
  } finally {
    // Step 4: Zero out the plaintext key from memory
    plaintextKey.fill(0);
  }
}

/**
 * Decrypt an encrypted secret payload using envelope encryption.
 * 
 * Flow:
 * 1. Decrypt the wrapped DEK via AWS KMS
 * 2. Use the recovered plaintext DEK to AES-256-GCM decrypt
 * 3. The plaintext DEK is discarded after this function returns
 * 
 * @param {Object} encryptedPayload - { ciphertext, iv, authTag, encryptedDataKey, kmsKeyId, algorithm }
 * @returns {string} The original plaintext secret value
 */
async function decryptSecret(encryptedPayload) {
  const { ciphertext, iv, authTag, encryptedDataKey } = encryptedPayload;

  // Step 1: Recover the plaintext DEK from KMS
  const plaintextKey = await kmsService.decryptDataKey(encryptedDataKey);

  try {
    // Step 2: Decrypt with AES-256-GCM
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      plaintextKey,
      Buffer.from(iv, 'base64'),
      { authTagLength: AUTH_TAG_LENGTH }
    );

    decipher.setAuthTag(Buffer.from(authTag, 'base64'));

    let plaintext = decipher.update(ciphertext, 'base64', 'utf8');
    plaintext += decipher.final('utf8');

    return plaintext;
  } finally {
    // Step 3: Zero out the plaintext key from memory
    plaintextKey.fill(0);
  }
}

module.exports = {
  encryptSecret,
  decryptSecret,
  ALGORITHM,
};
