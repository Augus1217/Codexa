const mongoose = require('mongoose');

async function run() {
    try {
        await mongoose.connect("mongodb+srv://Vineet_Chandel:MONGO_vineet1234@first-db.pavdvuh.mongodb.net/CodeSarthi");
        const VerificationResult = require('./src/models/verificationResult.js');
        const latest = await VerificationResult.findOne().sort({ createdAt: -1 });
        if (latest) {
            console.log("Judge Verdict Keys:", Object.keys(latest.judgeVerdict || {}));
            if (latest.judgeVerdict) {
                console.log("Has contract_items?", !!latest.judgeVerdict.contract_items);
                console.log("Number of contract items:", latest.judgeVerdict.contract_items ? latest.judgeVerdict.contract_items.length : 0);
            }
            console.log("Checkpoint Verdicts length:", latest.checkpointVerdicts ? latest.checkpointVerdicts.length : 0);
        }
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
run();
