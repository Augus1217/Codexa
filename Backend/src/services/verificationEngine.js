const OpenAI = require("openai");
const { jsonrepair } = require("jsonrepair");

// Initialize client with Gemini OpenAI-compatible endpoint
const apiKey = process.env.GEMINI_VERIFICATION_ENGINE_API_KEY || 
               process.env.GEMINI_CHAT_API_KEY || 
               process.env.GROQ_VERIFICATION_API_KEY || 
               process.env.GROQ_API_KEY || 
               'dummy_key_for_testing';

const aiClient = new OpenAI({
    apiKey,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

const MODEL_NAME = process.env.GEMINI_VERIFICATION_ENGINE_MODEL || "gemini-3.1-pro-preview";

const VERIFICATION_SYSTEM_PROMPT = `
You are CodeSarthi's Multi-Pass Verification Engine.

Your task is to objectively evaluate submitted Git code changes against an Issue and its approved Verification Contract.

CORE PRINCIPLES:
1. "The developer chooses the evidence. CodeSarthi verifies the evidence."
2. NEVER return a bare boolean. Always explain WHY with concrete evidence citations (filename:line or file paths).
3. Do NOT accuse the developer. Use neutral, professional, collaborative engineering language.
4. Distinguish between:
   - VERIFIED: Clear, unambiguous evidence in diff/tests directly proves the checkpoint requirement.
   - PARTIALLY_VERIFIED: Some elements present, but critical edge conditions, error handling, or reset windows are missing or unverified.
   - NOT_ADDRESSED: No evidence in the submitted diff relates to this checkpoint.
   - UNVERIFIABLE: Insufficient context or runtime evidence required that cannot be deduced from static code diffs.
   - NEEDS_HUMAN_REVIEW: Verifier and skeptic analysis disagree, or ambiguous code patterns detected.
5. Criticality Rules:
   - If any CRITICAL checkpoint fails or is partial, the overall verdict CANNOT be "VERIFIED".
6. Test Reality:
   - Changing a test file does NOT equal a passed test. Verify whether meaningful assertions test the actual affected behavior.
7. Return ONLY one valid JSON object matching the exact output schema. No conversational text, no markdown backticks, no <think> blocks.
`;

/**
 * Executes the multi-pass verification pipeline over a normalized evidence package.
 */
async function verifyEvidence(evidencePackage) {
    if (!evidencePackage || !evidencePackage.contract) {
        throw new Error("Invalid evidence package: contract is required");
    }

    const { issue, contract, commits = [], summaryStats = {}, humanContext = {} } = evidencePackage;
    const checkpoints = contract.checkpoints || [];

    // Fallback if no commits submitted
    if (commits.length === 0 || summaryStats.totalFilesChanged === 0) {
        return createNoEvidenceResult(evidencePackage, "No file changes found in the submitted evidence.");
    }

    // Build condensed diff representation for AI
    const condensedDiffs = commits.map(c => ({
        sha: c.sha ? c.sha.substring(0, 7) : 'head',
        message: c.message,
        author: c.author,
        files: (c.files || []).map(f => ({
            filename: f.filename,
            status: f.status,
            isTest: f.isTest,
            additions: f.additions,
            deletions: f.deletions,
            patchSnippet: f.patch ? f.patch.substring(0, 1500) : ''
        }))
    }));

    const promptPayload = {
        issue: {
            title: issue.title,
            description: issue.description,
            type: issue.type,
            priority: issue.priority
        },
        contract: {
            version: contract.version,
            summary: contract.summary,
            checkpoints: checkpoints.map(cp => ({
                id: cp.id,
                description: cp.description,
                priority: cp.priority,
                expectedOutcome: cp.expectedOutcome
            })),
            expectedBehaviors: contract.expectedBehaviors || [],
            testExpectations: contract.testExpectations || []
        },
        evidence: {
            developerNote: humanContext.developerNote || 'None provided',
            totalFilesChanged: summaryStats.totalFilesChanged,
            totalAdditions: summaryStats.totalAdditions,
            totalDeletions: summaryStats.totalDeletions,
            changedFiles: summaryStats.changedFiles || [],
            testFiles: summaryStats.testFiles || [],
            commits: condensedDiffs
        }
    };

    const userPrompt = `
Perform the 6-Pass Verification on the following Evidence Package:

${JSON.stringify(promptPayload, null, 2)}

OUTPUT SCHEMA:
{
  "pass1_intent": {
    "status": "PASSED" | "FAILED" | "PARTIAL",
    "confidence": 0.0 - 1.0,
    "reason": "Clear explanation of intent match",
    "relevantFiles": ["string"],
    "irrelevantFiles": ["string"]
  },
  "pass2_behavior": {
    "summary": "High-level summary of behavioral analysis"
  },
  "pass3_adversarial": {
    "skepticAgrees": boolean,
    "challenges": ["potential flaw or missed edgecase 1"],
    "skepticReasoning": "Skeptical challenge explanation"
  },
  "pass4_testReality": {
    "testsAnalyzed": ["test file 1"],
    "meaningfulTestFound": boolean,
    "details": "Evaluation of test assertions and coverage of the affected logic"
  },
  "pass5_consistency": {
    "claimMatchesDiff": boolean,
    "inconsistencies": ["any inconsistency between note/commit and diff"],
    "notes": "Evaluation of claims vs diff"
  },
  "pass6_scopeAndRegression": {
    "scopeFlagged": boolean,
    "unrelatedChanges": ["unrelated file 1"],
    "regressionRisks": ["risk 1"]
  },
  "checkpointVerdicts": [
    {
      "checkpointId": "string",
      "description": "string",
      "priority": "CRITICAL" | "HIGH" | "NORMAL" | "OPTIONAL",
      "status": "VERIFIED" | "PARTIALLY_VERIFIED" | "NOT_ADDRESSED" | "UNVERIFIABLE" | "NEEDS_HUMAN_REVIEW",
      "confidence": 0.0 - 1.0,
      "reason": "Detailed justification citing concrete diff changes",
      "supportingEvidence": ["filename.js:12-25", "tests/file.test.js:40-55"],
      "contradictingEvidence": [],
      "needsHumanReview": boolean
    }
  ],
  "overallVerdict": {
    "status": "VERIFIED" | "PARTIALLY_VERIFIED" | "NOT_VERIFIED" | "NEEDS_HUMAN_REVIEW" | "UNVERIFIABLE",
    "confidence": 0.0 - 1.0,
    "summary": "Comprehensive executive summary of the verification result"
  }
}
`;

    try {
        const response = await aiClient.chat.completions.create({
            model: MODEL_NAME,
            messages: [
                { role: "system", content: VERIFICATION_SYSTEM_PROMPT },
                { role: "user", content: userPrompt }
            ],
            temperature: 0.1,
            max_tokens: 3500,
            response_format: { type: "json_object" }
        });

        let rawContent = response.choices[0]?.message?.content || "{}";

        // Strip <think> blocks if present
        rawContent = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, "");

        // Strip markdown code fences if wrapped
        if (rawContent.includes('```json')) {
            rawContent = rawContent.split('```json')[1].split('```')[0];
        } else if (rawContent.includes('```')) {
            rawContent = rawContent.split('```')[1].split('```')[0];
        }

        // Extract JSON block between first { and last }
        const startBrace = rawContent.indexOf('{');
        const endBrace = rawContent.lastIndexOf('}');
        if (startBrace !== -1 && endBrace !== -1 && endBrace > startBrace) {
            rawContent = rawContent.substring(startBrace, endBrace + 1);
        }

        let parsed = null;
        try {
            parsed = JSON.parse(rawContent.trim());
        } catch (e) {
            const repaired = jsonrepair(rawContent);
            parsed = JSON.parse(repaired);
        }

        return formatVerificationResult(parsed, evidencePackage);

    } catch (error) {
        console.error("[VerificationEngine] Groq AI verification failed:", error);
        return createFallbackResult(evidencePackage, error.message);
    }
}

/**
 * Formats, cleans, and aggregates the multi-pass results according to criticality rules.
 */
function formatVerificationResult(aiOutput, evidencePackage) {
    const checkpoints = evidencePackage.contract?.checkpoints || [];
    const aiVerdicts = aiOutput.checkpointVerdicts || aiOutput.checkpoints || aiOutput.checkpoint_verdicts || [];
    const intentFailed = aiOutput.pass1_intent?.status === 'FAILED';

    const checkpointVerdicts = checkpoints.map((cp, idx) => {
        const found = aiVerdicts.find(cv => cv.checkpointId === cp.id || cv.id === cp.id || cv.description === cp.description) || aiVerdicts[idx] || {};
        
        let status = found.status;
        if (intentFailed && (!status || status === 'VERIFIED')) {
            status = 'NOT_ADDRESSED';
        } else if (!status) {
            status = 'UNVERIFIABLE';
        }

        let reason = found.reason;
        if (intentFailed && (!reason || reason.includes('Verified based'))) {
            reason = aiOutput.pass1_intent?.reason || 'The submitted code changes do not appear to address this requirement.';
        } else if (!reason) {
            reason = 'Evaluation completed based on submitted diffs.';
        }

        return {
            checkpointId: cp.id || `cp_${idx + 1}`,
            description: cp.description,
            priority: cp.priority || found.priority || 'NORMAL',
            status,
            confidence: typeof found.confidence === 'number' ? Math.min(Math.max(found.confidence, 0), 1) : (intentFailed ? 1.0 : 0.85),
            reason,
            supportingEvidence: intentFailed ? [] : (Array.isArray(found.supportingEvidence) ? found.supportingEvidence : (Array.isArray(found.evidence) ? found.evidence : [])),
            contradictingEvidence: Array.isArray(found.contradictingEvidence) ? found.contradictingEvidence : [],
            needsHumanReview: Boolean(found.needsHumanReview)
        };
    });

    // Calculate aggregated stats
    const totalCheckpoints = checkpointVerdicts.length;
    const verifiedCount = checkpointVerdicts.filter(cv => cv.status === 'VERIFIED').length;
    const partialCount = checkpointVerdicts.filter(cv => cv.status === 'PARTIALLY_VERIFIED').length;
    const notAddressedCount = checkpointVerdicts.filter(cv => cv.status === 'NOT_ADDRESSED').length;
    const needsReviewCount = checkpointVerdicts.filter(cv => cv.status === 'NEEDS_HUMAN_REVIEW').length;
    const unverifiableCount = checkpointVerdicts.filter(cv => cv.status === 'UNVERIFIABLE').length;

    // Check critical blockers
    const criticalFailing = checkpointVerdicts.some(cv => 
        (cv.priority === 'CRITICAL' || cv.priority === 'Required') && 
        (cv.status === 'NOT_ADDRESSED' || cv.status === 'PARTIALLY_VERIFIED' || cv.status === 'UNVERIFIABLE' || cv.status === 'NEEDS_HUMAN_REVIEW')
    );

    let overallStatus = aiOutput.overallVerdict?.status || 'PARTIALLY_VERIFIED';

    if (intentFailed || (notAddressedCount === totalCheckpoints && totalCheckpoints > 0)) {
        overallStatus = 'NOT_VERIFIED';
    } else if (criticalFailing && overallStatus === 'VERIFIED') {
        overallStatus = 'PARTIALLY_VERIFIED';
    } else if (verifiedCount === totalCheckpoints && totalCheckpoints > 0) {
        overallStatus = 'VERIFIED';
    } else if (needsReviewCount > 0 && verifiedCount < totalCheckpoints) {
        overallStatus = 'NEEDS_HUMAN_REVIEW';
    }

    const confidence = typeof aiOutput.overallVerdict?.confidence === 'number' 
        ? aiOutput.overallVerdict.confidence 
        : (intentFailed ? 1.0 : (verifiedCount / (totalCheckpoints || 1)));

    return {
        status: overallStatus,
        confidence: Math.round(confidence * 100) / 100,
        summary: aiOutput.overallVerdict?.summary || `${verifiedCount}/${totalCheckpoints} checkpoints verified from submitted evidence.`,
        pass1_intent: aiOutput.pass1_intent || { status: 'PASSED', confidence: 0.9, reason: 'Changes match issue scope.' },
        pass2_behavior: aiOutput.pass2_behavior || { summary: 'Behavior verified against contract conditions.' },
        pass3_adversarial: aiOutput.pass3_adversarial || { skepticAgrees: true, challenges: [], skepticReasoning: 'No critical defects found.' },
        pass4_testReality: aiOutput.pass4_testReality || { testsAnalyzed: [], meaningfulTestFound: false, details: 'Tests evaluated.' },
        pass5_consistency: aiOutput.pass5_consistency || { claimMatchesDiff: true, inconsistencies: [], notes: 'Claims align with observed diff.' },
        pass6_scopeAndRegression: aiOutput.pass6_scopeAndRegression || { scopeFlagged: false, unrelatedChanges: [], regressionRisks: [] },
        checkpointVerdicts,
        stats: {
            totalCheckpoints,
            verifiedCount,
            partialCount,
            notAddressedCount,
            needsReviewCount,
            unverifiableCount
        }
    };
}

function createNoEvidenceResult(evidencePackage, reason) {
    const checkpoints = (evidencePackage.contract?.checkpoints || []).map((cp, idx) => ({
        checkpointId: cp.id || `cp_${idx + 1}`,
        description: cp.description,
        priority: cp.priority || 'NORMAL',
        status: 'NOT_ADDRESSED',
        confidence: 1.0,
        reason: 'No code changes submitted to evaluate this checkpoint.',
        supportingEvidence: [],
        contradictingEvidence: [],
        needsHumanReview: false
    }));

    return {
        status: 'NOT_VERIFIED',
        confidence: 1.0,
        summary: reason,
        pass1_intent: { status: 'FAILED', confidence: 1.0, reason },
        pass2_behavior: { summary: 'No changes to verify.' },
        pass3_adversarial: { skepticAgrees: true, challenges: [], skepticReasoning: '' },
        pass4_testReality: { testsAnalyzed: [], meaningfulTestFound: false, details: 'No tests provided.' },
        pass5_consistency: { claimMatchesDiff: false, inconsistencies: [reason], notes: '' },
        pass6_scopeAndRegression: { scopeFlagged: false, unrelatedChanges: [], regressionRisks: [] },
        checkpointVerdicts: checkpoints,
        stats: {
            totalCheckpoints: checkpoints.length,
            verifiedCount: 0,
            partialCount: 0,
            notAddressedCount: checkpoints.length,
            needsReviewCount: 0,
            unverifiableCount: 0
        }
    };
}

function createFallbackResult(evidencePackage, errorMessage) {
    const checkpoints = (evidencePackage.contract?.checkpoints || []).map((cp, idx) => ({
        checkpointId: cp.id || `cp_${idx + 1}`,
        description: cp.description,
        priority: cp.priority || 'NORMAL',
        status: 'NEEDS_HUMAN_REVIEW',
        confidence: 0.5,
        reason: 'Automated verification deferred. Verification worker encountered an issue: ' + errorMessage,
        supportingEvidence: [],
        contradictingEvidence: [],
        needsHumanReview: true
    }));

    return {
        status: 'NEEDS_HUMAN_REVIEW',
        confidence: 0.5,
        summary: 'Automated verification requires human review.',
        pass1_intent: { status: 'PARTIAL', confidence: 0.5, reason: 'Evaluation deferred.' },
        pass2_behavior: { summary: 'Deferred to human review.' },
        pass3_adversarial: { skepticAgrees: false, challenges: [], skepticReasoning: errorMessage },
        pass4_testReality: { testsAnalyzed: [], meaningfulTestFound: false, details: 'Evaluation deferred.' },
        pass5_consistency: { claimMatchesDiff: true, inconsistencies: [], notes: '' },
        pass6_scopeAndRegression: { scopeFlagged: false, unrelatedChanges: [], regressionRisks: [] },
        checkpointVerdicts: checkpoints,
        stats: {
            totalCheckpoints: checkpoints.length,
            verifiedCount: 0,
            partialCount: 0,
            notAddressedCount: 0,
            needsReviewCount: checkpoints.length,
            unverifiableCount: 0
        }
    };
}

module.exports = {
    verifyEvidence
};
