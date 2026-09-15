export const skillArenaStats = {
    readiness: 74,
    categories: {
        strong: 8,
        developing: 6,
        needsAttention: 3,
        unknown: 4
    },
    topPriority: {
        id: "sys-design",
        name: "System Design",
        why: "High relevance to your target roles + limited current evidence + interview weakness detected"
    },
    nextBest: {
        id: "redis",
        name: "Redis",
        why: "Appears in 6 of your saved backend jobs and your project currently has limited evidence."
    },
    target: "Backend Engineer • Entry Level"
};

export const skillDebt = [
    {
        id: "sys-design",
        skill: "System Design",
        level: "High",
        whyAccumulated: "Repeatedly appears in jobs, weak interview performance, project lacks evidence",
        howToReduce: "Targeted practice + project application"
    },
    {
        id: "auto-testing",
        skill: "Automated Testing",
        level: "Medium",
        whyAccumulated: "Common requirement, missing from latest project evidence",
        howToReduce: "Write integration tests for your active backend project"
    },
    {
        id: "docker",
        skill: "Docker",
        level: "Low",
        whyAccumulated: "Required for senior roles, but not an immediate blocker",
        howToReduce: "Containerize your primary project"
    }
];

export const skillQueue = {
    now: ["sys-design"],
    next: ["redis"],
    maintain: ["nodejs", "postgresql"],
    explore: ["kafka"],
    defer: ["kubernetes"]
};

// Heatmap data points
export const heatmapData = [
    { name: "System Design", evidence: 20, relevance: 95, priority: "High" },
    { name: "Node.js", evidence: 85, relevance: 90, priority: "Maintain" },
    { name: "PostgreSQL", evidence: 75, relevance: 85, priority: "Maintain" },
    { name: "Kubernetes", evidence: 10, relevance: 40, priority: "Defer" },
    { name: "Redis", evidence: 40, relevance: 70, priority: "Next" },
    { name: "Testing", evidence: 30, relevance: 80, priority: "High" }
];

export const radarData = [
    { subject: "Backend", A: 85, fullMark: 100 },
    { subject: "Databases", A: 80, fullMark: 100 },
    { subject: "DSA", A: 60, fullMark: 100 },
    { subject: "System Design", A: 40, fullMark: 100 },
    { subject: "Cloud", A: 50, fullMark: 100 },
    { subject: "Testing", A: 45, fullMark: 100 },
];

export const mockSkills = [
    {
        id: "sys-design",
        name: "System Design",
        category: "System Design",
        state: "Developing", // Unknown, Exploring, Developing, Practicing, Strong Evidence
        evidenceStrength: "Limited → Moderate",
        confidence: "Low", // High, Medium, Low
        relevance: {
            career: "High",
            interview: "High",
            job: "High"
        },
        progress: 62,
        whyMatters: "System design appears relevant to your selected backend roles and recent interview feedback.",
        triangle: {
            know: "Strong",
            do: "Developing",
            show: "Limited"
        },
        triangleAction: "Your next best action is explaining and defending your design choices in an interview setting.",
        evidenceSources: [
            { source: "Interview Lab", type: "Assessment", strength: "Limited Evidence", date: "2 weeks ago", description: "Struggled with trade-offs in load balancing scenario." },
            { source: "Project Intelligence", type: "Code", strength: "Moderate Evidence", date: "1 month ago", description: "Basic API architecture present, but lacks scalability considerations." }
        ],
        dimensions: [
            { name: "API Fundamentals", state: "Strong" },
            { name: "Basic Architecture", state: "Strong" },
            { name: "Caching", state: "Needs Attention" },
            { name: "Database Scaling", state: "Needs Attention" },
            { name: "Load Balancing", state: "Needs Attention" }
        ],
        gaps: [
            {
                id: "gap-1",
                title: "Caching",
                priority: "High",
                evidence: "Developing",
                why: "Required for later distributed-system scenarios. Repeatedly missed in interviews.",
                effort: "Medium",
                impact: "High",
                nextStep: "Practice cache invalidation + TTL scenarios."
            },
            {
                id: "gap-2",
                title: "Database Scaling",
                priority: "Medium",
                evidence: "Limited",
                why: "Crucial for handling high concurrency in your target roles.",
                effort: "High",
                impact: "High",
                nextStep: "Learn sharding and read replicas."
            }
        ],
        practiceActivities: [
            { id: "p1", type: "Design", title: "Design a Rate Limiter", duration: "45 min", difficulty: "Hard" },
            { id: "p2", type: "Explain", title: "Cache Invalidation Strategies", duration: "15 min", difficulty: "Medium" },
            { id: "p3", type: "Learn", title: "Consistent Hashing Fundamentals", duration: "30 min", difficulty: "Medium" }
        ],
        projectApplication: {
            suggestion: "Add caching to the product search endpoint in your E-commerce API.",
            criteria: [
                "Implement Redis cache",
                "Handle cache expiration (TTL)",
                "Explain invalidation strategy",
                "Compare before/after latency"
            ]
        },
        interviewTopics: [
            "Trade-offs between SQL and NoSQL",
            "Handling sudden traffic spikes",
            "Designing a URL shortener",
            "Caching strategies"
        ],
        jobSignals: {
            analyzed: 10,
            matches: 8,
            message: "This skill is repeatedly relevant among your saved opportunities."
        },
        careerAlignment: "System Design supports your Backend Engineer trajectory and acts as a foundation for future Full-Stack or DevOps roles.",
        comparison: {
            target: "Kafka",
            recommendation: "System Design is the foundational prerequisite. Master the concepts here before diving into specific messaging tools like Kafka."
        },
        maintenanceStatus: "Active Practice",
        history: {
            delta: "+17",
            explanation: "System Design improved after 4 scenario-based practice sessions and one mock interview."
        },
        journey: [
            { stage: "Exploring", completed: true },
            { stage: "Practicing", completed: true },
            { stage: "Applied in Project", completed: false },
            { stage: "Assessed", completed: false },
            { stage: "Interview Practiced", completed: false },
            { stage: "Strong Evidence", completed: false }
        ],
        dependencies: {
            completed: ["API Fundamentals", "Database Fundamentals"],
            pending: ["Caching", "Load Balancing"]
        }
    },
    {
        id: "nodejs",
        name: "Node.js",
        category: "Backend",
        state: "Strong Evidence",
        evidenceStrength: "Strong Evidence",
        confidence: "High",
        relevance: {
            career: "High",
            interview: "Medium",
            job: "High"
        },
        progress: 85,
        whyMatters: "Core technology for your target backend roles. Maintenance is key.",
        triangle: {
            know: "Strong",
            do: "Strong",
            show: "Strong"
        },
        triangleAction: "You have solid evidence here. Focus on maintaining this skill while attacking your gaps.",
        evidenceSources: [
            { source: "Project Intelligence", type: "Code", strength: "Strong Evidence", date: "1 week ago", description: "Extensive usage in 3 active projects." },
            { source: "Resume", type: "Profile", strength: "Strong Evidence", date: "1 month ago", description: "Listed as primary backend language." }
        ],
        dimensions: [
            { name: "APIs", state: "Strong" },
            { name: "Authentication", state: "Strong" },
            { name: "Error Handling", state: "Developing" },
            { name: "Streams", state: "Limited" },
            { name: "Performance", state: "Developing" }
        ],
        gaps: [
             {
                id: "gap-3",
                title: "Error Handling",
                priority: "Medium",
                evidence: "Developing",
                why: "Improves API reliability and debugging.",
                effort: "Low",
                impact: "Medium",
                nextStep: "Implement centralized error handling middleware."
            }
        ],
        practiceActivities: [
             { id: "p4", type: "Debug", title: "Debug a Memory Leak", duration: "30 min", difficulty: "Hard" },
             { id: "p5", type: "Build", title: "Centralized Error Middleware", duration: "45 min", difficulty: "Medium" }
        ],
        projectApplication: {
            suggestion: "Refactor your auth service to use a centralized error handler.",
            criteria: [
                "Create CustomError class",
                "Implement error middleware",
                "Log errors appropriately"
            ]
        },
        interviewTopics: [
            "Event Loop mechanics",
            "Handling blocking operations",
            "Middleware patterns"
        ],
        jobSignals: {
            analyzed: 10,
            matches: 9,
            message: "Node.js is highly demanded in your saved jobs."
        },
        careerAlignment: "Core requirement for your Backend Engineer goal.",
        comparison: null,
        maintenanceStatus: "Maintenance Only",
        history: {
            delta: "+2",
            explanation: "Maintained strong evidence through consistent project activity."
        },
        journey: [
            { stage: "Exploring", completed: true },
            { stage: "Practicing", completed: true },
            { stage: "Applied in Project", completed: true },
            { stage: "Assessed", completed: true },
            { stage: "Interview Practiced", completed: true },
            { stage: "Strong Evidence", completed: true }
        ],
         dependencies: {
            completed: ["JavaScript Fundamentals", "Async Programming"],
            pending: []
        }
    },
    {
        id: "redis",
        name: "Redis",
        category: "Databases",
        state: "Developing",
        evidenceStrength: "Moderate",
        confidence: "Medium",
        relevance: {
            career: "High",
            interview: "High",
            job: "High"
        },
        progress: 45,
        whyMatters: "Appears frequently in your saved backend roles. Essential for performance optimization.",
        triangle: {
            know: "Moderate",
            do: "Developing",
            show: "Limited"
        },
        triangleAction: "You understand the basics. Next step is practical implementation.",
        evidenceSources: [
            { source: "Skill Assessment", type: "Quiz", strength: "Moderate Evidence", date: "3 days ago", description: "Passed basic caching concepts check." }
        ],
        dimensions: [
            { name: "Key-Value Basics", state: "Strong" },
            { name: "Caching Strategies", state: "Developing" },
            { name: "Data Structures", state: "Limited" },
            { name: "Pub/Sub", state: "Unknown" }
        ],
        gaps: [], // omitted for brevity
        practiceActivities: [],
        projectApplication: null,
        interviewTopics: [],
        jobSignals: { analyzed: 10, matches: 6, message: "" },
        careerAlignment: "Important for scaling backend systems.",
        comparison: null,
        maintenanceStatus: "Active Practice",
        history: { delta: "+10", explanation: "Started practicing caching strategies." },
        journey: [
            { stage: "Exploring", completed: true },
            { stage: "Practicing", completed: true },
            { stage: "Applied in Project", completed: false },
            { stage: "Assessed", completed: false },
            { stage: "Interview Practiced", completed: false },
            { stage: "Strong Evidence", completed: false }
        ],
         dependencies: { completed: [], pending: [] }
    },
     {
        id: "kubernetes",
        name: "Kubernetes",
        category: "DevOps",
        state: "Unknown",
        evidenceStrength: "Unknown",
        confidence: "Low",
        relevance: {
            career: "Low",
            interview: "Low",
            job: "Medium"
        },
        progress: 0,
        whyMatters: "Often listed in jobs, but usually not expected for entry-level backend roles.",
        triangle: { know: "Unknown", do: "Unknown", show: "Unknown" },
        triangleAction: "Focus on application fundamentals before diving into complex orchestration.",
        evidenceSources: [],
        dimensions: [],
        gaps: [],
        practiceActivities: [],
        projectApplication: null,
        interviewTopics: [],
        jobSignals: { analyzed: 10, matches: 4, message: "" },
        careerAlignment: "Low priority for current entry-level target.",
        comparison: null,
        maintenanceStatus: "Defer",
        history: { delta: "0", explanation: "No recent activity." },
        journey: [
            { stage: "Exploring", completed: false },
            { stage: "Practicing", completed: false },
            { stage: "Applied in Project", completed: false },
            { stage: "Assessed", completed: false },
            { stage: "Interview Practiced", completed: false },
            { stage: "Strong Evidence", completed: false }
        ],
         dependencies: { completed: [], pending: [] }
    }
];

export const skillClusters = {
    "Foundational": ["JavaScript Fundamentals", "DSA", "Async Programming"],
    "Backend": ["Node.js", "Express", "REST APIs", "GraphQL"],
    "Databases": ["PostgreSQL", "MongoDB", "Redis"],
    "System Design": ["System Design", "Caching", "Microservices"],
    "DevOps": ["Docker", "AWS", "CI/CD", "Kubernetes"]
};
