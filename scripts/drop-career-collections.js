const mongoose = require('mongoose');
require('dotenv').config({ path: '../Backend/.env' });

/**
 * Migration Script: Drop Career Arena Collections
 * 
 * Usage:
 * node drop-career-collections.js           # Dry run (checks if collection exists)
 * node drop-career-collections.js --confirm # Actually drops the collection
 */

async function run() {
    const isDryRun = !process.argv.includes('--confirm');
    
    if (isDryRun) {
        console.log('DRY RUN: Checking for collections to drop. Use --confirm to actually drop.');
    } else {
        console.log('ACTIVE RUN: Will drop collections.');
    }

    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/codesarthi');
        console.log('Connected to MongoDB.');

        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        const collectionNames = collections.map(c => c.name);

        const targetCollection = 'resumeprofiles';

        if (collectionNames.includes(targetCollection)) {
            console.log(`Found collection: ${targetCollection}`);
            if (!isDryRun) {
                await db.dropCollection(targetCollection);
                console.log(`✅ Dropped collection: ${targetCollection}`);
            } else {
                console.log(`⚠️  (Dry run) Would drop: ${targetCollection}`);
            }
        } else {
            console.log(`Collection ${targetCollection} does not exist. Nothing to do.`);
        }

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}

run();
