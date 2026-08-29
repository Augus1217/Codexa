module.exports = {
    version: 'truth-policy-v1',
    description: 'Deterministic Verdict Aggregation Policy',

    // Rules for determining the overall verdict
    aggregateVerdict: (checkpointVerdicts) => {
        if (!checkpointVerdicts || checkpointVerdicts.length === 0) {
            return 'NOT_VERIFIED';
        }

        const total = checkpointVerdicts.length;
        let verifiedCount = 0;
        let notAddressedCount = 0;
        let needsReviewCount = 0;
        let unverifiableCount = 0;
        let partialCount = 0;
        
        let hasCriticalFailure = false;
        let hasCriticalReview = false;
        
        checkpointVerdicts.forEach(cv => {
            const priority = cv.priority || 'NORMAL';
            const isCritical = priority === 'CRITICAL' || priority === 'Required';
            
            if (cv.status === 'VERIFIED') verifiedCount++;
            else if (cv.status === 'NOT_ADDRESSED') notAddressedCount++;
            else if (cv.status === 'NEEDS_HUMAN_REVIEW') needsReviewCount++;
            else if (cv.status === 'UNVERIFIABLE') unverifiableCount++;
            else if (cv.status === 'PARTIALLY_VERIFIED') partialCount++;

            if (isCritical) {
                if (cv.status === 'NOT_ADDRESSED' || cv.status === 'UNVERIFIABLE') {
                    hasCriticalFailure = true;
                } else if (cv.status === 'NEEDS_HUMAN_REVIEW') {
                    hasCriticalReview = true;
                } else if (cv.status === 'PARTIALLY_VERIFIED') {
                    hasCriticalFailure = true; // Criticals must be fully verified
                }
            }
        });

        // 1. Critical fail takes precedence
        if (hasCriticalFailure) {
            if (notAddressedCount === total || (notAddressedCount + unverifiableCount === total)) {
                return 'NOT_VERIFIED';
            }
            return 'PARTIALLY_VERIFIED';
        }

        // 2. Critical review takes precedence over pass
        if (hasCriticalReview) {
            return 'NEEDS_HUMAN_REVIEW';
        }

        // 3. If everything is completely not addressed
        if (notAddressedCount === total) {
            return 'NOT_VERIFIED';
        }

        // 4. If everything is verified
        if (verifiedCount === total) {
            return 'VERIFIED';
        }

        // 5. If there are things that need review, we need human review
        if (needsReviewCount > 0) {
            return 'NEEDS_HUMAN_REVIEW';
        }

        // 6. Otherwise it's partially verified
        return 'PARTIALLY_VERIFIED';
    },

    calculateScore: (checkpointVerdicts) => {
        if (!checkpointVerdicts || checkpointVerdicts.length === 0) return 0;
        let score = 0;
        let maxScore = 0;

        checkpointVerdicts.forEach(cv => {
            const priority = cv.priority || 'NORMAL';
            let weight = 1;
            if (priority === 'CRITICAL' || priority === 'Required') weight = 5;
            else if (priority === 'HIGH') weight = 3;
            else if (priority === 'OPTIONAL' || priority === 'Suggested') weight = 0.5;

            maxScore += weight;

            if (cv.status === 'VERIFIED') {
                score += weight;
            } else if (cv.status === 'PARTIALLY_VERIFIED') {
                score += (weight * 0.5);
            }
        });

        return maxScore === 0 ? 0 : Math.round((score / maxScore) * 100);
    }
};
