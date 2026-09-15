export const currentGoalData = {
    role: "Backend Engineer",
    seniority: "Entry Level",
    companyType: "Product / Startup",
    estimatedHorizon: "Personalized",
    availableTime: "90 min/day"
};

export const readinessMetrics = {
    overall: 76,
    breakdown: [
        { label: "Profile", score: 82 },
        { label: "Technical Skills", score: 74 },
        { label: "Projects", score: 84 },
        { label: "Interview", score: 63 },
        { label: "Job Alignment", score: 79 }
    ]
};

export const gapAnalysis = [
    {
        id: "gap_1",
        skill: "System Design",
        priority: "High priority",
        currentState: 39,
        targetExpectation: "Important",
        targetText: "Developing → Strong",
        why: "Selected backend roles commonly assess system-design fundamentals.",
        evidence: [
            "Limited system-design practice",
            "No recent system-design mock interview",
            "Backend project contains limited architecture documentation"
        ],
        recommendation: "Start: Caching + database scaling fundamentals"
    },
    {
        id: "gap_2",
        skill: "DSA",
        priority: "Medium priority",
        currentState: 62,
        targetExpectation: "Required",
        targetText: "Moderate → Strong",
        why: "Core requirement for backend algorithmic screening.",
        evidence: [
            "Consistent practice observed",
            "Tree and Graph structures need strengthening"
        ],
        recommendation: "Focus on Tree traversal patterns"
    },
    {
        id: "gap_3",
        skill: "Cloud Deployment",
        priority: "Medium priority",
        currentState: 54,
        targetExpectation: "Helpful",
        targetText: "Basic → Moderate",
        why: "Product companies expect basic containerization and deployment familiarity.",
        evidence: [
            "Some AWS usage detected in projects",
            "Docker configuration missing"
        ],
        recommendation: "Containerize your primary backend project"
    },
    {
        id: "gap_4",
        skill: "Backend Core",
        priority: "Low priority",
        currentState: 78,
        targetExpectation: "Required",
        targetText: "Strong",
        why: "Foundational API and Database knowledge looks solid.",
        evidence: ["Strong project evidence", "Consistent use of Node/Express"],
        recommendation: "Maintain proficiency, defer deep dive for now."
    }
];

export const nextBestAction = {
    id: "nba_1",
    taskId: "task_4",
    title: "Database Scaling Fundamentals",
    reason: "High relevance + current weakness + manageable effort",
    actionText: "Complete"
};

export const roadmapPhases = [
    {
        id: "phase_1",
        name: "Foundation",
        description: "Solidify core API and DB knowledge"
    },
    {
        id: "phase_2",
        name: "Skill Strengthening",
        description: "Address major technical gaps"
    },
    {
        id: "phase_3",
        name: "Project Evidence",
        description: "Implement learnings into portfolio"
    },
    {
        id: "phase_4",
        name: "Interview Execution",
        description: "Simulation and mock interviews"
    }
];

export const roadmapTasks = [
    {
        id: "task_1",
        phaseId: "phase_1",
        week: 1,
        title: "Database Indexing Fundamentals",
        category: "Databases",
        priority: "High",
        type: "LEARN",
        effort: "45 minutes",
        why: "Improves query performance understanding and supports backend interview preparation.",
        prerequisites: ["Basic SQL"],
        successCriteria: [
            "Explain why indexes are used",
            "Identify common indexing trade-offs",
            "Solve 3 practice scenarios"
        ],
        status: "completed"
    },
    {
        id: "task_2",
        phaseId: "phase_1",
        week: 1,
        title: "API Error Handling",
        category: "Backend Architecture",
        priority: "Medium",
        type: "ANALYZE",
        effort: "30 minutes",
        why: "Ensures production-grade API robustness.",
        prerequisites: ["Express.js basic routing"],
        successCriteria: [
            "Review current project's error handling",
            "Implement central error middleware"
        ],
        status: "completed"
    },
    {
        id: "task_3",
        phaseId: "phase_2",
        week: 2,
        title: "Understand Caching Strategies",
        category: "System Design",
        priority: "High",
        type: "LEARN",
        effort: "60 minutes",
        why: "Caching is fundamental to high-scale backend design.",
        prerequisites: [],
        successCriteria: [
            "Understand Redis basics",
            "Differentiate Write-through vs Cache-aside"
        ],
        status: "completed"
    },
    {
        id: "task_4",
        phaseId: "phase_2",
        week: 2,
        title: "Database Scaling Fundamentals",
        category: "System Design",
        priority: "High",
        type: "LEARN",
        effort: "60 minutes",
        why: "Your selected target roles frequently require backend architecture and system-design fundamentals.",
        prerequisites: ["Database Indexing Fundamentals"],
        successCriteria: [
            "Understand horizontal vs vertical scaling",
            "Identify sharding trade-offs"
        ],
        status: "pending"
    },
    {
        id: "task_5",
        phaseId: "phase_3",
        week: 3,
        title: "Implement Redis Caching in Project",
        category: "Projects",
        priority: "Medium",
        type: "BUILD",
        effort: "120 minutes",
        why: "Provides tangible evidence of caching implementation.",
        prerequisites: ["Understand Caching Strategies"],
        successCriteria: [
            "Add Redis to your main Node.js project",
            "Update README to reflect architecture"
        ],
        status: "pending"
    },
    {
        id: "task_6",
        phaseId: "phase_4",
        week: 4,
        title: "System Design Mock Interview",
        category: "Interview",
        priority: "High",
        type: "SIMULATE",
        effort: "60 minutes",
        why: "Validates your recent learning under pressure.",
        prerequisites: ["Database Scaling Fundamentals"],
        successCriteria: [
            "Complete a mock design of a URL shortener",
            "Review feedback on trade-offs"
        ],
        status: "pending"
    }
];
