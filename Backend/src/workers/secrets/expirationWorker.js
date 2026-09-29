/**
 * Expiration Worker — Checks for expired secrets.
 * 
 * SECURITY: NEVER load plaintext during expiration checks.
 * Works entirely on metadata (Secret model).
 */

const { Worker, Queue } = require('bullmq');
const { connection } = require('../../configs/queue');
const Secret = require('../../models/Secret');
const auditService = require('../../services/secrets/auditService');

console.log('[DEBUG] Connection in expirationWorker:', connection ? 'DEFINED' : 'UNDEFINED', connection);

// Create the expiration queue
const expirationQueue = new Queue('secret-expiration', { connection });

// Schedule the daily check job if it doesn't exist
async function scheduleDailyCheck() {
    await expirationQueue.add(
        'check-expirations',
        {},
        {
            repeat: { pattern: '0 0 * * *' }, // Every day at midnight
            jobId: 'daily-expiration-check'
        }
    );
}

const expirationWorker = new Worker(
    'secret-expiration',
    async (job) => {
        if (job.name === 'check-expirations') {
            const now = new Date();
            
            // Find all active secrets that have expired
            const expiredSecrets = await Secret.find({
                isActive: true,
                expiresAt: { $lt: now, $ne: null }
            });
            
            for (const secret of expiredSecrets) {
                // We do NOT silently delete or reveal the secret here.
                // We emit an audit event and can trigger notifications.
                
                await auditService.recordAuditEvent({
                    teamId: secret.teamId,
                    projectId: secret.projectId,
                    environmentId: secret.environmentId,
                    actorId: secret.createdBy, // System action, attribute to creator or a system ID
                    action: 'SECRET_EXPIRED',
                    resourceType: 'secret',
                    resourceId: secret._id,
                    metadata: { key: secret.key, expiredAt: secret.expiresAt }
                });
                
                // TODO: Dispatch a notification via NotificationDispatcher
                // notificationDispatcher.dispatchEvent('SECRET_EXPIRED', { ... })
            }
            
            return { processed: expiredSecrets.length };
        }
    },
    { connection }
);

expirationWorker.on('failed', (job, err) => {
    console.error(`[ExpirationWorker] Job ${job.id} failed:`, err.message);
});

module.exports = {
    expirationQueue,
    scheduleDailyCheck
};
