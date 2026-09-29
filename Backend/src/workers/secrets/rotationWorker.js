/**
 * Secret Rotation Worker — Architecture for asynchronous secret rotation.
 * 
 * SECURITY:
 * - Queue payload ONLY contains IDs, never the secret value.
 * - Retrieves encrypted material via secretsService logic.
 */

const { Worker, Queue } = require('bullmq');
const { connection } = require('../../configs/queue');
const Secret = require('../../models/Secret');
const auditService = require('../../services/secrets/auditService');

// Create the rotation queue
const rotationQueue = new Queue('secret-rotation', { connection });

const rotationWorker = new Worker(
    'secret-rotation',
    async (job) => {
        const { secretId, environmentId, projectId, provider } = job.data;
        
        if (!secretId || !environmentId) {
            throw new Error('Missing identifiers in rotation job payload');
        }

        const secret = await Secret.findOne({ _id: secretId, isActive: true });
        if (!secret) throw new Error('Active secret not found');

        // Note: For a full implementation, we would integrate provider-specific API calls here
        // (e.g., calling AWS SDK to rotate an access key, or GitHub API to rotate a token)
        
        // Mock rotation logic for architecture template:
        console.log(`[RotationWorker] Executing rotation for secret ${secret.key} via provider ${provider}`);
        
        // 1. Get new credential from provider
        // 2. Encrypt new credential via cryptoService
        // 3. Create new SecretVersion
        // 4. Update Secret currentVersion
        
        await auditService.recordAuditEvent({
            teamId: secret.teamId,
            projectId: secret.projectId,
            environmentId: secret.environmentId,
            actorId: secret.updatedBy,
            action: 'SECRET_ROTATED',
            resourceType: 'secret',
            resourceId: secret._id,
            metadata: { key: secret.key, provider }
        });

        return { success: true, key: secret.key };
    },
    { connection }
);

rotationWorker.on('failed', (job, err) => {
    console.error(`[RotationWorker] Job ${job.id} failed:`, err.message);
    
    // Log failure to audit trail
    if (job.data && job.data.secretId) {
        auditService.recordAuditEvent({
            teamId: job.data.teamId,
            projectId: job.data.projectId,
            environmentId: job.data.environmentId,
            actorId: job.data.userId || null,
            action: 'SECRET_ROTATED',
            resourceType: 'secret',
            resourceId: job.data.secretId,
            metadata: { error: err.message },
            success: false
        }).catch(console.error);
    }
});

module.exports = {
    rotationQueue
};
