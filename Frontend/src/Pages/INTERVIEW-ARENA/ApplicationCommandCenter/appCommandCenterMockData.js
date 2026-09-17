export const commandCenterStats = {
    activeApplications: 18,
    interviews: 4,
    awaitingResponse: 6,
    followUpsDue: 3,
    offers: 1,
    pipelineHealth: {
        thisMonth: 14,
        interviews: 4,
        progressionRate: 29, // percentage
        responses: 8,
        offers: 1
    },
    funnel: {
        saved: 45,
        applied: 18,
        assessments: 6,
        interviews: 4,
        finalRounds: 2,
        offers: 1
    },
    funnelDrops: {
        largest: "Saved → Applied",
        savedToApplied: 40,
        appliedToAssessment: 33,
        assessmentToInterview: 67,
        interviewToFinal: 50
    },
    qualityAnalysis: {
        total: 18,
        targeted: 12,
        resumeCustomized: 10,
        preparationBacked: 8
    },
    strategy: {
        targeted: 12,
        broad: 6,
        stretch: 3,
        immediateFit: 8,
        recommendation: "Your current applications are concentrated in backend roles, which aligns with your target."
    }
};

export const todaysActions = [
    {
        id: "act-1",
        type: "FollowUp",
        appId: "app-1",
        company: "Company A",
        role: "Backend Engineer",
        actionText: "Follow up",
        why: "7 business days have passed since application.",
        priority: "High"
    },
    {
        id: "act-2",
        type: "Prepare",
        appId: "app-2",
        company: "Company B",
        role: "System Design Interview",
        actionText: "Practice system-design mock",
        why: "Interview scheduled in 36 hours + recent interview weakness detected in trade-offs.",
        priority: "High"
    },
    {
        id: "act-3",
        type: "Resume",
        appId: "app-3",
        company: "Company C",
        role: "Backend Developer",
        actionText: "Missing role-specific version",
        why: "Improve match score before applying.",
        priority: "Medium"
    },
    {
        id: "act-4",
        type: "Deadline",
        appId: "app-4",
        company: "Company D",
        role: "Backend Engineer",
        actionText: "Assessment due today",
        why: "Expires in 8 hours.",
        priority: "High"
    }
];

export const pipelineStages = [
    "Saved",
    "Preparing",
    "Applied",
    "Assessment",
    "Interview",
    "Decision",
    "Offer",
    "Rejected"
];

export const mockApplications = [
    {
        id: "app-1",
        company: "Company A",
        role: "Backend Engineer",
        location: "Remote, US",
        workMode: "Remote",
        stage: "Awaiting Response",
        pipelineStage: "Applied",
        priority: "High",
        health: "On Track",
        jobMatch: 91,
        readiness: 72,
        careerAlignment: 94,
        interviewReadiness: 68,
        appliedDate: "2023-09-08",
        savedDate: "2023-09-05",
        nextAction: "Follow up",
        nextActionWhy: "7 business days have passed since application.",
        resume: {
            id: "res-1",
            name: "Backend_v4",
            created: "Sep 12",
            optimizedFor: "Backend Engineer",
            skillsEmphasized: ["Node.js", "PostgreSQL", "Docker"],
            projectsEmphasized: ["CodeSarthi Backend", "Developer Dashboard"],
            performance: "8 applications, 2 interviews"
        },
        projectsShowcased: [
            { name: "CodeSarthi", why: "Strong relevance to backend requirements" },
            { name: "Developer Dashboard", why: "Demonstrates full-stack capabilities" }
        ],
        preparation: {
            readiness: 74,
            completed: ["Resume customization", "Project review", "Database fundamentals"],
            inProgress: ["System Design"],
            notStarted: ["Behavioral Questions"]
        },
        strengths: ["Backend project relevance", "PostgreSQL experience", "REST API evidence"],
        gaps: ["System Design", "Redis depth"],
        timeline: [
            { date: "SEP 05", text: "Saved job", type: "auto" },
            { date: "SEP 06", text: "Analyzed", type: "auto" },
            { date: "SEP 07", text: "Resume customized", type: "manual" },
            { date: "SEP 08", text: "Applied", type: "manual" }
        ]
    },
    {
        id: "app-2",
        company: "Company B",
        role: "Backend Developer",
        location: "New York, NY",
        workMode: "Hybrid",
        stage: "Technical Interview",
        pipelineStage: "Interview",
        priority: "High",
        health: "Needs Attention",
        jobMatch: 87,
        readiness: 84,
        careerAlignment: 82,
        interviewReadiness: 75,
        appliedDate: "2023-08-25",
        savedDate: "2023-08-22",
        nextAction: "Practice system-design mock",
        nextActionWhy: "Interview scheduled in 36 hours + recent interview weakness detected in trade-offs.",
        resume: {
            id: "res-2",
            name: "Backend_v3",
            created: "Aug 20",
            optimizedFor: "Backend Developer",
            skillsEmphasized: ["JavaScript", "Express", "MongoDB"],
            projectsEmphasized: ["E-commerce API"],
            performance: "7 applications, 1 interview"
        },
        projectsShowcased: [
            { name: "E-commerce API", why: "Shows scalable architecture" }
        ],
        preparation: {
            readiness: 60,
            completed: ["Node.js event loop review"],
            inProgress: ["System Design trade-offs"],
            notStarted: ["Caching strategies"]
        },
        strengths: ["Node.js expertise", "API development"],
        gaps: ["Advanced System Design", "Message Queues"],
        interviews: [
            {
                round: "Recruiter Screen",
                date: "Sep 1",
                status: "Passed",
                feedback: "Good communication, aligns with salary expectations."
            },
            {
                round: "Technical Round 1",
                date: "Sep 10",
                status: "Passed",
                topics: ["Data structures", "Algorithms", "Basic API design"],
                weaknesses: ["Trade-offs in database selection"],
                notes: "Struggled slightly when asked to compare SQL vs NoSQL for specific high-read scenarios."
            }
        ],
        upcomingInterview: {
            round: "System Design",
            date: "Tomorrow — 4:00 PM",
            expectedAreas: ["Backend", "Databases", "System Design"],
            pastPractice: "2 mocks",
            weakestArea: "Trade-offs"
        },
        timeline: [
            { date: "AUG 22", text: "Saved job", type: "auto" },
            { date: "AUG 25", text: "Applied", type: "manual" },
            { date: "SEP 01", text: "Recruiter screen completed", type: "auto" },
            { date: "SEP 10", text: "Technical round 1 completed", type: "auto" },
            { date: "SEP 12", text: "System design interview scheduled", type: "manual" }
        ]
    },
    {
        id: "app-3",
        company: "Company C",
        role: "Software Engineer",
        location: "San Francisco, CA",
        workMode: "On-site",
        stage: "Preparing",
        pipelineStage: "Preparing",
        priority: "Medium",
        health: "On Track",
        jobMatch: 79,
        readiness: 66,
        careerAlignment: 90,
        interviewReadiness: 50,
        appliedDate: null,
        savedDate: "2023-09-12",
        nextAction: "Customize Resume",
        nextActionWhy: "Missing role-specific version.",
        resume: null,
        projectsShowcased: [],
        preparation: {
            readiness: 20,
            completed: [],
            inProgress: ["Job Analysis"],
            notStarted: ["Resume update", "Cover letter"]
        },
        strengths: ["General programming skills"],
        gaps: ["Specific tech stack mismatch (Python)"],
        timeline: [
            { date: "SEP 12", text: "Saved job", type: "auto" }
        ]
    },
    {
        id: "app-4",
        company: "Company D",
        role: "Backend Engineer",
        location: "Austin, TX",
        workMode: "Remote",
        stage: "Assessment",
        pipelineStage: "Assessment",
        priority: "High",
        health: "Deadline Soon",
        jobMatch: 95,
        readiness: 88,
        careerAlignment: 96,
        interviewReadiness: 80,
        appliedDate: "2023-09-01",
        savedDate: "2023-08-30",
        nextAction: "Complete Assessment",
        nextActionWhy: "Expires in 8 hours.",
        resume: {
            id: "res-1",
            name: "Backend_v4",
            created: "Sep 12",
            optimizedFor: "Backend Engineer",
            skillsEmphasized: ["Node.js", "PostgreSQL", "Docker"],
            projectsEmphasized: ["CodeSarthi Backend", "Developer Dashboard"],
            performance: "8 applications, 2 interviews"
        },
        projectsShowcased: [
            { name: "CodeSarthi", why: "Strong relevance to backend requirements" }
        ],
        preparation: {
            readiness: 90,
            completed: ["HackerRank practice", "Data structures review"],
            inProgress: [],
            notStarted: []
        },
        strengths: ["Algorithm skills", "Backend framework experience"],
        gaps: ["Cloud deployment specifics"],
        timeline: [
            { date: "AUG 30", text: "Saved job", type: "auto" },
            { date: "SEP 01", text: "Applied", type: "manual" },
            { date: "SEP 12", text: "Assessment received", type: "auto" }
        ]
    }
];

export const pipelineInsights = [
    {
        id: "pi-1",
        type: "warning",
        title: "You have 18 active applications, but 6 have no recorded next action.",
        actionText: "Fix"
    },
    {
        id: "pi-2",
        type: "danger",
        title: "3 interviews are scheduled, but two preparation plans are incomplete.",
        actionText: "Prepare"
    },
    {
        id: "pi-3",
        type: "info",
        title: "Several applications have been waiting for more than a week without a follow-up.",
        actionText: "Review"
    }
];
