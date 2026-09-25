export const labReadiness = {
    score: 72,
    metrics: [
        { label: "Technical", value: 78, status: "Strong" },
        { label: "Communication", value: 71, status: "Developing" },
        { label: "Project Defense", value: 82, status: "Strong" },
        { label: "System Design", value: 58, status: "Needs Work" },
        { label: "Behavioral", value: 74, status: "Developing" }
    ]
};

export const recentSimulations = [
    { id: "sim-1", title: "Backend Technical", score: 74, date: "Sep 15", mode: "Technical" },
    { id: "sim-2", title: "Project Interview", score: 81, date: "Sep 12", mode: "Project Defense" },
    { id: "sim-3", title: "Behavioral", score: 69, date: "Sep 10", mode: "Behavioral" }
];

export const simulationModes = [
    { id: "full", title: "Full Mock", desc: "30-45 mins. Intro, technical, project, and behavioral.", icon: "Target" },
    { id: "technical", title: "Technical Simulation", desc: "Focused technical round with depth escalation.", icon: "Code2" },
    { id: "system_design", title: "System Design", desc: "Architecture, trade-offs, scaling, and failure cases.", icon: "Server" },
    { id: "project", title: "Project Defense", desc: "Defend CodeSarthi architecture and your specific contributions.", icon: "Briefcase" },
    { id: "behavioral", title: "Behavioral", desc: "STAR-style questions focused on past experiences.", icon: "Users" },
    { id: "drill", title: "Weakness Drill", desc: "Targeted 10-minute session on your lowest performing skill.", icon: "Zap" }
];

// Mocking the live simulation conversation flow (Adaptive Follow-up)
export const mockSimulationFlow = {
    mode: "System Design",
    role: "Backend Engineer",
    blueprint: [
        { topic: "Introduction", duration: "5 min" },
        { topic: "Requirements & Assumptions", duration: "5 min" },
        { topic: "High-Level Architecture", duration: "10 min" },
        { topic: "Trade-offs & Bottlenecks", duration: "10 min", isFocus: true }
    ],
    script: [
        {
            id: "q1",
            speaker: "interviewer",
            text: "Hi! Let's dive right into system design. How would you design a scalable notification service that sends millions of emails and push notifications daily?",
            depth: "Concept",
            expectedSkills: ["System Design", "Requirement Clarification"]
        },
        {
            id: "a1",
            speaker: "candidate",
            text: "I would use a message broker like Kafka to queue the notification requests. Then, worker services would pull from the queue, determine the channel (email or push), and call the respective third-party APIs (like SendGrid or FCM).",
            evaluation: "Partial",
            insight: "Candidate jumped straight to architecture without clarifying requirements or constraints (latency, ordering, deduplication)."
        },
        {
            id: "q2",
            speaker: "interviewer",
            text: "Okay, using a message broker makes sense for decoupling. But before we get to the workers, what happens if a user accidentally triggers the same notification three times in one second? Do we send all three?",
            depth: "Edge Case",
            type: "Follow-up / Challenge"
        }
    ]
};
