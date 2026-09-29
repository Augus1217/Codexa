import crypto from "node:crypto";

export function encryptSecret(dek, plaintext, aad) {
    if (!Buffer.isBuffer(dek) || dek.length !== 32) {
        throw new Error("DEK must be a 32-byte Buffer");
    }

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
        "aes-256-gcm",
        dek,
        iv
    );

    // AAD is authenticated but not encrypted
    cipher.setAAD(Buffer.from(aad, "utf8"));

    const ciphertext = Buffer.concat([
        cipher.update(plaintext, "utf8"),
        cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return {
        ciphertext: ciphertext.toString("base64"),
        iv: iv.toString("base64"),
        authTag: authTag.toString("base64"),
    };
}

export function decryptSecret(dek, encrypted, aad) {
    if (!Buffer.isBuffer(dek) || dek.length !== 32) {
        throw new Error("DEK must be a 32-byte Buffer");
    }

    const iv = Buffer.from(encrypted.iv, "base64");
    const ciphertext = Buffer.from(
        encrypted.ciphertext,
        "base64"
    );
    const authTag = Buffer.from(
        encrypted.authTag,
        "base64"
    );

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        dek,
        iv
    );

    // Must use the exact same AAD used during encryption
    decipher.setAAD(Buffer.from(aad, "utf8"));

    // Verify integrity/authenticity
    decipher.setAuthTag(authTag);

    const plaintext = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final(),
    ]);

    return plaintext.toString("utf8");
}