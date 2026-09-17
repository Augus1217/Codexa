# Frontend routing

> Every route defined in [`App.jsx`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/App.jsx). The app uses React Router v7 with a single `<BrowserRouter>`. Protected routes are nested under the [`Body`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/Body.jsx) layout and guarded by [`ProtectedRoute`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/ProtectedRoute.jsx). This file does not cover individual component internals.

---

## Route hierarchy (Mermaid)

The following diagram groups routes by product section and shows nesting.

```mermaid
graph TD
    ROOT["/"]

    subgraph Public
        HERO["/ → Hero"]
        LOGIN["/login → Login"]
        SIGNUP["/signup → Signup"]
        COMPLETE["/complete-profile → CompleteProfile"]
        INVITE["/invite/:code → InvitePage"]
        SHARE["/shastra/share/:shareId → SharedConversation"]
        PUBPROJ["/p/:slug → PublicProjectPage"]
        PROFILE_OTHER["/:username → ProfileOther"]
    end

    subgraph "Public content pages"
        DEVS["/developers"]
        SAFETY["/safety"]
        BLOGS["/blogs"]
        SUPPORT["/support"]
        SESSION["/book-session"]
        CHAI["/fuel-my-next-commit"]
        FEEDBACK["/feedback"]
        SUBMIT["/submit-a-request"]
        REVIEW_PUB["/review"]
        TERMS["/terms-and-conditions"]
        PRIVACY["/privacy-&-policy-hub"]
        ENG["/engineering"]
        UPDATES["/new-updates"]
        UPDATE_DETAIL["/new-updates/:slug"]
        HOW_TO["/how-to-use"]
        MOCK_INT["/mock-interview"]
        RESUME_BUILD["/resume-builder"]
        SCHEDULER_BLOG["/smart-scheduler---lakshya"]
    end

    subgraph "Protected /app (Body layout)"
        DASH["dashboard → Dashboard"]
        DISC["discussions → Discussions"]
        MGMT["management → Collab"]
        MEET["meeting → Meeting"]
        EXPLORE["explore → Explore"]

        subgraph "TeamOS (project management)"
            TEAMS["teams → Teams"]
            PROJECTS["projects → Projects"]
        end

        subgraph "Interview arena / Shastra AI"
            SHASTRA["shastraAI → Shastra"]
            CAREER["career/* → InterviewArena"]
            RESUME["build-resume/* → Resume builder"]
        end

        subgraph "Dev diary"
            GOALS["goals → Goal"]
            SCHEDULER["scheduler → Scheduler"]
            NOTES["notes → Notes"]
            STUDY["study → Study"]
            ASSIGN["assignment → Assignment"]
        end

        subgraph Toolkit
            TK["toolkit → Home"]
            TK_DOCS["toolkit/docs/:techId → DocPage (lazy)"]
            TK_FLASH["toolkit/docs/:techId/flashcard → FlashcardsPage (lazy)"]
            TK_BLOGS["toolkit/blogs/* → Home"]
        end

        subgraph "Personal settings"
            EDIT["editProfile → EditProfile"]
            CONN["connections → Connections"]
            SETTINGS["settings → Settings"]
            REQ_USER["requestedUser → RequestedUser"]
            REQ_RECV["requestreceived → ReceivedRequests"]
        end
    end
```

---

## Full route table

### Public routes (no auth)

| Path | Component | Layout | Lazy | Auth |
|---|---|---|---|---|
| `/` | `Hero` | — | — | none |
| `/login` | `Login` | — | — | none |
| `/signup` | `Signup` | — | — | none |
| `/complete-profile` | `CompleteProfile` | — | — | none |
| `/invite/:code` | `InvitePage` | — | — | none |
| `/shastra/share/:shareId` | `SharedConversation` | — | — | none |
| `/p/:slug` | `PublicProjectPage` | — | — | none |
| `/:username` | `ProfileOther` | — | — | none |
| `/developers` | `Developers` | — | — | none |
| `/safety` | `Safety` | — | — | none |
| `/blogs` | `Blogs` | — | — | none |
| `/support` | `Support` | — | — | none |
| `/book-session` | `SessionHero` | — | — | none |
| `/fuel-my-next-commit` | `BuyMeChai` | — | — | none |
| `/feedback` | `Feedback` | — | — | none |
| `/submit-a-request` | `SubmitARequest` | — | — | none |
| `/review` | `Review` | — | — | none |
| `/terms-and-conditions` | `TermsAndConditions` | — | — | none |
| `/privacy-&-policy-hub` | `PrivacyPolicyHub` | — | — | none |
| `/engineering` | `Engineering` | — | — | none |
| `/new-updates` | `NewUpdates` | — | — | none |
| `/new-updates/:slug` | `UpdateDetail` | — | — | none |
| `/how-to-use` | `UseCodeSarthi` | — | — | none |
| `/mock-interview` | `MockInterview` | — | — | none |
| `/resume-builder` | `ResumeBuilder` | — | — | none |
| `/smart-scheduler---lakshya` | `SmartSchedulerLakshya` | — | — | none |
| `*` | `PageNotFound` | — | — | none |

### Protected routes (under `/app`, `Body` layout + `ProtectedRoute` guard)

All routes below are nested inside `<Body>` → `<ProtectedRoute>`. The `Body` component renders the [`NavBar`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/components/Navbar) shell and wraps children in a [`SocketProvider`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/socket/SocketProvider).

#### Core

| Path | Component | Section | Lazy | Notes |
|---|---|---|---|---|
| `/app` (index) | `Dashboard` | — | — | default landing |
| `/app/dashboard` | `Dashboard` | — | — | |
| `/app/discussions` | `Discussions` | Interaction | — | DevConnect chat |
| `/app/management` | `Collab` | Project mgmt | — | |
| `/app/meeting` | `Meeting` | Interaction | — | |
| `/app/explore` | `Explore` | Interaction | — | |

#### TeamOS (project management)

| Path | Component | Lazy | Notes |
|---|---|---|---|
| `/app/teams` | `Teams` | — | |
| `/app/teams/:teamName/:teamId` | `Teams` | — | vanity URL |
| `/app/teams/:teamId` | `Teams` | — | direct ID |
| `/app/projects` | `Projects` | — | |
| `/app/projects/:username/:projectId` | `Projects` | — | legacy fallback |
| `/app/projects/:teamName/:projectName/:projectId` | `Projects` | — | vanity URL |
| `/app/projects/:projectName/:projectId` | `Projects` | — | |
| `/app/projects/:teamName/:projectName/:projectId/issue/:issueName/:issueId` | `Projects` | — | vanity issue URL |
| `/app/projects/:projectName/:projectId/issue/:issueName/:issueId` | `Projects` | — | |

#### Shastra AI and interview arena

| Path | Component | Lazy | Notes |
|---|---|---|---|
| `/app/shastraAI` | `Shastra` | — | AI chat assistant |
| `/app/shastraAI/c/:conversationId` | `Shastra` | — | specific conversation |
| `/app/career/profile` | `CareerProfileca` (InterviewArena) | — | |
| `/app/career/progress-readiness` | `ProgressAndReadiness` | — | |
| `/app/career/project-intelligence` | `ProjectIntelligenceDashboard` | — | |
| `/app/career/project-intelligence/:projectId` | `ProjectIntelligenceDetail` | — | |
| `/app/career/roadmap` | `CareerRoadmap` | — | |
| `/app/career/application-command-center` | `AppCommandCenterDashboard` | — | |
| `/app/career/application-command-center/:appId` | `AppCommandCenterDetail` | — | |
| `/app/career/interview-brief` | `InterviewBriefDashboard` | — | |
| `/app/career/interview-brief/:appId` | `InterviewBriefDetail` | — | |
| `/app/career/interview-debrief` | `InterviewDebriefDashboard` | — | |
| `/app/career/interview-debrief/:id` | `InterviewDebriefDetail` | — | |
| `/app/career/interview-lab` | `InterviewLabDashboard` | — | |
| `/app/career/interview-lab/setup` | `InterviewLabSetup` | — | |
| `/app/career/interview-lab/live` | `InterviewLabLive` | — | |
| `/app/career/skill-arena` | `SkillArenaDashboard` | — | |
| `/app/career/skill-arena/:skillId` | `SkillArenaDetail` | — | |
| `/app/career/job-match` | `JobMatchDashboard` | — | |
| `/app/career/job-match/:jobId` | `JobMatchDetail` | — | |
| `/app/career/resume-studio` | `Templates` | — | |

#### Resume builder flow

| Path | Component | Lazy |
|---|---|---|
| `/app/build-resume` | `BuildResume` | — |
| `/app/build-resume/header-content` | `HeaderContent` | — |
| `/app/build-resume/intro-exp-page` | `IntroEXP` | — |
| `/app/build-resume/experience-content` | `Experience` | — |
| `/app/build-resume/intro-edu-page` | `IntroEdu` | — |
| `/app/build-resume/education-content` | `Education` | — |
| `/app/build-resume/intro-skill-page` | `IntroSkill` | — |
| `/app/build-resume/skill-content` | `Skills` | — |
| `/app/build-resume/intro-summary-page` | `IntroSummary` | — |
| `/app/build-resume/summary-content` | `Summary` | — |
| `/app/build-resume/intro-project-page` | `IntroProject` | — |
| `/app/build-resume/project-content` | `Project` | — |
| `/app/build-resume/intro-additionals-page` | `IntroAdditional` | — |
| `/app/build-resume/additional-details` | `FeildsAdditionals` | — |
| `/app/build-resume/intro-preview-page` | `IntroPreview` | — |
| `/app/build-resume/preview-content` | `Preview` | — |
| `/app/build-resume/intelligence` | `CareerIntelligenceDashboard` | — |
| `/app/final-resume` | `AfterTemplate` | — |

#### Dev diary

| Path | Component | Lazy |
|---|---|---|
| `/app/goals` | `Goal` | — |
| `/app/goals/:id` | `GoalDetail` | — |
| `/app/scheduler` | `Scheduler` | — |
| `/app/notes` | `Notes` | — |
| `/app/study` | `Study` | — |
| `/app/assignment` | `Assignment` | — |

#### Toolkit

| Path | Component | Lazy | Notes |
|---|---|---|---|
| `/app/toolkit` | `Home` | — | |
| `/app/toolkit/blogs` | `Home` | — | `initialTab="blogs"` |
| `/app/toolkit/blogs/:categoryId` | `Home` | — | `initialTab="blogs"` |
| `/app/toolkit/blogs/:categoryId/:postId` | `Home` | — | `initialTab="blogs"` |
| `/app/toolkit/docs/:techId` | `DocPage` | ✅ `React.lazy` | `Suspense` boundary with dark `div` fallback |
| `/app/toolkit/docs/:techId/flashcard` | `FlashcardsPage` | ✅ `React.lazy` | `Suspense` boundary with dark `div` fallback |

#### Personal settings

| Path | Component | Lazy |
|---|---|---|
| `/app/editProfile` | `EditProfile` | — |
| `/app/connections` | `Connections` | — |
| `/app/settings` | `Settings` | — |
| `/app/requestedUser` | `RequestedUser` | — |
| `/app/requestreceived` | `ReceivedRequests` | — |

---

## Code-splitting pattern

- **Lazy loading**: Only two routes use `React.lazy()` — `DocPage` and `FlashcardsPage` in the Toolkit section. Both are wrapped in a `<Suspense>` boundary with a minimal dark-background fallback (`<div className="min-h-screen bg-base-950" />`).
- All other components are eagerly imported at the top of `App.jsx`.

## Layout and shell

The [`Body`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/Body.jsx) component serves as the shared layout for all protected routes:

1. **On mount**: fetches user profile via `GET /profile/me`, dispatches to Redux store (`addUser`). Redirects to `/login` on 401.
2. **Renders**: `SocketProvider` → fixed-height `NavBar` (53px) → scrollable `<Outlet>` area.
3. **Passes context**: `{ selectedChatUser, setSelectedChatUser }` via React Router's outlet context to all child routes.

## Route guard

[`ProtectedRoute`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/ProtectedRoute.jsx) reads `user` and `loading` from the Redux `user` slice. If `user` is null and loading is complete, it redirects to `/login`. Otherwise renders `<Outlet>` passing through the Body's outlet context.

## Global overlays

Two global keyboard-triggered overlays are registered in `App.jsx`:

- **Search palette** (`⌘K`): [`SearchPalette`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/Pages/Toolkit/components/docs/SearchPalette) component.
- **Quick capture** (`⌘⇧K` or `⌘J`): [`QuickCaptureModal`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Frontend/src/components/QuickCaptureModal) component.
