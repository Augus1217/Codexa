const { Queue, Worker, QueueEvents } = require('bullmq');
const Redis = require('ioredis');
require('dotenv').config();

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null
});

connection.on('error', (err) => {
    console.error('[Redis] Connection error in queue config:', err);
});

// Set the maxmemory-policy to noeviction to make BullMQ happy and avoid warnings
connection.on('ready', () => {
    connection.config('SET', 'maxmemory-policy', 'noeviction').catch((err) => {
        console.warn('[Redis] Could not set maxmemory-policy to noeviction. If you see BullMQ warnings, please configure this manually on your Redis server.', err.message);
    });
});

module.exports = { connection };
