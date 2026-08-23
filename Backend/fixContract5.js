require('dotenv').config();
const mongoose = require('mongoose');
require('./src/models/project');
const { generateContractForIssue } = require('./src/services/contractGenerationService');

async function fix() {
    try {
        await mongoose.connect(process.env.DB_LINK);
        console.log("Connected to DB, generating contract...");
        const contract = await generateContractForIssue('6a8a6d94fae6810f411daae3');
        console.log("Success! Contract generated.");
    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        mongoose.disconnect();
    }
}

fix();
