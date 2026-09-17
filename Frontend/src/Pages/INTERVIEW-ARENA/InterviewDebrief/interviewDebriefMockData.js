export const mockDebriefs = [
    {
        id: "idb-1",
        interviewId: "ib-1",
        role: "Backend Engineer",
        company: "Company A",
        roundType: "Technical Interview",
        date: "Sep 15",
        outcome: "Awaiting Decision",
        
        executiveDebrief: {
            overall: "This interview confirmed that your backend fundamentals are strong, but architecture depth remains a gap.",
            biggestLearning: "Trade-off reasoning requires explicit communication before committing to an architecture."
        },

        framework: {
            keep: [
                "Starting answers with clear structure.",
                "Using project experience as evidence."
            ],
            start: [
                "Stating assumptions before system design decisions.",
                "Clarifying exact constraints (scale, read/write ratio)."
            ],
            change: [
                "Discuss trade-offs explicitly rather than just explaining the chosen solution."
            ],
            stop: [
                "Jumping immediately into implementation details for open-ended architecture questions."
            ]
        },

        patterns: [
            { id: "p1", topic: "Architecture Depth", type: "Technical", status: "Recurring", frequency: 4, description: "Has appeared as a development area in 4 recorded technical interviews." },
            { id: "p2", topic: "Project Storytelling", type: "Communication", status: "Recurring", frequency: 3, description: "Consistent strength across multiple interviews." },
            { id: "p3", topic: "Database Indexing", type: "Technical", status: "Resolved", frequency: 0, description: "Has not appeared as a weakness in your last 3 recorded interviews." },
            { id: "p4", topic: "Assumption Clarification", type: "Process", status: "Emerging", frequency: 1, description: "First time this gap heavily impacted an architecture question." }
        ],

        lessons: [
            { id: "l1", title: "Clarify requirements before proposing architecture", value: "High Value", action: "Reusable in all future system design rounds." },
            { id: "l2", title: "Explain why an approach was chosen, not only how it works", value: "High Value", action: "Crucial for senior-level evaluations." },
            { id: "l3", title: "Ensure project metrics are ready to share", value: "Medium Value", action: "Useful for behavioral rounds." }
        ],

        nextBestAction: {
            title: "Compare two backend architectures under scaling constraints.",
            type: "Practice",
            why: ["Appeared in this interview", "Appeared in 3 previous interviews", "Relevant to current target role", "Skill Arena evidence is developing"],
            effort: "30 minutes",
            link: "/app/career/interview-lab"
        },

        actionCenter: [
            { title: "Start system-design practice", impact: "High", urgency: "High", effort: "Medium", status: "pending" },
            { title: "Update project architecture notes", impact: "Medium", urgency: "Medium", effort: "Low", status: "completed" },
            { title: "Save trade-off lesson to playbook", impact: "High", urgency: "Low", effort: "Low", status: "pending" }
        ],

        careerUpdates: {
            roadmap: {
                additions: ["System Design — trade-offs practice"],
                priorityChanges: [{ item: "Database Architecture", change: "Raised Priority" }],
                deferred: ["Advanced Kubernetes"],
                reason: "Recent interview evidence suggests architecture reasoning is the higher-value preparation gap."
            },
            skillArena: [
                { skill: "System Design", newState: "High Priority Development", previousState: "Developing" }
            ],
            projectIntelligence: [
                { project: "CodeSarthi", recommendation: "Document architecture boundaries and trade-off decisions made during development." }
            ]
        },

        memoryCard: {
            remember: [
                "Clarify assumptions first",
                "Discuss trade-offs explicitly",
                "Keep project explanations concise",
                "Prepare database scaling scenarios"
            ],
            nextPractice: "System Design — 30 min"
        },

        strategyScorecard: {
            RequirementClarification: "Needs Work",
            AnswerStructure: "Strong",
            TimeManagement: "Strong",
            ProjectStorytelling: "Strong",
            FollowUpHandling: "Developing",
            TradeOffDiscussion: "Needs Work"
        },

        historicalProgress: {
            metric: "Trade-offs",
            trend: "Improved slightly, but still a priority gap.",
            history: [
                { date: "Aug 1", status: "Weak" },
                { date: "Aug 20", status: "Developing" },
                { date: "Sep 15", status: "Developing" }
            ]
        }
    }
];
