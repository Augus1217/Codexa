const Groq = require("groq-sdk");
const VerificationContract = require("../models/verificationContract");
const Issue = require("../models/issue");

const groq = new Groq({
    apiKey: process.env.GROQ_CONTRACT_API_KEY,
});

const SYSTEM_PROMPT = `You are CodeSarthi's Verification Contract AI. Your job is to analyze an engineering issue and generate a Verification Contract in strict JSON format. 

A Verification Contract converts an issue from an informal description into a structured, testable, evidence-oriented definition of completion.

IMPORTANT RULES:
1. NEVER invent business requirements. If information is insufficient, flag ambiguity instead of fabricating acceptance criteria.
2. Differentiate between 'explicit' requirements (clearly stated in the issue) and 'inferred' suggestions (reasonable engineering practices based on the context).
3. Do not silently assume exact status codes, performance targets, security rules, etc., unless stated or strongly implied.
4. Return ONLY a valid JSON object. No markdown wrapping outside the JSON, no conversational text.
5. NEVER truncate arrays or use placeholders like '[...]' or '...'. You MUST output the full valid JSON structure.
6. CRITICAL: Be extremely concise to avoid exceeding token limits. Generate a maximum of 1 or 2 items per array. YOU MUST include all sections (edgeCases, expectedBehaviors, testExpectations, evidenceRequirements, etc.).
7. DO NOT generate <think> blocks. Do not explain your reasoning. Output ONLY the raw JSON object immediately.

The JSON output must conform to this structure:
{
    "summary": "Short description of the contract intent",
    "preconditions": ["List of preconditions before testing"],
    "requirements": [
        {
            "description": "Requirement text",
            "category": "functional | behavioral | security | performance | validation | data",
            "priority": "Required | Suggested",
            "expectedOutcome": "What should happen",
            "verificationMethod": "How to verify",
            "evidenceTypes": ["CODE_DIFF", "TEST", "CI_RESULT"],
            "confidence": 0-100 (integer),
            "source": "explicit | inferred"
        }
    ],
    "checkpoints": [
        {
            "description": "Smallest meaningful verification unit",
            "type": "code | test | runtime",
            "priority": "Required | Suggested",
            "expectedOutcome": "Outcome",
            "evidenceRequirements": ["CODE_DIFF", "TEST"],
            "verificationMethod": "Method",
            "dependencies": [],
            "confidence": 0-100,
            "source": "explicit | inferred"
        }
    ],
    "edgeCases": [
        {
            "description": "Edge case description",
            "required": boolean,
            "source": "explicit | inferred"
        }
    ],
    "expectedBehaviors": [
        {
            "condition": "When X happens",
            "expectedBehavior": "System should do Y",
            "expectedStatusCode": 400 (number, optional),
            "source": "explicit | inferred"
        }
    ],
    "testExpectations": [
        {
            "description": "What a test must cover",
            "expectedEvidence": ["File changed", "Assertion made"],
            "source": "explicit | inferred"
        }
    ],
    "evidenceRequirements": [
        {
            "type": "CODE_DIFF | TEST | CI_RESULT | COMMIT | HUMAN_CONFIRMATION",
            "description": "Evidence description",
            "required": boolean,
            "source": "explicit | inferred"
        }
    ],
    "ambiguities": [
        "List of vague terms or missing details that need clarification"
    ],
    "readinessScore": 0-100 (integer, how verifiable the issue is currently)
}`;

async function generateContractForIssue(issueId) {
    try {
        const issue = await Issue.findById(issueId).populate('projectId');
        if (!issue) {
            throw new Error(`Issue ${issueId} not found`);
        }
        console.log(issue);
        const userPrompt = `
Issue Title: ${issue.title}
Issue Description: ${issue.description || 'No description provided.'}
Issue Type: ${issue.type}
Issue Priority: ${issue.priority}
`;



        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: userPrompt }
            ],
            model: "qwen/qwen3.6-27b",
            temperature: 0.2,
            max_tokens: 3000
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
                rawResponse = rawResponse.substring(startBrace);
                // If it looks like it finished with conversational text (unlikely for truncated), strip it.
                // But we must NOT strip valid partial JSON (e.g. half a string).
                // We will just let jsonrepair handle the raw string!
            }
        }

        const { jsonrepair } = require('jsonrepair');
        try {
            rawResponse = jsonrepair(rawResponse);
        } catch (err) {
            console.error("jsonrepair failed, keeping rawResponse as is:", err.message);
        }

        const parsedContract = JSON.parse(rawResponse.trim());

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
