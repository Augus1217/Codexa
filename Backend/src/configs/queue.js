const { Queue, Worker, QueueEvents } = require('bullmq');
const Redis = require('ioredis');
require('dotenv').config();

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null
});

connection.on('error', (err) => {
    console.error('[Redis] Connection error in queue config:', err);
});

module.exports = { connection };
