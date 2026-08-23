const Groq = require("groq-sdk");
const VerificationContract = require("../models/verificationContract");
const Issue = require("../models/issue");

const groq = new Groq({
    apiKey: process.env.GROQ_CONTRACT_API_KEY,
});

const SYSTEM_PROMPT = `
You are CodeSarthi's Verification Contract AI.

Convert a software issue into a concise, testable, evidence-driven Verification Contract.

CORE RULES:
1. Return ONLY one valid JSON object. No markdown, comments, explanations, or <think> blocks.
2. NEVER invent business requirements, exact status codes, API formats, performance targets, security rules, database fields, UI behavior, file names, or implementation details.
3. Clearly distinguish:
   - "explicit": directly stated or unambiguously required by the issue.
   - "inferred": reasonable engineering verification advice, not a product requirement.
4. Requirements must describe observable completion conditions.
5. Every important requirement must have a verification method or evidence path.
6. Do not duplicate the same information across sections.
7. If the issue is ambiguous, put the missing information in "ambiguities" and lower "readinessScore".
8. Prefer fewer useful entries over repetitive filler.
9. Do not invent details just to fill arrays.
10. Optional fields such as expectedStatusCode must be omitted when not known.

READ THE ISSUE AS THE SOURCE OF TRUTH.
The issue title, description, type, priority, and project context are evidence.
Do not treat generic engineering best practices as explicit requirements.

FIELD RULES:

requirements:
Represent meaningful completion conditions.
Use:
category = functional | behavioral | security | performance | validation | data
priority = Required | Suggested
source = explicit | inferred
confidence = 0-100

"Required" only when the issue explicitly requires it or it is necessary to achieve the stated objective.
Use "Suggested" for engineering recommendations.

checkpoints:
Small verification units.
type = code | test | runtime

edgeCases:
Include only relevant failure/boundary conditions.
Prefer 3-5 meaningful cases when applicable.

expectedBehaviors:
Represent:
condition -> expectedBehavior
Only include expectedStatusCode when explicitly specified or clearly established by the issue.

testExpectations:
Describe concrete tests that should prove the behavior.
Normally cover:
- happy path
- failure/validation path
- important edge case
- regression/integration behavior when relevant

evidenceRequirements:
Use only:
CODE_DIFF
TEST
CI_RESULT
COMMIT
HUMAN_CONFIRMATION

Include practical proof of implementation and verification.

ambiguities:
List only specific missing information that could affect implementation or objective verification.
Return [] when the issue is sufficiently clear.

readinessScore:
0-100 based on how objectively verifiable the issue is:
90-100 = very clear
75-89 = mostly clear
50-74 = important details missing
25-49 = major ambiguity
0-24 = insufficient specification

IMPORTANT:
- Do not invent missing architecture choices.
- Do not assume JWT expiration duration, storage mechanism, refresh tokens, cookie strategy, status codes, signing algorithm, or login UI unless stated.
- Do not assume a specific framework or library.
- If security best practices are suggested, mark them "inferred".

OUTPUT EXACTLY THIS JSON SHAPE:

{
  "summary": "string",
  "preconditions": ["string"],
  "requirements": [
    {
      "description": "string",
      "category": "functional | behavioral | security | performance | validation | data",
      "priority": "Required | Suggested",
      "expectedOutcome": "string",
      "verificationMethod": "string",
      "evidenceTypes": ["CODE_DIFF", "TEST", "CI_RESULT", "COMMIT", "HUMAN_CONFIRMATION"],
      "confidence": 0,
      "source": "explicit | inferred"
    }
  ],
  "checkpoints": [
    {
      "description": "string",
      "type": "code | test | runtime",
      "priority": "Required | Suggested",
      "expectedOutcome": "string",
      "evidenceRequirements": ["CODE_DIFF", "TEST"],
      "verificationMethod": "string",
      "dependencies": [],
      "confidence": 0,
      "source": "explicit | inferred"
    }
  ],
  "edgeCases": [
    {
      "description": "string",
      "required": true,
      "source": "explicit | inferred"
    }
  ],
  "expectedBehaviors": [
    {
      "condition": "string",
      "expectedBehavior": "string",
      "source": "explicit | inferred"
    }
  ],
  "testExpectations": [
    {
      "description": "string",
      "expectedEvidence": ["string"],
      "source": "explicit | inferred"
    }
  ],
  "evidenceRequirements": [
    {
      "type": "CODE_DIFF | TEST | CI_RESULT | COMMIT | HUMAN_CONFIRMATION",
      "description": "string",
      "required": true,
      "source": "explicit | inferred"
    }
  ],
  "ambiguities": ["string"],
  "readinessScore": 0
}

FINAL CHECK:
- Valid JSON
- All top-level fields present
- No hallucinated requirements
- Explicit/inferred classification is correct
- No contradictions
- No duplicate entries
- Ambiguities are specific
- Only output JSON
`;

async function generateContractForIssue(issueId) {
    try {
        const issue = await Issue.findById(issueId).populate('projectId');
        if (!issue) {
            throw new Error(`Issue ${issueId} not found`);
        }
        
        // Truncate descriptions to prevent exceeding the Groq 8000 TPM limit
        const truncateText = (text, maxLength) => {
            if (!text) return "Not provided";
            return text.length > maxLength ? text.substring(0, maxLength) + "... (truncated)" : text;
        };

        const projectDesc = truncateText(issue.projectId?.description, 1500);
        const issueDesc = truncateText(issue.description, 4000);

        console.log(`Generating contract for issue: ${issue.title} (ID: ${issue._id})`);        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: SYSTEM_PROMPT
                },
                {
                    role: "user",
                    content: `
Project:
${issue.projectId?.title || "Unknown"}

Project Description:
${projectDesc}

Issue Type:
${issue.type}

Issue Priority:
${issue.priority}

Issue Title:
${issue.title}

Issue Description:
${issueDesc}
`
                }
            ],
            model: "qwen/qwen3.6-27b",
            temperature: 0.1,
            max_tokens: 2800
        });
        let rawResponse = chatCompletion.choices[0]?.message?.content || "{}";

        // Strip <think> blocks if the model generates reasoning tokens
        rawResponse = rawResponse.replace(/<think>[\s\S]*?<\/think>/g, '');

        // Strip markdown formatting if the model wrapped the JSON
        if (rawResponse.includes('```json')) {
            rawResponse = rawResponse.split('```json')[1].split('```')[0];
        } else if (rawResponse.includes('```')) {
            rawResponse = rawResponse.split('```')[1].split('```')[0];
        }

        // Qwen sometimes outputs multiple JSON blocks separated by conversational text.
        // We extract the LAST block by finding the last occurrence of our expected root key.
        const lastIndex = rawResponse.lastIndexOf('"summary"');
        if (lastIndex !== -1) {
            const startBrace = rawResponse.lastIndexOf('{', lastIndex);
            if (startBrace !== -1) {
                const endBrace = rawResponse.lastIndexOf('}');
                if (endBrace !== -1 && endBrace > startBrace) {
                    rawResponse = rawResponse.substring(startBrace, endBrace + 1);
                } else {
                    rawResponse = rawResponse.substring(startBrace);
                }
            }
        }

        const { jsonrepair } = require('jsonrepair');
        try {
            rawResponse = jsonrepair(rawResponse);
        } catch (err) {
            console.error("jsonrepair failed, keeping rawResponse as is:", err.message);
        }

        const parsedContract = JSON.parse(rawResponse.trim());

        // LLM Fallbacks if the model failed to generate required arrays
        if (!parsedContract.evidenceRequirements || parsedContract.evidenceRequirements.length === 0) {
            parsedContract.evidenceRequirements = [
                { type: 'CODE_DIFF', description: 'Source code changes implement the requested functionality', required: true, source: 'inferred' },
                { type: 'TEST', description: 'Automated tests cover the new logic', required: true, source: 'inferred' },
                { type: 'HUMAN_CONFIRMATION', description: 'Manual verification by QA or reviewer', required: true, source: 'inferred' }
            ];
        }
        if (!parsedContract.edgeCases || parsedContract.edgeCases.length === 0) {
            parsedContract.edgeCases = [
                { description: 'Handle unexpected null, undefined, or malformed inputs safely', required: true, source: 'inferred' },
                { description: 'Gracefully handle API rate limits or network failures', required: false, source: 'inferred' }
            ];
        }
        if (!parsedContract.testExpectations || parsedContract.testExpectations.length === 0) {
            parsedContract.testExpectations = [
                { description: 'Verify standard happy-path execution', expectedEvidence: ['Unit tests passing'], source: 'inferred' },
                { description: 'Verify error handling and failure modes', expectedEvidence: ['Integration tests'], source: 'inferred' }
            ];
        }

        const latestContract = await VerificationContract.findOne({ issueId: issue._id }).sort({ version: -1 });
        const nextVersion = latestContract ? latestContract.version + 1 : 1;

        if (latestContract && (latestContract.status === 'DRAFT' || latestContract.status === 'REVIEW_REQUIRED')) {
            latestContract.status = 'SUPERSEDED';
            await latestContract.save();
        }

        // Map parsed JSON into the schema
        const contract = new VerificationContract({
            issueId: issue._id,
            version: nextVersion,
            status: 'DRAFT',
            source: 'ai',
            summary: parsedContract.summary,
            preconditions: parsedContract.preconditions || [],
            requirements: parsedContract.requirements || [],
            checkpoints: parsedContract.checkpoints || [],
            edgeCases: parsedContract.edgeCases || [],
            expectedBehaviors: parsedContract.expectedBehaviors || [],
            testExpectations: parsedContract.testExpectations || [],
            evidenceRequirements: parsedContract.evidenceRequirements || [],
            ambiguities: parsedContract.ambiguities || [],
            readinessScore: parsedContract.readinessScore || 0,
            confidence: 80 // Base AI confidence
        });

        await contract.save();
        return contract;
    } catch (error) {
        console.error("Error generating Verification Contract:", error);
        throw error;
    }
}

module.exports = {
    generateContractForIssue
};
