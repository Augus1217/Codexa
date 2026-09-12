const mongoose = require('mongoose');

async function run() {
    try {
        await mongoose.connect("mongodb+srv://Vineet_Chandel:MONGO_vineet1234@first-db.pavdvuh.mongodb.net/CodeSarthi");
        const VerificationResult = require('./src/models/verificationResult.js');
        const VerificationContract = require('./src/models/verificationContract.js');
        const latest = await VerificationResult.findOne().sort({ createdAt: -1 });
        if (latest) {
            console.log("Judge Contract Item IDs:", latest.judgeVerdict.contract_items.map(ji => ji.contract_item_id));
            const contract = await VerificationContract.findById(latest.contractId);
            console.log("Contract Checkpoint IDs (from original DB):", contract.checkpoints.map(cp => cp._id.toString()));
            
            console.log("Evidence Package input Hash (latest run):", latest.inputHash);
        }
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
run();
