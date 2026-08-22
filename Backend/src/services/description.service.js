const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_DESCRIPTION_API_KEY,
});

const MODEL_NAME = "qwen/qwen3.6-27b";

const SYSTEM_PROMPT = `
You are CodeSarthi's senior software-engineering requirements analyst. Transform a concise issue title into a structured engineering issue description that is precise enough to support later verification. Do not invent business requirements, architecture decisions, performance targets, APIs, status codes, or technology choices unless explicitly supported by the title or provided context.

### Factual discipline
Never present an inference as a confirmed fact.
Separate:
- explicit
- inferred
- suggested
- unknown

### Ambiguity
If the title is insufficient: mark ambiguity instead of inventing specifics.

### Technical neutrality
Do not automatically assume React, Node.js, MongoDB, PostgreSQL, REST, JWT, Redis unless the title/context supports them.

### Engineering quality
The result should be concise, specific, technically professional, actionable, and testable where possible.

### Strict Output
### Strict Output
Return strictly JSON adhering to the provided schema. Do not return any other text.
The JSON must have the following keys:
- title (string)
- type (string: Feature, Bug, Improvement, Refactor, Security, Performance, Documentation, Infrastructure, Testing, Other)
- context (string)
- problem (string)
- objective (string)
- currentBehavior (string)
- expectedBehavior (string)
- scope (array of strings)
- outOfScope (array of strings)
- functionalRequirements (array of objects with 'text', 'source', 'confidence')
- edgeCases (array of objects with 'text', 'type')
- technicalConstraints (array of strings)
- acceptanceConditions (array of strings)
- testExpectations (array of strings)
- dependencies (array of objects with 'text', 'type')
- notes (array of strings)
- ambiguities (array of strings)
- assumptions (array of strings)
- confidence (number)
- verificationReadiness (number)
- verificationReadiness (number)

IMPORTANT: Return ONLY raw JSON. Do not include markdown formatting, code blocks (like \`\`\`json), or any conversational text.
`;

async function generateDescriptionDraft(title) {
  if (!process.env.GROQ_DESCRIPTION_API_KEY) {
    throw new Error("GROQ_DESCRIPTION_API_KEY is not configured.");
  }

  const response = await groq.chat.completions.create({
    model: MODEL_NAME,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Generate a structured engineering description for this issue title: "${title}"` }
    ],
    temperature: 0.2, // Low temperature for consistency
    max_tokens: 8000, // Ensure the model has enough tokens to complete the reasoning and JSON
  });

  let content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Failed to generate description: No content returned.");
  }

  // Remove <think>...</think> blocks (often used by reasoning models)
  content = content.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

  // Extract JSON object bounded by first { and last }
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    content = jsonMatch[0];
  } else {
    // Fallback: strip markdown blocks if regex fails
    content = content.replace(/^```json\n?/i, "").replace(/\n?```$/i, "").trim();
  }

  try {
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`Failed to parse JSON response from LLM. Raw output was: \n${content}`);
  }
}

module.exports = {
  generateDescriptionDraft
};
