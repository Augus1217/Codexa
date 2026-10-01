/**
 * KMS Service — AWS KMS integration for envelope encryption.
 * 
 * Responsibilities:
 * - GenerateDataKey: Get a new DEK (plaintext + encrypted) from KMS
 * - Decrypt wrapped DEK: Recover plaintext DEK from encrypted form
 * - Validate KMS key configuration
 * 
 * SECURITY: KMS credentials are server-side only. Never exposed to frontend.
 */

const { KMSClient, GenerateDataKeyCommand, DecryptCommand } = require('@aws-sdk/client-kms');

let _kmsClient = null;

function getKmsClient() {
  if (!_kmsClient) {
    let region = process.env.AWS_REGION || 'ap-south-1';
    
    // Extract region from ARN if AWS_KMS_KEY_ID is an ARN
    const keyId = process.env.AWS_KMS_KEY_ID;
    if (keyId && keyId.startsWith('arn:aws:kms:')) {
      const parts = keyId.split(':');
      if (parts.length >= 4) {
        region = parts[3]; // The 4th part of the ARN is the region
      }
    }

    const config = {
      region: region,
    };

    // In production on AWS infrastructure, prefer IAM role-based auth (no explicit keys needed).
    // For local development, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are read
    // automatically by the AWS SDK from environment variables or ~/.aws/credentials.
    _kmsClient = new KMSClient(config);
  }
  return _kmsClient;
}

function getKmsKeyId() {
  const keyId = process.env.AWS_KMS_KEY_ID;
  if (!keyId) {
    throw new Error('AWS_KMS_KEY_ID environment variable is not configured');
  }
  return keyId;
}

/**
 * Generate a new data encryption key (DEK) using AWS KMS.
 * Returns { plaintextKey: Buffer, encryptedKey: Buffer, kmsKeyId: string }
 * 
 * The plaintext key MUST be used only in memory and never persisted.
 */
async function generateDataKey() {
  const client = getKmsClient();
  const kmsKeyId = getKmsKeyId();

  const command = new GenerateDataKeyCommand({
    KeyId: kmsKeyId,
    KeySpec: 'AES_256', // 256-bit key for AES-256-GCM
  });

  const response = await client.send(command);

  return {
    plaintextKey: Buffer.from(response.Plaintext),
    encryptedKey: Buffer.from(response.CiphertextBlob),
    kmsKeyId: kmsKeyId,
  };
}

/**
 * Decrypt a previously encrypted data key using AWS KMS.
 * @param {Buffer|string} encryptedKey - The encrypted DEK (base64 string or Buffer)
 * @returns {Buffer} The plaintext DEK — use only in memory, never persist.
 */
async function decryptDataKey(encryptedKey) {
  const client = getKmsClient();

  const keyBuffer = typeof encryptedKey === 'string'
    ? Buffer.from(encryptedKey, 'base64')
    : encryptedKey;

  const command = new DecryptCommand({
    CiphertextBlob: keyBuffer,
  });

  const response = await client.send(command);
  return Buffer.from(response.Plaintext);
}

/**
 * Validate KMS configuration is properly set up.
 * @returns {{ valid: boolean, error?: string }}
 */
function validateKmsConfig() {
  try {
    getKmsKeyId();
    getKmsClient();
    return { valid: true };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

module.exports = {
  generateDataKey,
  decryptDataKey,
  validateKmsConfig,
};
