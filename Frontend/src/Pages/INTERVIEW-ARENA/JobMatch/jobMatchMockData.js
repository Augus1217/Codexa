export const dashboardStats = {
    saved: 12,
    strongMatches: 4,
    partialMatches: 5,
    lowAlignment: 3
};

export const opportunityPortfolio = {
    applyNow: 3,
    prepareThenApply: 5,
    stretch: 2,
    saveForLater: 7
};

export const mockJobs = [
    {
        id: "job_1",
        title: "Backend Engineer",
        company: "Stripe",
        location: "Bengaluru",
        workMode: "Hybrid",
        experienceLevel: "Entry Level (0-2 years)",
        postedAt: "2 days ago",
        analyzedAt: "2 hours ago",
        source: "Job Board",
        status: "Analyzed",
        confidence: "High",
        confidenceReason: "The job description clearly specified seniority, required experience, and technology stack.",
        match: {
            overall: 91,
            roleAlignment: 94,
            skillAlignment: 88,
            projectAlignment: 91,
            experienceAlignment: 76,
            resumeAlignment: 84,
            interviewAlignment: 69
        },
        readiness: {
            overall: 64,
            profile: 82,
            resume: 79,
            technical: 71,
            project: 88,
            interview: 53
        },
        priority: "HIGH",
        decisionCategory: "APPLY NOW", // APPLY NOW, PREPARE THEN APPLY, STRETCH, SAVE FOR LATER
        careerValue: "High",
        careerValueReason: "Provides strong alignment with your target backend path.",
        careerAlignmentScore: 94,
        descriptionHealth: {
            clarity: "High",
            completeness: "High",
            specificity: "High"
        },
        decision: {
            text: "YES — Apply Now",
            why: [
                "Strong alignment with core backend requirements",
                "Relevant project evidence (CodeSarthi Backend)",
                "Most required technologies are demonstrated"
            ],
            gaps: [
                "Limited Redis evidence",
                "Interview readiness could improve"
            ],
            action: "Apply now + continue targeted preparation"
        },
        requirements: [
            { id: "req_1", category: "Must Have", title: "Node.js", importance: "Must Have", evidenceLevel: "Strong Evidence", evidenceSource: ["Project A", "GitHub", "Resume"] },
            { id: "req_2", category: "Must Have", title: "REST APIs", importance: "Must Have", evidenceLevel: "Strong Evidence", evidenceSource: ["CodeSarthi API", "GitHub"] },
            { id: "req_3", category: "Must Have", title: "PostgreSQL", importance: "Must Have", evidenceLevel: "Strong Evidence", evidenceSource: ["Project B", "Skill Arena"] },
            { id: "req_4", category: "Important", title: "Docker", importance: "Important", evidenceLevel: "Moderate Evidence", evidenceSource: ["Configuration detected", "Limited project usage"] },
            { id: "req_5", category: "Nice to Have", title: "Redis", importance: "Nice to Have", evidenceLevel: "Limited Evidence", evidenceSource: ["Dependency detected", "No advanced usage"] },
            { id: "req_6", category: "Nice to Have", title: "AWS", importance: "Nice to Have", evidenceLevel: "Limited Evidence", evidenceSource: ["S3 usage detected"] }
        ],
        responsibilities: [
            { text: "Build scalable REST APIs", evidenceLevel: "Strong Evidence", evidenceDetails: ["Node.js project", "REST endpoint implementation", "Database-backed workflows"] },
            { text: "Design distributed systems", evidenceLevel: "Limited Evidence", evidenceDetails: ["Limited system-design practice detected"] },
            { text: "Optimize database queries", evidenceLevel: "Moderate Evidence", evidenceDetails: ["PostgreSQL indexing observed", "No query profiling evidence"] }
        ],
        gaps: [
            { skill: "System Design", importance: "High", evidence: "Developing", gapLevel: "Meaningful", why: "The role includes backend architecture responsibilities.", recommendedAction: "Complete API scaling + caching practice", effort: "Medium", impact: "High" },
            { skill: "AWS", importance: "Preferred", evidence: "Limited", gapLevel: "Small", why: "Preferred skill rather than core requirement.", recommendedAction: "Do not delay application solely for this skill", effort: "High", impact: "Low" }
        ],
        projectRelevance: [
            { name: "CodeSarthi Backend", relevance: "High relevance", details: ["Demonstrates APIs, authentication, deployment mapping to major job responsibilities"] },
            { name: "E-Commerce Microservice", relevance: "Moderate relevance", details: ["Demonstrates PostgreSQL integration"] }
        ],
        interviewPrep: {
            score: 67,
            dimensions: { technical: 78, behavioral: 64, project: 84, systemDesign: 52 },
            likelyTopics: [
                { topic: "Backend APIs", relevance: "High" },
                { topic: "Database Design", relevance: "High" },
                { topic: "System Design", relevance: "High" },
                { topic: "Docker", relevance: "Moderate" },
                { topic: "Project Ownership", relevance: "Behavioral" }
            ],
            mainGap: "system-design depth"
        },
        resumeStrategy: {
            emphasize: ["REST APIs", "PostgreSQL", "Docker"],
            reduceEmphasis: ["Frontend tools (React, CSS)"],
            projectsToFeature: ["CodeSarthi Backend", "E-Commerce Microservice"],
            missingEvidence: ["Automated testing (Jest/Mocha)"]
        },
        preparationPlan: {
            estimatedEffort: "6–8 hours",
            tasks: [
                "Practice Redis fundamentals",
                "Review API scalability",
                "Take backend mock interview",
                "Improve project architecture explanation"
            ]
        }
    },
    {
        id: "job_2",
        title: "Backend Developer",
        company: "Acme Corp",
        location: "Remote",
        workMode: "Remote",
        experienceLevel: "Junior",
        postedAt: "5 days ago",
        analyzedAt: "1 day ago",
        source: "LinkedIn",
        status: "Analyzed",
        confidence: "Medium",
        confidenceReason: "Experience requirements were not clearly specified.",
        match: {
            overall: 84,
            roleAlignment: 88,
            skillAlignment: 82,
            projectAlignment: 85,
            experienceAlignment: 80,
            resumeAlignment: 78,
            interviewAlignment: 72
        },
        readiness: {
            overall: 77,
            profile: 80,
            resume: 75,
            technical: 82,
            project: 84,
            interview: 68
        },
        priority: "HIGH",
        decisionCategory: "APPLY NOW",
        careerValue: "High",
        careerValueReason: "Good stepping stone for backend architecture.",
        careerAlignmentScore: 81,
        descriptionHealth: {
            clarity: "Medium",
            completeness: "Medium",
            specificity: "Medium"
        }
    },
    {
        id: "job_3",
        title: "Full Stack Engineer",
        company: "TechNova",
        location: "Pune",
        workMode: "On-site",
        experienceLevel: "1-3 years",
        postedAt: "1 week ago",
        analyzedAt: "3 days ago",
        source: "Company Site",
        status: "Analyzed",
        confidence: "High",
        confidenceReason: "Comprehensive job description.",
        match: {
            overall: 78,
            roleAlignment: 70,
            skillAlignment: 85,
            projectAlignment: 78,
            experienceAlignment: 80,
            resumeAlignment: 75,
            interviewAlignment: 65
        },
        readiness: {
            overall: 82,
            profile: 85,
            resume: 80,
            technical: 84,
            project: 86,
            interview: 74
        },
        priority: "MEDIUM",
        decisionCategory: "PREPARE THEN APPLY",
        careerValue: "Medium",
        careerValueReason: "Role is more frontend-heavy than your current target.",
        careerAlignmentScore: 73,
        descriptionHealth: {
            clarity: "High",
            completeness: "High",
            specificity: "High"
        },
        decision: {
            text: "YES — BUT PREPARE FIRST",
            why: [
                "The role aligns with your technical foundation",
                "Two meaningful gaps in required frontend framework depth"
            ],
            gaps: [
                "React Advanced Patterns",
                "State Management"
            ],
            action: "Spend 5–7 focused sessions preparing these areas, then proceed."
        }
    },
    {
        id: "job_4",
        title: "Senior Backend Engineer",
        company: "CloudScale",
        location: "Mumbai",
        workMode: "Hybrid",
        experienceLevel: "4+ years",
        postedAt: "3 days ago",
        analyzedAt: "1 hour ago",
        source: "Referral",
        status: "Analyzed",
        confidence: "High",
        confidenceReason: "Very detailed job description.",
        match: {
            overall: 74,
            roleAlignment: 90,
            skillAlignment: 75,
            projectAlignment: 65,
            experienceAlignment: 40,
            resumeAlignment: 60,
            interviewAlignment: 55
        },
        readiness: {
            overall: 48,
            profile: 60,
            resume: 55,
            technical: 65,
            project: 50,
            interview: 40
        },
        priority: "LOW",
        decisionCategory: "STRETCH",
        careerValue: "High",
        careerValueReason: "Excellent target role, but significant experience gap.",
        careerAlignmentScore: 92,
        descriptionHealth: {
            clarity: "High",
            completeness: "High",
            specificity: "High"
        },
        decision: {
            text: "STRETCH OPPORTUNITY",
            why: [
                "You satisfy many fundamentals (Node.js, Postgres)",
                "Large gap in required years of experience",
                "Advanced system design requirements lack evidence"
            ],
            gaps: [
                "System Architecture at scale",
                "Kubernetes",
                "Mentorship experience"
            ],
            action: "Consider applying if the remaining gaps are realistically addressable, but expect low conversion."
        }
    },
    {
        id: "job_5",
        title: "DevOps Engineer",
        company: "InfraCorp",
        location: "Bengaluru",
        workMode: "Remote",
        experienceLevel: "Entry Level",
        postedAt: "2 weeks ago",
        analyzedAt: "1 week ago",
        source: "Job Board",
        status: "Analyzed",
        confidence: "High",
        confidenceReason: "Standard DevOps job description.",
        match: {
            overall: 58,
            roleAlignment: 40,
            skillAlignment: 50,
            projectAlignment: 45,
            experienceAlignment: 70,
            resumeAlignment: 55,
            interviewAlignment: 45
        },
        readiness: {
            overall: 43,
            profile: 50,
            resume: 45,
            technical: 48,
            project: 40,
            interview: 35
        },
        priority: "LOW",
        decisionCategory: "SAVE FOR LATER",
        careerValue: "Low",
        careerValueReason: "Role is heavily focused on DevOps, while your selected long-term goal is backend engineering.",
        careerAlignmentScore: 40,
        descriptionHealth: {
            clarity: "Medium",
            completeness: "High",
            specificity: "High"
        },
        decision: {
            text: "LOW PRIORITY",
            why: [
                "Role is heavily focused on technologies outside your selected career direction",
                "Several core requirements currently lack evidence",
                "High preparation effort relative to relevance"
            ],
            gaps: [
                "Kubernetes",
                "Terraform",
                "CI/CD Pipeline Design"
            ],
            action: "Focus on Job 1 (Backend Engineer) and Job 2 first."
        }
    }
];

export const skillMarketSignals = [
    { skill: "Node.js", percentage: 82 },
    { skill: "PostgreSQL", percentage: 67 },
    { skill: "Docker", percentage: 60 },
    { skill: "System Design", percentage: 60 },
    { skill: "Redis", percentage: 42 }
];
