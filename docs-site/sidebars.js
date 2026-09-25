/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docsSidebar: [
    "intro",
    {
      type: "category",
      label: "Getting Started",
      collapsed: false,
      items: [
        "getting-started/quickstart",
        "getting-started/environment-variables",
        "getting-started/docker-deploy",
      ],
    },
    {
      type: "category",
      label: "Architecture",
      items: [
        "architecture/system-overview",
        "architecture/verification-pipeline",
        "architecture/background-jobs",
        "architecture/real-time",
        "architecture/auth-and-rbac",
      ],
    },
    {
      type: "category",
      label: "TeamOS — Project Management",
      items: [
        "team-os/create-team-and-project",
        "team-os/manage-team-members",
        "team-os/issue-lifecycle",
        "team-os/verification-contracts",
        "team-os/submit-evidence",
        "team-os/github-integration",
        "team-os/analytics-and-insights",
        "team-os/announcements",
        "team-os/personal-projects",
        "team-os/public-project-pages",
      ],
    },
    {
      type: "category",
      label: "DevConnect — Social & Chat",
      items: [
        "devconnect/connections-and-feed",
        "devconnect/real-time-chat",
        "devconnect/saved-messages",
      ],
    },
    {
      type: "category",
      label: "Interview Arena — AI Career Tools",
      items: [
        "interview-arena/build-resume",
        "interview-arena/ai-resume-pipeline",
        "interview-arena/career-intelligence",
        "interview-arena/shastra-ai-bot",
        "interview-arena/text-to-speech",
      ],
    },
    {
      type: "category",
      label: "Dev Diary — Notes & Goals",
      items: [
        "dev-diary/goals",
        "dev-diary/notes-and-folders",
        "dev-diary/convert-note-to-issue",
        "dev-diary/schedules",
      ],
    },
    {
      type: "category",
      label: "API Reference",
      items: [
        "api-reference/overview",
        "api-reference/authentication",
        "api-reference/profile",
        "api-reference/connections",
        "api-reference/chat",
        "api-reference/teams",
        "api-reference/projects",
        "api-reference/issues",
        "api-reference/verification",
        "api-reference/github",
        "api-reference/resume",
        "api-reference/shastra-bot",
        "api-reference/goals-notes-schedules",
        "api-reference/explore",
        "api-reference/platform",
        "api-reference/websocket",
      ],
    },
    {
      type: "category",
      label: "Data Models",
      items: ["data-models/models"],
    },
    {
      type: "category",
      label: "Contributing",
      items: [
        "contributing/development-setup",
        "contributing/code-style",
      ],
    },
  ],
};

export default sidebars;
