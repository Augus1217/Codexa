const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const GithubEvent = require('../models/githubEvent');
const EventOutbox = require('../models/eventOutbox');

// Middleware to capture the raw body for signature verification
// This is already assumed to be done at the app level if mounted correctly,
// but we do the signature verification here.
router.post('/', async (req, res) => {
    const signature = req.headers['x-hub-signature-256'];
    const eventType = req.headers['x-github-event'];
    const deliveryId = req.headers['x-github-delivery'];

    if (!signature || !eventType || !deliveryId) {
        return res.status(400).json({ error: 'Missing GitHub webhook headers' });
    }

    const secret = process.env.GITHUB_WEBHOOK_SECRET || process.env.GITHUB_APP_SECRET || 'test_secret';

    // req.rawBody is expected to be populated by the main index.js using express.json({ verify: ... })
    const payload = req.rawBody ? req.rawBody.toString() : JSON.stringify(req.body);
    
    // Verify signature
    const hmac = crypto.createHmac('sha256', secret);
    const digest = 'sha256=' + hmac.update(payload).digest('hex');

    // In a real production environment, use crypto.timingSafeEqual
    if (signature !== digest && process.env.NODE_ENV !== 'development') {
        // We log the mismatch but return 200 to GitHub to prevent retries for invalid secrets if they keep coming
        console.error('[Webhook] Signature mismatch');
        return res.status(401).json({ error: 'Signature mismatch' });
    }

    try {
        // Save the raw event for idempotency and audit (Phase 7 - GitHub Intelligence)
        const eventRecord = await GithubEvent.findOneAndUpdate(
            { githubEventId: deliveryId },
            {
                githubEventId: deliveryId,
                eventType: eventType,
                payload: req.body,
                processed: false
            },
            { upsert: true, returnDocument: 'after' }
        );

        // Put into Outbox to decouple the fast webhook response from heavy DB/queue logic
        await EventOutbox.create({
            type: 'GITHUB_WEBHOOK_EVENT',
            payload: {
                eventId: eventRecord._id,
                githubEventId: deliveryId,
                eventType: eventType
            }
        });

        // Trigger outbox processor asynchronously
        const { processOutbox } = require('../workers/outboxProcessor');
        processOutbox().catch(err => console.error("[Webhook] Outbox processing error:", err));

        return res.status(200).json({ success: true, message: 'Event received and queued' });
    } catch (error) {
        console.error('[Webhook] Error processing webhook:', error);
        return res.status(500).json({ error: 'Internal server error processing webhook' });
    }
});

module.exports = router;
