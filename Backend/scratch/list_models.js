const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: process.env.GROQ_VERIFICATION_API_KEY || process.env.GROQ_CONTRACT_API_KEY || process.env.GROQ_API_KEY });

async function listModels() {
    try {
        const models = await groq.models.list();
        console.log("Available Groq Models:", models.data.map(m => m.id));
    } catch (e) {
        console.error("Failed to list models:", e.message);
    }
}
listModels();
