const OpenAI = require("openai");

const aiClient = new OpenAI({
    apiKey: process.env.GEMINI_VERIFICATION_ENGINE_API_KEY || process.env.GEMINI_CHAT_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

async function run() {
    try {
        const response = await aiClient.chat.completions.create({
            model: "gemini-2.5-pro",
            messages: [{ role: "user", content: "test" }]
        });
        console.log(response);
    } catch (e) {
        console.error("ERROR:", e.message);
    }
}
run();
