const { GoogleGenAI, Type, Schema } = require("@google/genai");
const VerificationContract = require("../models/verificationContract");
const Issue = require("../models/issue");

// Multiple API keys for rotation when rate-limited
const API_KEYS = [
    process.env.GEMINI_VERIFICATION_CONTRACT_API_KEY,
    process.env.GEMINI_VERIFICATION_ENGINE_API_KEY,
    process.env.GEMINI_RESUME_API_KEY2,
    process.env.GEMINI_CHAT_API_KEY,
].filter(Boolean); // Remove any undefined keys

// Create a GenAI client per key so we can rotate on 429
const aiClients = API_KEYS.map(key => new GoogleGenAI({ apiKey: key }));

if (aiClients.length === 0) {
    console.error("⚠️  No Gemini API keys configured for contract generation!");
}

const SYSTEM_PROMPT = `
You are CodeSarthi's Verification Contract AI. Convert a software issue into a concise, testable, evidence-driven Verification Contract. This contract is the single source of truth for developers.

CORE RULES:
1. NEVER invent business requirements, APIs, performance targets, database fields, or implementation details unless explicitly stated in the issue.
2. Distinguish: "explicit" (stated directly) vs "inferred" (reasonable engineering advice).
3. Requirements must describe observable completion conditions.
4. If ambiguous, list in "ambiguities" and lower "readinessScore".
5. Be concise. Prefer fewer useful entries over repetitive filler.
6. The issue title, description, and project context are your evidence.

FIELD RULES:

strategicDirectives (NEW):
Provide high-level architectural, security, or maintainability directives that the developer MUST keep in mind. These are foundational principles to guide the work.
category = architecture | security | performance | maintainability
priority = Critical | High | Medium | Low

requirements:
Represent meaningful completion conditions.
category = functional | behavioral | security | performance | validation | data
priority = Required | Suggested
source = explicit | inferred
confidence = 0-100

checkpoints:
Small verification units.
type = code | test | runtime

edgeCases:
Include exhaustive failure/boundary conditions. This is critical for robust development.
Provide all realistic edge cases that a developer should handle.

expectedBehaviors:
Represent: condition -> expectedBehavior

testExpectations:
Describe concrete tests that should prove the behavior.

evidenceRequirements:
Use only: CODE_DIFF | TEST | CI_RESULT | COMMIT | HUMAN_CONFIRMATION

ambiguities:
List only specific missing information that could affect implementation or objective verification.

readinessScore:
0-100 based on how objectively verifiable the issue is.

IMPORTANT:
- Do not invent missing architecture choices.
- If security best practices are suggested, mark them "inferred".

subtasks (NEW):
Decompose the issue into actionable engineering subtasks.
Every generated subtask MUST have an estimated effort in minutes (estimatedMinutes).
Estimates must be based on available repository evidence, issue complexity, and historical data if available.
The estimate must be realistic for a developer.
Provide confidence for the estimation.
Estimates are predictions, not guarantees.
title, description, estimatedMinutes, confidence, priority (High/Medium/Low), dependencies (array of strings), affectedAreas (array of strings), verificationCriteria (array of strings).
`;

// Define the response schema explicitly to enforce structured JSON output
const contractSchema = {
    type: Type.OBJECT,
    properties: {
        summary: { type: Type.STRING },
        preconditions: { type: Type.ARRAY, items: { type: Type.STRING } },
        strategicDirectives: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING },
                    category: { type: Type.STRING },
                    priority: { type: Type.STRING }
                },
                required: ["description"]
            }
        },
        requirements: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING },
                    category: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    expectedOutcome: { type: Type.STRING },
                    verificationMethod: { type: Type.STRING },
                    evidenceTypes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    confidence: { type: Type.INTEGER },
                    source: { type: Type.STRING }
                },
                required: ["description"]
            }
        },
        checkpoints: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING },
                    type: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    expectedOutcome: { type: Type.STRING },
                    evidenceRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
                    verificationMethod: { type: Type.STRING },
                    dependencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    confidence: { type: Type.INTEGER },
                    source: { type: Type.STRING }
                },
                required: ["description"]
            }
        },
        edgeCases: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING },
                    required: { type: Type.BOOLEAN },
                    source: { type: Type.STRING }
                },
                required: ["description"]
            }
        },
        expectedBehaviors: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    condition: { type: Type.STRING },
                    expectedBehavior: { type: Type.STRING },
                    source: { type: Type.STRING }
                },
                required: ["condition", "expectedBehavior"]
            }
        },
        testExpectations: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING },
                    expectedEvidence: { type: Type.ARRAY, items: { type: Type.STRING } },
                    source: { type: Type.STRING }
                },
                required: ["description"]
            }
        },
        evidenceRequirements: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING },
                    description: { type: Type.STRING },
                    required: { type: Type.BOOLEAN },
                    source: { type: Type.STRING }
                },
                required: ["type", "description"]
            }
        },
        subtasks: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    estimatedMinutes: { type: Type.INTEGER },
                    confidence: { type: Type.INTEGER },
                    priority: { type: Type.STRING },
                    dependencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    affectedAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
                    verificationCriteria: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["title", "estimatedMinutes"]
            }
        },
        ambiguities: { type: Type.ARRAY, items: { type: Type.STRING } },
        readinessScore: { type: Type.INTEGER }
    },
    required: ["summary", "readinessScore"]
};

async function generateContractForIssue(issueId) {
    try {
        const issue = await Issue.findById(issueId).populate('projectId');
        if (!issue) {
            throw new Error(`Issue ${issueId} not found`);
        }

        const truncateText = (text, maxLength) => {
            if (!text) return "Not provided";
            return text.length > maxLength ? text.substring(0, maxLength) + "... (truncated)" : text;
        };

        const projectDesc = truncateText(issue.projectId?.description, 1500);
        const issueDesc = truncateText(issue.description, 4000);

        console.log(`Generating contract for issue: ${issue.title} (ID: ${issue._id})`);

        const promptText = `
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
`;

        let response;
        const fallbackModels = [
            process.env.GEMINI_MODEL || 'gemini-3.1-pro-preview',
            'gemini-3.8-flash',
            'gemini-3.5-flash-lite',
            'gemini-3.6-flash',
            'gemini-3.7-flash'
        ];
        const uniqueModels = [...new Set(fallbackModels)];

        // Total attempts = models × keys (each combination tried once)
        const maxAttempts = uniqueModels.length * aiClients.length;
        let attempt = 0;
        let currentModelIndex = 0;
        let currentKeyIndex = 0;

        while (attempt < maxAttempts) {
            const selectedModel = uniqueModels[currentModelIndex];
            const selectedClient = aiClients[currentKeyIndex];
            const keyLabel = `key${currentKeyIndex + 1}/${aiClients.length}`;

            try {
                console.log(`[ContractGen] Attempt ${attempt + 1}/${maxAttempts}: model="${selectedModel}", ${keyLabel}`);
                response = await selectedClient.models.generateContent({
                    model: selectedModel,
                    contents: [
                        { role: 'user', parts: [{ text: promptText }] }
                    ],
                    config: {
                        systemInstruction: SYSTEM_PROMPT,
                        temperature: 0.1,
                        responseMimeType: "application/json",
                        responseSchema: contractSchema,
                    }
                });
                break; // Success!
            } catch (error) {
                attempt++;

                if ((error.status === 503 || error.status === 429) && attempt < maxAttempts) {
                    // Rotate to next model
                    const prevModel = selectedModel;
                    currentModelIndex = (currentModelIndex + 1) % uniqueModels.length;

                    // If we've cycled through all models, rotate to the next API key
                    if (currentModelIndex === 0 && aiClients.length > 1) {
                        currentKeyIndex = (currentKeyIndex + 1) % aiClients.length;
                        console.warn(`[ContractGen] All models exhausted on ${keyLabel}. Rotating to key${currentKeyIndex + 1}/${aiClients.length}...`);
                    }

                    const waitTime = error.status === 429
                        ? Math.min(5000, (() => {
                            const match = error.message.match(/retry in (\d+(?:\.\d+)?)s/);
                            return match ? (parseFloat(match[1]) + 1) * 1000 : 5000;
                          })())
                        : 2000;

                    console.warn(`[ContractGen] "${prevModel}" → ${error.status}. Next: "${uniqueModels[currentModelIndex]}" (key${currentKeyIndex + 1}), wait ${(waitTime / 1000).toFixed(1)}s (${maxAttempts - attempt} left)`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                } else {
                    console.error(`[ContractGen] "${selectedModel}" failed permanently (${error.status || error.code}): ${error.message}`);
                    throw error;
                }
            }
        }

        if (!response) {
            throw new Error(`Contract generation failed: all ${maxAttempts} model×key combinations exhausted (429/503 on every attempt).`);
        }


        const defaults = {
            summary: "Automated verification contract generated from issue context.",
            preconditions: [],
            strategicDirectives: [],
            requirements: [],
            checkpoints: [],
            edgeCases: [],
            expectedBehaviors: [],
            testExpectations: [],
            evidenceRequirements: [],
            ambiguities: [],
            subtasks: [],
            readinessScore: 50
        };

        let rawResponse = response.text || "{}";
        let parsedContract = {};

        try {
            parsedContract = JSON.parse(rawResponse.trim());
            parsedContract = { ...defaults, ...parsedContract };
        } catch (err) {
            console.warn("JSON parse failed, attempting jsonrepair:", err.message);
            const { jsonrepair } = require('jsonrepair');
            try {
                parsedContract = JSON.parse(jsonrepair(rawResponse.trim()));
                parsedContract = { ...defaults, ...parsedContract };
            } catch (err2) {
                console.error("jsonrepair failed:", err2.message);
                parsedContract = defaults;
                console.warn("Falling back to default contract structure due to unparseable AI output.");
            }
        }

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

        // Ensure subtasks have correct sources and calculate total server-side
        let totalMinutes = 0;
        const processedSubtasks = (parsedContract.subtasks || []).map(task => {
            const mins = parseInt(task.estimatedMinutes, 10) || 0;
            totalMinutes += mins;
            return {
                ...task,
                estimatedMinutes: mins,
                aiEstimatedMinutes: mins,
                source: 'ai',
                estimateSource: 'ai'
            };
        });

        // Map parsed JSON into the schema
        const contract = new VerificationContract({
            issueId: issue._id,
            version: nextVersion,
            status: 'DRAFT',
            source: 'ai',
            summary: parsedContract.summary,
            preconditions: parsedContract.preconditions || [],
            strategicDirectives: parsedContract.strategicDirectives || [],
            requirements: parsedContract.requirements || [],
            checkpoints: parsedContract.checkpoints || [],
            edgeCases: parsedContract.edgeCases || [],
            expectedBehaviors: parsedContract.expectedBehaviors || [],
            testExpectations: parsedContract.testExpectations || [],
            evidenceRequirements: parsedContract.evidenceRequirements || [],
            subtasks: processedSubtasks,
            totalEstimatedMinutes: totalMinutes,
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
