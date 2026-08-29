const OpenAI = require("openai");
const { jsonrepair } = require("jsonrepair");
const verificationPolicy = require("../configs/verificationPolicy");

// Initialize client with OpenAI-compatible endpoint
const apiKey = process.env.GEMINI_VERIFICATION_ENGINE_API_KEY || 
               process.env.GEMINI_CHAT_API_KEY || 
               process.env.GROQ_VERIFICATION_API_KEY || 
               process.env.GROQ_API_KEY || 
               'dummy_key_for_testing';

const aiClient = new OpenAI({
    apiKey,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

const VERIFIER_MODEL = process.env.VERIFIER_MODEL || "gemini-3.7-flash";
const SKEPTIC_MODEL = process.env.SKEPTIC_MODEL || "gemini-3.7-flash";
const ADJUDICATOR_MODEL = process.env.ADJUDICATOR_MODEL || "gemini-3.1-pro-preview";

/**
 * Executes the multi-pass verification pipeline over a normalized evidence package.
 */
async function verifyEvidence(evidencePackage) {
    if (!evidencePackage || !evidencePackage.contract) {
        throw new Error("Invalid evidence package: contract is required");
    }

    const { commits = [], summaryStats = {} } = evidencePackage;

    // 0. Missing Evidence Fallback
    if (commits.length === 0 || summaryStats.totalFilesChanged === 0) {
        return createFallbackResult(evidencePackage, 'NOT_VERIFIED', "No file changes found in the submitted evidence.");
    }

    // 1. Deterministic Fact Extraction
    const facts = extractDeterministicFacts(evidencePackage);

    const promptPayload = buildPromptPayload(evidencePackage, facts);

    // 2. Verifier Pass
    let verifierResult;
    try {
        verifierResult = await runAiPass(
            VERIFIER_MODEL,
            buildVerifierSystemPrompt(),
            `Evaluate the following Evidence Package:\n\n${JSON.stringify(promptPayload, null, 2)}`
        );
    } catch (error) {
        console.error("[VerificationEngine] Verifier AI failed:", error);
        return createFallbackResult(evidencePackage, 'NEEDS_HUMAN_REVIEW', "Verifier AI encountered an error: " + error.message);
    }

    // 3. Skeptic Pass
    let skepticResult;
    try {
        skepticResult = await runAiPass(
            SKEPTIC_MODEL,
            buildSkepticSystemPrompt(),
            `Attempt to disprove the checkpoints using the following Evidence Package. You must only use supplied evidence:\n\n${JSON.stringify(promptPayload, null, 2)}\n\nVerifier's Findings to challenge:\n${JSON.stringify(verifierResult.checkpointVerdicts, null, 2)}`
        );
    } catch (error) {
        console.error("[VerificationEngine] Skeptic AI failed:", error);
        // We can still proceed without skeptic if it fails, or fallback. Let's fallback for safety.
        return createFallbackResult(evidencePackage, 'NEEDS_HUMAN_REVIEW', "Skeptic AI encountered an error: " + error.message);
    }

    // 4. Adjudication & Reconciliation
    const finalVerdicts = await reconcilePasses(evidencePackage, facts, verifierResult, skepticResult);

    // 5. Deterministic Policy Aggregation
    const overallStatus = verificationPolicy.aggregateVerdict(finalVerdicts);
    const score = verificationPolicy.calculateScore(finalVerdicts);

    return formatVerificationResult(overallStatus, score, finalVerdicts, evidencePackage, facts, verifierResult, skepticResult);
}

function extractDeterministicFacts(evidencePackage) {
    const { commits, summaryStats } = evidencePackage;
    const facts = [];

    // Fact: Test file changes
    if (summaryStats.testFilesCount > 0) {
        facts.push({ id: 'TEST_FILE_CHANGED', value: true, source: 'STATIC_ANALYSIS' });
    } else {
        facts.push({ id: 'TEST_FILE_CHANGED', value: false, source: 'STATIC_ANALYSIS' });
    }

    // Add more deterministic facts here as the platform matures (e.g. CI integration)

    return facts;
}

async function reconcilePasses(evidencePackage, facts, verifierResult, skepticResult) {
    const finalVerdicts = [];
    const checkpoints = evidencePackage.contract.checkpoints || [];

    const verifierCheckpoints = verifierResult.checkpointVerdicts || [];
    const skepticCheckpoints = skepticResult.checkpointVerdicts || [];

    for (const cp of checkpoints) {
        const vResult = verifierCheckpoints.find(c => c.checkpointId === cp.id) || { status: 'UNVERIFIABLE' };
        const sResult = skepticCheckpoints.find(c => c.checkpointId === cp.id) || { status: 'UNVERIFIABLE' };

        // Simple agreement
        if (vResult.status === sResult.status) {
            finalVerdicts.push({
                ...vResult,
                priority: cp.priority || 'NORMAL',
                description: cp.description,
                needsHumanReview: false
            });
            continue;
        }

        // Adjudication required
        try {
            const adjudication = await runAiPass(
                ADJUDICATOR_MODEL,
                buildAdjudicatorSystemPrompt(),
                JSON.stringify({
                    checkpoint: cp,
                    evidenceFacts: facts,
                    verifierFinding: vResult,
                    skepticFinding: sResult
                }, null, 2)
            );

            let resolvedStatus = adjudication.resolvedStatus;
            let needsHumanReview = false;

            if (resolvedStatus === 'UNRESOLVED') {
                resolvedStatus = 'NEEDS_HUMAN_REVIEW';
                needsHumanReview = true;
            }

            finalVerdicts.push({
                checkpointId: cp.id,
                description: cp.description,
                priority: cp.priority || 'NORMAL',
                status: resolvedStatus,
                confidence: adjudication.confidence || 0.5,
                reason: adjudication.reasoning,
                supportingEvidence: adjudication.supportingEvidence || [],
                contradictingEvidence: adjudication.contradictingEvidence || [],
                needsHumanReview
            });

        } catch (error) {
            console.error(`[VerificationEngine] Adjudicator failed for cp ${cp.id}:`, error);
            finalVerdicts.push({
                checkpointId: cp.id,
                description: cp.description,
                priority: cp.priority || 'NORMAL',
                status: 'NEEDS_HUMAN_REVIEW',
                confidence: 0.5,
                reason: 'Adjudicator AI encountered an error.',
                supportingEvidence: [],
                contradictingEvidence: [],
                needsHumanReview: true
            });
        }
    }

    return finalVerdicts;
}

function buildPromptPayload(evidencePackage, facts) {
    const condensedDiffs = evidencePackage.commits.map(c => ({
        sha: c.sha ? c.sha.substring(0, 7) : 'head',
        message: c.message,
        files: (c.files || []).map(f => ({
            filename: f.filename,
            status: f.status,
            isTest: f.isTest,
            patchSnippet: f.patch ? f.patch.substring(0, 2000) : ''
        }))
    }));

    return {
        issue: {
            title: evidencePackage.issue.title,
            description: evidencePackage.issue.description
        },
        contract: {
            checkpoints: evidencePackage.contract.checkpoints.map(cp => ({
                id: cp.id,
                description: cp.description,
                priority: cp.priority,
                expectedOutcome: cp.expectedOutcome
            }))
        },
        evidence: {
            developerNote: evidencePackage.humanContext.developerNote,
            commits: condensedDiffs,
            facts
        }
    };
}

async function runAiPass(model, systemPrompt, userPrompt) {
    const response = await aiClient.chat.completions.create({
        model,
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
        ],
        temperature: 0.0, // Fully deterministic requested
        max_tokens: 3500,
        response_format: { type: "json_object" }
    });

    let rawContent = response.choices[0]?.message?.content || "{}";
    rawContent = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, "");
    
    if (rawContent.includes('```json')) {
        rawContent = rawContent.split('```json')[1].split('```')[0];
    } else if (rawContent.includes('```')) {
        rawContent = rawContent.split('```')[1].split('```')[0];
    }
    const startBrace = rawContent.indexOf('{');
    const endBrace = rawContent.lastIndexOf('}');
    if (startBrace !== -1 && endBrace !== -1 && endBrace > startBrace) {
        rawContent = rawContent.substring(startBrace, endBrace + 1);
    }

    try {
        return JSON.parse(rawContent.trim());
    } catch (e) {
        const repaired = jsonrepair(rawContent);
        return JSON.parse(repaired);
    }
}

function buildVerifierSystemPrompt() {
    return `You are CodeSarthi's Multi-Pass Verification Engine - Verifier Role.
Your task is to objectively evaluate submitted Git code changes against an Issue and Verification Contract.

CORE PRINCIPLES:
1. Cite exact evidence for every positive claim (filename:line).
2. Distinguish: VERIFIED, PARTIALLY_VERIFIED, NOT_ADDRESSED, UNVERIFIABLE, NEEDS_HUMAN_REVIEW.
3. Return ONLY one JSON object matching exactly this schema:

{
  "pass1_intent": { "status": "PASSED|FAILED", "reason": "..." },
  "pass2_behavior": { "summary": "..." },
  "pass4_testReality": { "meaningfulTestFound": true|false, "details": "..." },
  "pass5_consistency": { "claimMatchesDiff": true|false, "notes": "..." },
  "pass6_scopeAndRegression": { "scopeFlagged": true|false, "unrelatedChanges": [] },
  "checkpointVerdicts": [
    {
      "checkpointId": "string",
      "status": "VERIFIED|PARTIALLY_VERIFIED|NOT_ADDRESSED|UNVERIFIABLE|NEEDS_HUMAN_REVIEW",
      "confidence": 0.0-1.0,
      "reason": "...",
      "supportingEvidence": ["file.js:12-15"],
      "contradictingEvidence": []
    }
  ]
}`;
}

function buildSkepticSystemPrompt() {
    return `You are CodeSarthi's Verification Engine - Skeptic Role.
Attempt to disprove the checkpoints using ONLY the supplied evidence. Look for missing conditions, edge cases, incorrect assumptions, misleading tests, or incomplete behavior.
Do not invent hypothetical failures. Be evidence-grounded.

Return ONLY one JSON object:

{
  "pass3_adversarial": { "skepticAgrees": true|false, "challenges": [], "skepticReasoning": "..." },
  "checkpointVerdicts": [
    {
      "checkpointId": "string",
      "status": "VERIFIED|PARTIALLY_VERIFIED|NOT_ADDRESSED|UNVERIFIABLE|NEEDS_HUMAN_REVIEW",
      "confidence": 0.0-1.0,
      "reason": "...",
      "supportingEvidence": [],
      "contradictingEvidence": ["file.js:45 (missed edge case)"]
    }
  ]
}`;
}

function buildAdjudicatorSystemPrompt() {
    return `You are CodeSarthi's Verification Engine - Adjudicator Role.
Resolve the disagreement between the Verifier and Skeptic using ONLY the supplied evidence. Do not introduce new assumptions.
If evidence is insufficient to resolve, return UNRESOLVED.

Return ONLY one JSON object:

{
  "resolvedStatus": "VERIFIED|PARTIALLY_VERIFIED|NOT_ADDRESSED|UNVERIFIABLE|UNRESOLVED",
  "confidence": 0.0-1.0,
  "reasoning": "...",
  "supportingEvidence": [],
  "contradictingEvidence": []
}`;
}

function formatVerificationResult(overallStatus, score, checkpointVerdicts, evidencePackage, facts, verifierResult, skepticResult) {
    const stats = {
        totalCheckpoints: checkpointVerdicts.length,
        verifiedCount: checkpointVerdicts.filter(cv => cv.status === 'VERIFIED').length,
        partialCount: checkpointVerdicts.filter(cv => cv.status === 'PARTIALLY_VERIFIED').length,
        notAddressedCount: checkpointVerdicts.filter(cv => cv.status === 'NOT_ADDRESSED').length,
        needsReviewCount: checkpointVerdicts.filter(cv => cv.status === 'NEEDS_HUMAN_REVIEW').length,
        unverifiableCount: checkpointVerdicts.filter(cv => cv.status === 'UNVERIFIABLE').length
    };

    return {
        status: overallStatus,
        confidence: score / 100, // Normalized
        summary: overallStatus === 'NEEDS_HUMAN_REVIEW' ? 'Automated verification requires human review.' : `${stats.verifiedCount}/${stats.totalCheckpoints} checkpoints verified from submitted evidence.`,
        pass1_intent: verifierResult?.pass1_intent || { status: 'PASSED', confidence: 1.0, reason: '' },
        pass2_behavior: verifierResult?.pass2_behavior || { summary: '' },
        pass3_adversarial: skepticResult?.pass3_adversarial || { skepticAgrees: true, challenges: [], skepticReasoning: '' },
        pass4_testReality: verifierResult?.pass4_testReality || { testsAnalyzed: [], meaningfulTestFound: false, details: '' },
        pass5_consistency: verifierResult?.pass5_consistency || { claimMatchesDiff: true, inconsistencies: [], notes: '' },
        pass6_scopeAndRegression: verifierResult?.pass6_scopeAndRegression || { scopeFlagged: false, unrelatedChanges: [], regressionRisks: [] },
        checkpointVerdicts,
        stats,
        inputHash: evidencePackage.inputHash,
        policyVersion: evidencePackage.policyVersion || 'truth-policy-v1',
        modelVersions: {
            verifier: VERIFIER_MODEL,
            skeptic: SKEPTIC_MODEL,
            adjudicator: ADJUDICATOR_MODEL
        },
        evidenceFacts: facts
    };
}

function createFallbackResult(evidencePackage, status, errorMessage) {
    const checkpoints = (evidencePackage.contract?.checkpoints || []).map((cp, idx) => ({
        checkpointId: cp.id || `cp_${idx + 1}`,
        description: cp.description,
        priority: cp.priority || 'NORMAL',
        status: status,
        confidence: 0.5,
        reason: errorMessage,
        supportingEvidence: [],
        contradictingEvidence: [],
        needsHumanReview: status === 'NEEDS_HUMAN_REVIEW'
    }));

    return {
        status: status,
        confidence: 0.5,
        summary: errorMessage,
        pass1_intent: { status: 'FAILED', confidence: 0.5, reason: 'Evaluation deferred.' },
        pass2_behavior: { summary: 'Deferred' },
        pass3_adversarial: { skepticAgrees: false, challenges: [], skepticReasoning: errorMessage },
        pass4_testReality: { testsAnalyzed: [], meaningfulTestFound: false, details: 'Deferred' },
        pass5_consistency: { claimMatchesDiff: false, inconsistencies: [], notes: '' },
        pass6_scopeAndRegression: { scopeFlagged: false, unrelatedChanges: [], regressionRisks: [] },
        checkpointVerdicts: checkpoints,
        stats: {
            totalCheckpoints: checkpoints.length,
            verifiedCount: 0,
            partialCount: 0,
            notAddressedCount: status === 'NOT_VERIFIED' ? checkpoints.length : 0,
            needsReviewCount: status === 'NEEDS_HUMAN_REVIEW' ? checkpoints.length : 0,
            unverifiableCount: 0
        },
        inputHash: evidencePackage.inputHash,
        policyVersion: evidencePackage.policyVersion || 'truth-policy-v1'
    };
}

module.exports = {
    verifyEvidence
};
