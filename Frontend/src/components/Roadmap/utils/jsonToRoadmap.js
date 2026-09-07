/**
 * Convert Stage5 Growth Plan JSON data into a roadmap structure.
 * Transforms thirtyDayPlan / sixtyDayPlan / ninetyDayPlan into stages.
 */

/**
 * Convert Growth Plan JSON to roadmap stages.
 * @param {Object} data - The Growth Plan data object
 * @returns {{ title: string, stages: Array, overallScore: Object }}
 */
export function parseGrowthPlanToRoadmap(data) {
    if (!data) return { title: 'Growth Plan', stages: [], overallScore: null };

    const stages = [];

    // Quick Wins as first stage
    const quickWins = data.quickWinsToday || [];
    if (quickWins.length > 0) {
        stages.push({
            title: 'Quick Wins — Today',
            description: 'Immediate actions you can complete in under 30 minutes',
            status: 'in-progress',
            isRecommended: true,
            topics: quickWins.map((win, i) => ({
                title: win.action,
                description: `Time: ${win.timeRequired || 'Quick'}`,
                subtopics: [],
                status: 'not-started',
                isRecommended: win.impact === 'high',
                isOptional: false,
                isAlternative: false,
                category: 'quick-win',
                estimatedTime: win.timeRequired || '',
                priority: win.impact || 'medium',
            })),
        });
    }

    // 30 Day Plan
    const thirtyDay = data.thirtyDayPlan || [];
    if (thirtyDay.length > 0) {
        stages.push({
            title: '30 Days — Foundation',
            description: 'Critical first-month priorities',
            status: 'not-started',
            topics: thirtyDay.map(item => planItemToTopic(item)),
        });
    }

    // 60 Day Plan
    const sixtyDay = data.sixtyDayPlan || [];
    if (sixtyDay.length > 0) {
        stages.push({
            title: '60 Days — Build Momentum',
            description: 'Intermediate goals to build capability',
            status: 'not-started',
            topics: sixtyDay.map(item => planItemToTopic(item)),
        });
    }

    // 90 Day Plan
    const ninetyDay = data.ninetyDayPlan || [];
    if (ninetyDay.length > 0) {
        stages.push({
            title: '90 Days — Ready to Apply',
            description: 'Final preparations for interview readiness',
            status: 'not-started',
            topics: ninetyDay.map(item => planItemToTopic(item)),
        });
    }

    // Portfolio Gaps
    const portfolioGaps = data.portfolioGaps || [];
    if (portfolioGaps.length > 0) {
        stages.push({
            title: 'Portfolio Gaps',
            description: 'Projects and evidence to build',
            status: 'not-started',
            topics: portfolioGaps.map(gap => ({
                title: gap.gap,
                description: gap.whyItMatters || '',
                subtopics: gap.projectIdea ? [{ title: `Project: ${gap.projectIdea}`, status: 'not-started' }] : [],
                status: 'not-started',
                isOptional: false,
                isAlternative: false,
                category: 'portfolio',
                priority: 'high',
            })),
        });
    }

    return {
        title: 'Your Growth Roadmap',
        stages,
        overallScore: data.overallReadinessScore || null,
    };
}

/**
 * Convert a single plan item (from 30/60/90 day plans) to a topic.
 */
function planItemToTopic(item) {
    return {
        title: item.title || 'Untitled',
        description: item.why || '',
        subtopics: (item.howTo || []).map(step => ({
            title: step,
            status: 'not-started',
        })),
        status: 'not-started',
        isRecommended: item.estimatedImpact === 'high',
        isOptional: false,
        isAlternative: false,
        category: item.category || '',
        estimatedTime: item.timeToAchieve || '',
        priority: item.priority || '',
        resource: item.resource || null,
        successMetric: item.successMetric || '',
        estimatedImpact: item.estimatedImpact || '',
    };
}
