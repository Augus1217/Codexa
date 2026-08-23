require('dotenv').config();
const mongoose = require('mongoose');
const VerificationContract = require('./src/models/verificationContract');

async function check() {
    try {
        await mongoose.connect(process.env.DB_LINK);
        const contract = await VerificationContract.findOne().sort({ createdAt: -1 });
        if (contract) {
            console.log("Contract summary:", contract.summary);
            console.log("Edge Cases:", contract.edgeCases);
            console.log("Evidence Req:", contract.evidenceRequirements);
            console.log("Test Exp:", contract.testExpectations);
            console.log("Raw doc keys:", Object.keys(contract.toJSON()));
        } else {
            console.log("No contract found.");
        }
    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        mongoose.disconnect();
    }
}

check();
