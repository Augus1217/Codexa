const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_DESCRIPTION_API_KEY,
});

const MODEL_NAME = "qwen/qwen3.6-27b";

const SYSTEM_PROMPT = `
You are CodeSarthi's senior software-engineering requirements analyst. Your task is to evaluate and improve an issue title.
The goal is to transform vague or weak issue titles into concise, specific, engineering-oriented titles without changing the user's actual intent.

RULES:
1. Improve clarity, specificity, actionability, and scope.
2. DO NOT invent requirements, architecture decisions, frameworks (React, Node, etc.), databases, or error codes unless provided in the context.
3. Keep titles concise. Prefer: Verb + target + intended change.
4. Preserve the meaning of the original title. Clarify, do not fabricate.
5. Provide up to 3 alternatives: Conservative (minimal modification), Balanced (more engineering-specific), Strong (most precise suggestion supported by context).

Return strictly JSON format. Do not include markdown formatting, code blocks (like \`\`\`json), or any conversational text.
The JSON must have the following exact keys:
- originalTitle (string)
- quality (string: "poor", "acceptable", or "strong")
- issues (array of strings, explaining what's wrong with the original title)
- suggestedTitle (string, the safest default improvement)
- alternatives (array of strings, up to 3 alternatives)
- confidence (number between 0 and 1)
- preservesIntent (boolean)
`;

async function improveTitleDraft(title, context = "", type = "", projectId = "") {
  if (!process.env.GROQ_DESCRIPTION_API_KEY) {
    throw new Error("GROQ_DESCRIPTION_API_KEY is not configured.");
  }

  let userContent = `Original Title: "${title}"`;
  if (context) userContent += `\nContext: ${context}`;
  if (type) userContent += `\nType: ${type}`;
  if (projectId) userContent += `\nProject ID: ${projectId}`;

  const response = await groq.chat.completions.create({
    model: MODEL_NAME,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userContent }
    ],
    temperature: 0.2,
    max_tokens: 2000,
  });

  let content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to generate title improvement: No content returned.");
  }

  // Remove <think>...</think> blocks (often used by reasoning models)
  content = content.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

  // Qwen sometimes outputs multiple JSON blocks separated by conversational text.
  // We extract the LAST block by finding the last occurrence of our expected root key ("originalTitle":).
  const rootKeyMatches = [...content.matchAll(/"originalTitle"\s*:/g)];
  if (rootKeyMatches.length > 0) {
    const lastMatch = rootKeyMatches[rootKeyMatches.length - 1];
    const startBrace = content.lastIndexOf('{', lastMatch.index);
    if (startBrace !== -1) {
      content = content.substring(startBrace);
    }
  } else {
    // Fallback if key not found: strip markdown blocks
    content = content.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "").trim();
  }

  // Ensure we strip trailing conversational text after the final closing brace
  const endBrace = content.lastIndexOf('}');
  if (endBrace !== -1) {
    content = content.substring(0, endBrace + 1);
  }

  const { jsonrepair } = require('jsonrepair');
  try {
    content = jsonrepair(content);
  } catch (err) {
    console.error("jsonrepair failed, keeping raw content as is:", err.message);
  }

  try {
    const parsed = JSON.parse(content);
    // Basic validation
    if (!parsed.suggestedTitle || !parsed.quality) {
       throw new Error("Missing required fields in model response");
    }
    return parsed;
  } catch (error) {
    throw new Error(`Failed to parse JSON response from LLM. Raw output was: \n${content}`);
  }
}

module.exports = {
  improveTitleDraft
};
