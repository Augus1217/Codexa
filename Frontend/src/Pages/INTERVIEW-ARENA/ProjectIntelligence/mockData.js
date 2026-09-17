export const portfolioMetrics = {
    overallScore: 76,
    dimensions: {
        engineeringEvidence: 82,
        technicalDepth: 74,
        documentation: 68,
        architecture: 79,
        careerRelevance: 84,
        interviewReadiness: 61
    }
};

export const mockProjects = [
    {
        id: "proj_1",
        name: "CodeSarthi",
        description: "Developer Career Platform with AI-powered resume and interview intelligence.",
        repositoryUrl: "https://github.com/vineetchandel/CodeSarthi",
        liveUrl: "https://codesarthi.com",
        technologies: ["Node.js", "React", "MongoDB", "AWS", "Express"],
        category: "Full Stack Web Application",
        status: "Analyzed", // Needs Analysis, Analyzed, Needs Improvement, Interview Ready, Strong Evidence
        lastAnalyzed: "2026-09-12T10:00:00Z",
        analysis: {
            overallScore: 84,
            engineeringEvidence: 86,
            technicalDepth: 82,
            architecture: 79,
            documentation: 68,
            careerRelevance: 91,
            interviewReadiness: 73,
            maintainabilitySignals: 75,
            showcaseStrength: 80
        },
        engineeringEvidenceDetails: [
            {
                dimension: "Database Design",
                status: "Strong evidence",
                why: ["MongoDB schemas defined with Mongoose", "Indexes present on query fields", "Relational refs used properly"],
                improvement: "Document specific indexing strategies for high-traffic collections."
            },
            {
                dimension: "API Design",
                status: "Strong evidence",
                why: ["RESTful routing structure observed", "Express middleware used for auth", "Consistent JSON response shape"],
                improvement: null
            },
            {
                dimension: "Testing",
                status: "Limited evidence",
                why: ["Some unit tests detected", "No integration tests observed for core flows"],
                improvement: "Add meaningful integration tests around the AI pipeline endpoints."
            },
            {
                dimension: "Observability",
                status: "Not enough information",
                why: ["No logging framework or APM configuration detected in codebase"],
                improvement: "Consider adding centralized logging (e.g., Winston) to improve production readiness."
            }
        ],
        skillEvidence: [
            { skill: "React", confidence: "Strong evidence", evidence: ["Used extensively for UI", "Complex state management observed", "Custom hooks detected"], limitations: [] },
            { skill: "Node.js", confidence: "Strong evidence", evidence: ["Backend API foundation", "Async/await patterns used effectively"], limitations: [] },
            { skill: "MongoDB", confidence: "Moderate evidence", evidence: ["Mongoose models detected", "Basic CRUD operations"], limitations: ["Advanced aggregation pipelines not observed"] },
            { skill: "AWS", confidence: "Moderate evidence", evidence: ["S3 SDK usage detected", "Environment variables suggest EC2 deployment"], limitations: ["IaC (Terraform/CDK) not present"] }
        ],
        architectureIntelligence: {
            score: 79,
            visualFlow: [
                "Client (React)",
                "API Layer (Express)",
                "Service Layer (AI Pipeline, Auth)",
                "Database (MongoDB)"
            ],
            observations: [
                "Separation of concerns appears present across routes and services",
                "Authentication logic is centralized via middleware",
                "AI generation logic is decoupled from direct route handling"
            ],
            risks: [
                "Business logic appears partially concentrated in route handlers",
                "Test boundaries are unclear without a dedicated testing suite"
            ]
        },
        repositorySignals: {
            documentation: "Moderate",
            testing: "Limited evidence",
            ciCd: "Detected",
            deployment: "Detected",
            codeOrganization: "Strong indicators"
        },
        documentationIntelligence: {
            score: 68,
            strong: [
                "Project purpose is clear in README",
                "Technology stack is listed prominently"
            ],
            needsImprovement: [
                "Local setup instructions are missing ENV variable requirements",
                "Architecture explanation is absent",
                "Deployment instructions not documented"
            ]
        },
        careerValue: {
            strongEvidenceOf: [
                "full-stack development",
                "API development",
                "database integration",
                "third-party AI API integration"
            ],
            underrepresented: [
                "automated testing",
                "system design at scale",
                "production observability"
            ],
            roleAlignment: {
                "Backend Engineer": "Strong",
                "Full Stack Engineer": "Strong",
                "Frontend Engineer": "Moderate",
                "DevOps Engineer": "Developing"
            }
        },
        resumeIntelligence: {
            currentText: "Built a web application using React, Node.js and MongoDB.",
            recommendedText: "Built a full-stack developer platform with React and Node.js, implementing REST APIs, AI integrations, and database-backed workflows.",
            note: "Consider adding measured performance improvements or user adoption metrics if you have verified data."
        },
        interviewIntelligence: {
            readinessScore: 73,
            categories: {
                "Project Introduction": 82,
                "Technical Depth": 71,
                "Architecture Explanation": 66,
                "Trade-off Discussion": 58,
                "Problem Solving": 78,
                "Communication": 74
            },
            likelyTopics: [
                "Architecture",
                "API design",
                "Database choices",
                "Scalability",
                "AI integration trade-offs",
                "Error handling"
            ],
            potentialQuestions: [
                { category: "Database", question: "Why did you choose MongoDB for this project over PostgreSQL?" },
                { category: "Architecture", question: "How does the authentication flow work between the React client and Express backend?" },
                { category: "Scalability", question: "What happens to the AI pipeline if traffic increases 10x?" },
                { category: "Technical", question: "What would you change about the API routing if you rebuilt this today?" }
            ]
        },
        projectGaps: [
            {
                title: "Testing",
                why: "Testing provides evidence of reliability engineering practices.",
                evidence: "Only limited test files were detected.",
                action: "Add meaningful unit/integration tests around core workflows.",
                impact: "High",
                effort: "Medium"
            },
            {
                title: "Architecture Documentation",
                why: "Helps senior engineers understand your system design thinking.",
                evidence: "README lacks architecture explanation.",
                action: "Document the data flow between React, Express, and MongoDB.",
                impact: "High",
                effort: "Low"
            },
            {
                title: "Deployment Visibility",
                why: "Demonstrates operational maturity.",
                evidence: "Deployment process is unclear in the repository.",
                action: "Document the scaling and deployment strategy used for AWS.",
                impact: "Medium",
                effort: "Low"
            }
        ],
        maturityStage: {
            stage: 4,
            label: "Career-ready Project",
            description: "Shows clear evidence of functional architecture, database usage, and API design, suitable for professional discussion."
        }
    },
    {
        id: "proj_2",
        name: "Weather CLI",
        description: "A fast command-line tool to check weather forecasts.",
        repositoryUrl: "https://github.com/vineetchandel/weather-cli",
        liveUrl: null,
        technologies: ["Go", "Cobra", "REST API"],
        category: "CLI Tool",
        status: "Needs Improvement",
        lastAnalyzed: "2026-09-10T14:30:00Z",
        analysis: {
            overallScore: 62,
            engineeringEvidence: 58,
            technicalDepth: 55,
            architecture: 50,
            documentation: 85,
            careerRelevance: 65,
            interviewReadiness: 50,
            maintainabilitySignals: 60,
            showcaseStrength: 68
        },
        engineeringEvidenceDetails: [],
        skillEvidence: [
            { skill: "Go", confidence: "Moderate evidence", evidence: ["CLI built in Go"], limitations: ["Limited scope"] }
        ],
        architectureIntelligence: { score: 50, visualFlow: [], observations: [], risks: [] },
        repositorySignals: {
            documentation: "Strong",
            testing: "Not enough information",
            ciCd: "Not enough information",
            deployment: "N/A",
            codeOrganization: "Moderate"
        },
        documentationIntelligence: { score: 85, strong: ["Great README"], needsImprovement: [] },
        careerValue: {
            strongEvidenceOf: ["CLI development"],
            underrepresented: ["system design", "database integration"],
            roleAlignment: { "Backend Engineer": "Developing", "Full Stack Engineer": "Developing" }
        },
        resumeIntelligence: { currentText: "Built a Go CLI to fetch weather.", recommendedText: "Developed a command-line interface in Go utilizing the Cobra framework to interact with RESTful weather APIs.", note: "Add user adoption metrics if available." },
        interviewIntelligence: {
            readinessScore: 50,
            categories: {
                "Project Introduction": 60,
                "Technical Depth": 45,
                "Architecture Explanation": 40,
                "Trade-off Discussion": 45,
                "Problem Solving": 55,
                "Communication": 60
            },
            likelyTopics: ["Go routines", "API Consumption", "CLI Design"],
            potentialQuestions: [
                { category: "Technical", question: "Why Go for a CLI over Python or Node.js?" }
            ]
        },
        projectGaps: [
            {
                title: "Testing",
                why: "Testing provides evidence of reliability engineering practices.",
                evidence: "No test files were detected.",
                action: "Add unit tests for API parsing logic.",
                impact: "Medium",
                effort: "Low"
            }
        ],
        maturityStage: { stage: 2, label: "Functional Project", description: "A working prototype demonstrating basic API consumption." }
    }
];
