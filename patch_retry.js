const fs = require('fs');
const file = '/Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/aiWork.js';
let content = fs.readFileSync(file, 'utf8');

const injection = `
// --- INJECTED RETRY LOGIC ---
const originalCreate = client.chat.completions.create.bind(client.chat.completions);
client.chat.completions.create = async (params) => {
  let attempts = 0;
  const maxAttempts = 3;
  while (attempts < maxAttempts) {
    attempts++;
    try {
      const completion = await originalCreate(params);
      
      if (params.response_format && params.response_format.type === "json_object") {
        const rawText = completion?.choices?.[0]?.message?.content;
        if (rawText && rawText.trim() !== "") {
          const cleanedText = rawText.replace(/\\\`\\\`\\\`json/gi, "").replace(/\\\`\\\`\\\`/g, "").trim();
          JSON.parse(cleanedText); // throws if invalid
        }
      }
      return completion;
    } catch (error) {
      console.warn(\`[AI Retry] Attempt \${attempts} failed for model \${params.model}: \${error.message}\`);
      if (attempts >= maxAttempts) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
    }
  }
};
// ----------------------------
`;

// Insert right after client initialization
const target = 'const { userAuth } = require("../middlewares/userAuth");';
if (content.includes(target) && !content.includes('INJECTED RETRY LOGIC')) {
  content = content.replace(target, injection + '\n' + target);
  fs.writeFileSync(file, content);
  console.log("Successfully patched retry logic.");
} else {
  console.log("Target not found or already patched.");
}
