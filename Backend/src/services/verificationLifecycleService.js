const Issue = require('../models/issue');
const IssueActivity = require('../models/issueActivity');
const VerificationResult = require('../models/verificationResult');
const EvidenceSubmission = require('../models/evidenceSubmission');

/**
 * Log an activity in the issue's audit trail.
 */
async function logIssueActivity(issueId, type, metadata = {}, note = '', userId = null, isSystem = false) {
    const activity = new IssueActivity({
        issueId,
        userId,
        type,
        metadata,
        note,
        isSystem
    });
    return await activity.save();
}

/**
 * Handle issue status transition based on verification verdict.
 */
async function handleVerificationVerdict(verificationResult) {
    const issue = await Issue.findById(verificationResult.issueId);
    if (!issue) throw new Error("Issue not found");

    const oldStatus = issue.status;
    let newStatus = oldStatus;
    let newVerificationStatus = verificationResult.status;

    // Phase 2 Section 7.1: Lifecycle Integration
    if (verificationResult.verdict === 'Verified') {
        newStatus = 'done';
    } else if (verificationResult.verdict === 'Needs Human Review') {
        newStatus = 'needs_review';
    } else if (verificationResult.verdict === 'Rejected') {
        newStatus = 'changes_requested';
        
        // Attach Judge's summary and blocking issues to the Issue
        let blockingText = "";
        if (verificationResult.judgeVerdict?.blocking_issues?.length > 0) {
            blockingText = `\n\n**[System] Verification Rejected (${new Date().toLocaleDateString()})**\n*Summary:* ${verificationResult.judgeVerdict.summary}\n\n*Blocking Issues:*\n- ${verificationResult.judgeVerdict.blocking_issues.join('\n- ')}`;
        } else if (verificationResult.summary) {
            blockingText = `\n\n**[System] Verification Rejected (${new Date().toLocaleDateString()})**\n*Summary:* ${verificationResult.summary}`;
        }
        
        if (blockingText) {
            issue.description = (issue.description || "") + blockingText;
        }
    }

    issue.status = newStatus;
    issue.verificationStatus = newVerificationStatus;
    issue.lastVerifiedAt = new Date();
    await issue.save();

    if (oldStatus !== newStatus) {
        await logIssueActivity(
            issue._id,
            'STATUS_CHANGE',
            {
                fromStatus: oldStatus,
                toStatus: newStatus,
                verdict: verificationResult.verdict,
                confidence: verificationResult.confidence,
                verificationRunId: verificationResult.verificationRunId,
                verificationResultId: verificationResult._id
            },
            `Automated verification result: ${verificationResult.verdict} (${Math.round(verificationResult.confidence * 100)}% confidence). Status changed from ${oldStatus} to ${newStatus}.`,
            null,
            true
        );
    }

    await logIssueActivity(
        issue._id,
        'VERIFICATION_COMPLETED',
        {
            verdict: verificationResult.verdict,
            confidence: verificationResult.confidence,
            verificationRunId: verificationResult.verificationRunId,
            verificationResultId: verificationResult._id,
            submissionId: verificationResult.submissionId
        },
        `Automated verification completed: ${verificationResult.verdict}`,
        null,
        true
    );

    return issue;
}

/**
 * Process a human review decision (override or approve).
 */
async function processHumanReview(verificationResultId, reviewerId, action, justification) {
    const result = await VerificationResult.findById(verificationResultId).populate('issueId submissionId');
    if (!result) throw new Error("Verification result not found");

    const issue = result.issueId;
    const oldStatus = issue.status;
    
    // Validate action
    if (!['APPROVE', 'OVERRIDE_REJECT'].includes(action)) {
        throw new Error("Invalid human review action");
    }

    // Update Verification Result
    result.humanReviewDecision = {
        reviewerId,
        action,
        justification,
        decidedAt: new Date(),
        previousAutomatedVerdict: result.verdict
    };
    
    let newStatus = oldStatus;
    let newVerificationStatus = result.status;

    if (action === 'APPROVE') {
        result.finalStatus = 'HUMAN_APPROVED';
        newStatus = 'done';
        newVerificationStatus = 'VERIFIED'; // Or HUMAN_APPROVED based on preference, using VERIFIED for consistency in UI
    } else if (action === 'OVERRIDE_REJECT') {
        result.finalStatus = 'HUMAN_REJECTED';
        newStatus = 'changes_requested';
        newVerificationStatus = 'NOT_VERIFIED'; // Or HUMAN_REJECTED
    }

    await result.save();

    // Update Issue
    issue.status = newStatus;
    issue.verificationStatus = newVerificationStatus;
    await issue.save();

    // Update Submission
    if (result.submissionId) {
        result.submissionId.status = newVerificationStatus;
        await result.submissionId.save();
    }

    // Log the human review decision
    await logIssueActivity(
        issue._id,
        'HUMAN_REVIEW_DECISION',
        {
            fromStatus: oldStatus,
            toStatus: newStatus,
            verdict: action,
            justification: justification,
            verificationResultId: result._id
        },
        `Human review: ${action}. Justification: ${justification}`,
        reviewerId,
        false
    );

    if (oldStatus !== newStatus) {
        await logIssueActivity(
            issue._id,
            'STATUS_CHANGE',
            {
                fromStatus: oldStatus,
                toStatus: newStatus
            },
            `Status updated to ${newStatus} following human review.`,
            reviewerId,
            false
        );
    }

    return { issue, verificationResult: result };
}

module.exports = {
    logIssueActivity,
    handleVerificationVerdict,
    processHumanReview
};
