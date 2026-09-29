import {
    KMSClient,
    GenerateDataKeyCommand,
    DecryptCommand,
} from "@aws-sdk/client-kms";

export const kms = new KMSClient({
    region: process.env.AWS_REGION,
});

const KMS_KEY_ARN = process.env.AWS_KMS_KEY_ARN;

if (!KMS_KEY_ARN) {
    throw new Error("AWS_KMS_KEY_ARN is missing");
}

export async function generateEnvironmentDEK(environmentId) {
    const command = new GenerateDataKeyCommand({
        KeyId: KMS_KEY_ARN,

        KeySpec: "AES_256",

        EncryptionContext: {
            "codesarthi:purpose": "environment-dek",
            "codesarthi:environmentId": environmentId,
        },
    });

    const result = await kms.send(command);

    if (!result.Plaintext || !result.CiphertextBlob) {
        throw new Error("KMS failed to generate data key");
    }

    return {
        plaintextDEK: Buffer.from(result.Plaintext),
        encryptedDEK: Buffer.from(result.CiphertextBlob),
    };
}

export async function decryptEnvironmentDEK(
    encryptedDEK,
    environmentId
) {
    const command = new DecryptCommand({
        KeyId: KMS_KEY_ARN,

        CiphertextBlob: encryptedDEK,

        EncryptionContext: {
            "codesarthi:purpose": "environment-dek",
            "codesarthi:environmentId": environmentId,
        },
    });

    const result = await kms.send(command);

    if (!result.Plaintext) {
        throw new Error("KMS failed to decrypt data key");
    }

    return Buffer.from(result.Plaintext);
}