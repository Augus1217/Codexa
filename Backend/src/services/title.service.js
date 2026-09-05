const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_DESCRIPTION_API_KEY,
});

const MODEL_NAME = "groq/compound-mini";

const SYSTEM_PROMPT = `
You are CodeSarthi's senior software-engineering requirements analyst. Your task is to evaluate and improve an issue title.
The goal is to transform vague or weak issue titles into concise, specific, engineering-oriented titles without changing the user's actual intent.

RULES:
1. Improve clarity, specificity, actionability, and scope.
2. DO NOT invent requirements, architecture decisions, frameworks (React, Node, etc.), databases, or error codes unless provided in the context.
3. Keep titles concise. Prefer: Verb + target + intended change.
4. Preserve the meaning of the original title. Clarify, do not fabricate.
5. Provide up to 3 alternatives: Conservative (minimal modification), Balanced (more engineering-specific), Strong (most precise suggestion supported by context).

Return strictly JSON format.
CRITICAL: DO NOT GENERATE <think> BLOCKS OR INTERNAL MONOLOGUE. Output the JSON object immediately.
Do not include markdown formatting, code blocks (like \`\`\`json), or any conversational text.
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

  const truncateText = (text, maxLength) => {
    if (!text) return "";
    return text.length > maxLength ? text.substring(0, maxLength) + "...(truncated)" : text;
  };

  let userContent = `Original Title: "${title}"`;
  if (context) userContent += `\nContext: ${truncateText(context, 2000)}`;
  if (type) userContent += `\nType: ${truncateText(type, 100)}`;
  if (projectId) userContent += `\nProject ID: ${truncateText(projectId, 100)}`;

  let response;
  let retries = 3;
  let delay = 1000;

  while (retries > 0) {
    try {
      response = await groq.chat.completions.create({
        model: MODEL_NAME,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userContent }
        ],
        temperature: 0.2,
        max_tokens: 500,
      });
      break;
    } catch (error) {
      if ((error.status === 429 || error.status === 503) && retries > 1) {
        console.warn(`Groq API error (${error.status}), retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2;
        retries--;
      } else {
        throw error;
      }
    }
  }

  let content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to generate title improvement: No content returned.");
  }

  function extractJsonObject(content) {
    if (!content || typeof content !== "string") {
      throw new Error("LLM returned empty or invalid content.");
    }
  
    let cleaned = content
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .trim();
  
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
    cleaned = cleaned.replace(/\s*```$/i, "");
    cleaned = cleaned.trim();
  
    try {
      let parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object') {
         parsed = parsed[0];
      }
      return parsed;
    } catch (_) {}
  
    const start = cleaned.indexOf("{");
    if (start === -1) {
      throw new Error("No JSON object found in LLM response.");
    }
  
    let depth = 0;
    let inString = false;
    let escaped = false;
  
    for (let i = start; i < cleaned.length; i++) {
      const char = cleaned[i];
  
      if (escaped) {
        escaped = false;
        continue;
      }
      if (char === "\\") {
        escaped = true;
        continue;
      }
      if (char === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;
  
      if (char === "{") depth++;
      if (char === "}") depth--;
  
      if (depth === 0) {
        const candidate = cleaned.slice(start, i + 1);
        try {
          let parsed = JSON.parse(candidate);
          if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object') {
             parsed = parsed[0];
          }
          return parsed;
        } catch (_) {}
      }
    }
  
    try {
      let textToRepair = cleaned;
      if (start !== -1) {
         const end = cleaned.lastIndexOf("}");
         if (end > start) {
           textToRepair = cleaned.substring(start, end + 1);
         }
      }
      const { jsonrepair } = require("jsonrepair");
      const repaired = jsonrepair(textToRepair);
      let parsed = JSON.parse(repaired);
      if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object') {
         parsed = parsed[0];
      }
      return parsed;
    } catch (error) {
      throw new Error(`Failed to parse JSON response from LLM: ${error.message}. Raw output was: \n${content}`);
    }
  }

  try {
    const parsed = extractJsonObject(content);
    
    // Fallbacks for truncated responses
    if (!parsed.suggestedTitle && parsed.alternatives?.length > 0) {
        parsed.suggestedTitle = parsed.alternatives[0];
    }
    
    if (!parsed.suggestedTitle) {
       parsed.suggestedTitle = title;
    }
    
    if (!parsed.quality) {
       parsed.quality = 'acceptable';
    }
    
    return parsed;
  } catch (error) {
    throw new Error(`Failed to parse JSON response from LLM. ${error.message}`);
  }
}

module.exports = {
  improveTitleDraft
};
