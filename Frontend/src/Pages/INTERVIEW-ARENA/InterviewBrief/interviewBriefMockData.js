export const mockInterviews = [
    {
        id: "ib-1",
        applicationId: "app-2", // Links to Company B Backend Developer
        role: "Backend Developer",
        company: "Company B",
        roundType: "Technical Interview",
        date: "Sep 15",
        duration: "45 min",
        status: "Completed",
        outcome: "Awaiting decision",
        jobMatchScore: 91,
        preInterviewReadiness: 72,
        projectsDiscussed: ["CodeSarthi", "Developer Dashboard"],
        previousMocks: 2,
        
        performance: {
            overall: 76,
            dimensions: {
                TechnicalAccuracy: 81,
                ProblemSolving: 78,
                Communication: 73,
                Depth: 68,
                TradeOffReasoning: 59,
                ProjectExplanation: 86
            }
        },

        coreThemes: [
            "Backend APIs",
            "PostgreSQL",
            "System Design",
            "Project Architecture"
        ],

        biggestLearning: {
            title: "Trade-off reasoning",
            description: "Your answers generally described your chosen approach but did not consistently explain why alternatives were rejected.",
            skillId: "system-design",
            skillName: "System Design"
        },

        nextBestAction: {
            title: "Complete a 20-minute system-design trade-off simulation.",
            actionType: "Practice",
            link: "/app/career/interview-lab"
        },

        depthBreakpoint: {
            topic: "System Design",
            levels: [
                { level: "Basic concepts", status: "Strong" },
                { level: "Architecture selection", status: "Strong" },
                { level: "Scaling", status: "Developing" },
                { level: "Failure handling", status: "Weak" }
            ],
            summary: "Your confidence dropped primarily when the discussion moved into failure handling."
        },

        heatmap: [
            { dimension: "Technical Accuracy", status: "Strong" },
            { dimension: "Communication", status: "Developing" },
            { dimension: "Trade-offs", status: "Weak" },
            { dimension: "Project Knowledge", status: "Strong" },
            { dimension: "Behavioral", status: "Developing" }
        ],

        strongestMoments: [
            { id: "sm-1", text: "Clearly explained authentication architecture.", questionId: "q-4" },
            { id: "sm-2", text: "Correctly identified PostgreSQL indexing strategy.", questionId: "q-1" },
            { id: "sm-3", text: "Used your project experience effectively.", questionId: "q-5" }
        ],

        weakestMoments: [
            { id: "wm-1", text: "Did not clarify requirements before designing.", impact: "Reduced alignment on system scale.", action: "Practice clarifying assumptions." },
            { id: "wm-2", text: "Missed trade-offs between two database approaches.", impact: "Showed lack of architectural depth.", action: "Review SQL vs NoSQL trade-offs." }
        ],

        missedOpportunities: [
            {
                question: "Tell me about your project.",
                observation: "Focused heavily on features rather than technical decisions.",
                improvement: "Briefly establish the problem, your exact technical contribution, decisions made, and the measurable result."
            }
        ],

        questions: [
            {
                id: "q-1",
                category: "Technical",
                type: "Deep",
                tags: ["Database", "Performance"],
                question: "Explain database indexing and when NOT to use it.",
                answer: "Indexing creates a data structure that improves read speed. I would use it on frequently queried columns. I wouldn't use it on small tables.",
                assessment: {
                    status: "Developing",
                    strong: ["Correctly identified read speed improvement."],
                    missing: ["Did not mention the write-performance trade-off.", "Did not mention memory overhead."]
                },
                followUp: {
                    question: "How does indexing affect write-heavy workloads?",
                    observation: "Interviewer had to prompt for the trade-off. Your response showed you understood it once prompted, but it should have been in the initial explanation."
                }
            },
            {
                id: "q-2",
                category: "System Design",
                type: "Design",
                tags: ["Architecture", "API", "Rate Limiting"],
                question: "Design a rate-limited API for a high-traffic service.",
                answer: "I would use Redis to store a counter for each user IP. When a request comes in, I increment the counter. If it exceeds the limit, I return 429.",
                assessment: {
                    status: "Strong",
                    strong: ["Clear, direct approach.", "Correctly chose Redis for low-latency counting."],
                    missing: ["Did not clarify what 'high-traffic' means (scale assumptions)."]
                },
                structureAnalysis: {
                    pattern: "Solution → Explanation",
                    recommendation: "Try clarifying assumptions (scale, accuracy needs) before committing to the Redis token bucket/counter solution."
                },
                retry: {
                    available: true,
                    originalScore: 62,
                    newScore: null,
                    whyImprove: "Clarify requirements and discuss sliding window vs fixed window algorithms."
                }
            },
            {
                id: "q-3",
                category: "System Design",
                type: "Edge Case",
                tags: ["Failure Handling"],
                question: "What happens if the Redis node goes down?",
                answer: "The API would fail. We should probably have a backup.",
                assessment: {
                    status: "Weak",
                    strong: [],
                    missing: ["Lacked depth on Redis replication, Sentinel, or fallback to local memory.", "Missed opportunity to discuss fail-open vs fail-closed trade-offs."]
                }
            },
            {
                id: "q-4",
                category: "Project",
                type: "Application",
                tags: ["Architecture", "Authentication"],
                question: "Explain the authentication architecture in the CodeSarthi project.",
                answer: "We used JWTs stored in HTTP-only cookies. The backend validates the signature using a secret key. This prevents XSS attacks from reading the token.",
                assessment: {
                    status: "Strong",
                    strong: ["Clear explanation.", "Showed security awareness (HTTP-only cookies vs XSS)."],
                    missing: []
                }
            },
            {
                id: "q-5",
                category: "Behavioral",
                type: "Scenario",
                tags: ["Conflict Resolution"],
                question: "Tell me about a difficult technical decision you had to make.",
                answer: "We had to choose between MongoDB and PostgreSQL for the dashboard. I pushed for PostgreSQL because the data was highly relational. We went with it and it worked well.",
                assessment: {
                    status: "Developing",
                    strong: ["Clear Situation and Action."],
                    missing: ["Result lacked quantifiable metrics or specific technical outcomes."]
                },
                starAnalysis: {
                    S: "✓", T: "✓", A: "✓", R: "△"
                }
            }
        ],

        composition: [
            { category: "System Design", percentage: 40 },
            { category: "Project", percentage: 20 },
            { category: "Technical", percentage: 20 },
            { category: "Behavioral", percentage: 20 }
        ],

        interviewerFollowUpThemes: [
            "Trade-offs",
            "Failure handling",
            "Security"
        ],
        
        projectDefense: {
            projectId: "proj-1",
            projectName: "CodeSarthi",
            score: 78,
            strong: "Project architecture familiarity",
            weak: "Trade-off explanation for database choices"
        },

        skillImpact: [
            { skill: "System Design", impact: "Failure Handling", evidence: "Weak", action: "Practice failure scenarios" },
            { skill: "PostgreSQL", impact: "Indexing Trade-offs", evidence: "Developing", action: "Review DB performance" }
        ],

        roadmapImpact: {
            add: ["Database trade-off practice", "System-design mock: Failure scenarios"],
            reduce: ["Generic DSA revision"],
            reason: "Recent interview evidence suggests architecture reasoning is currently a higher priority."
        },

        lessons: [
            "Explain trade-offs explicitly without being prompted.",
            "Clarify assumptions (like scale) before starting an architecture design.",
            "Connect project answers to measurable outcomes."
        ],

        revisitQueue: [
            { priority: "High", topic: "System-design failure handling (Redis failover)" },
            { priority: "High", topic: "Database indexing write trade-offs" },
            { priority: "Low", topic: "STAR method results quantification" }
        ],

        signals: [
            { topic: "System Design", attention: "High" },
            { topic: "PostgreSQL", attention: "Medium" },
            { topic: "Behavioral", attention: "Low" }
        ]
    }
];

export const globalPatterns = {
    recurringWeaknesses: [
        { topic: "Architecture depth", frequency: 3, trend: "Developing", description: "Has appeared as a development area in 3 recent recorded interviews." }
    ],
    recurringStrengths: [
        { topic: "Project explanation", frequency: 4, trend: "Strong", description: "Has been a consistent strength across 4 recorded interviews." }
    ]
};
