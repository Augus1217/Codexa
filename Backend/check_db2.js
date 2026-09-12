const mongoose = require('mongoose');

async function run() {
    try {
        await mongoose.connect("mongodb+srv://Vineet_Chandel:MONGO_vineet1234@first-db.pavdvuh.mongodb.net/CodeSarthi");
        const VerificationResult = require('./src/models/verificationResult.js');
        const latest = await VerificationResult.findOne().sort({ createdAt: -1 });
        if (latest) {
            console.log(JSON.stringify(latest.agentObservability, null, 2));
        } else {
            console.log("No results in DB");
        }
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
run();
