# Backend models

> Covers every Mongoose model in `Backend/src/models/`. For each: field table, relationships, indexes, and a cross-reference of every file that reads or writes it. Schema definitions here are the single source of truth — the [API doc](./API.md) links back rather than re-describing fields.

---

## Entity-relationship overview

The following diagram shows `ref` relationships between models. Read arrows as "references".

```mermaid
erDiagram
    Users ||--o{ Team : "owns (ownerId)"
    Users ||--o{ TeamMember : "userId"
    Team ||--o{ TeamMember : "teamId"
    Team ||--o{ Project : "teamId"
    Project ||--o{ Issue : "projectId"
    Team ||--o{ Issue : "teamId"
    Users ||--o{ Issue : "createdBy / assignedTo"
    Issue ||--o{ VerificationContract : "issueId"
    Issue ||--o{ EvidenceSubmission : "issueId"
    Issue ||--o{ VerificationResult : "issueId"
    EvidenceSubmission ||--|| VerificationResult : "submissionId"
    VerificationContract ||--o{ EvidenceSubmission : "contractId"
    VerificationContract ||--o{ VerificationResult : "contractId"
    Repository ||--o{ Commit : "repositoryId"
    Repository ||--o{ Branch : "repositoryId"
    Repository ||--o{ PullRequest : "repositoryId"
    Repository ||--o{ CIExecution : "repositoryId"
    PullRequest ||--o{ Conflict : "pullRequestId"
    Issue ||--o{ IssueLink : "issueId"
    Issue ||--o{ IssueActivity : "issueId"
    Issue ||--o{ Comment : "issueId"
    Users ||--o{ Note : "owner"
    Users ||--o{ Goals : "owner"
    Goals ||--o{ Schedules : "goal"
    Users ||--o{ Folder : "owner"
    Users ||--o{ ConnectionRequest : "requesterId / receiverId"
    Users ||--o{ Connection : "requesterId / receiverId"
    Users ||--o{ BotConversation : "userId"
    BotConversation ||--o{ BotMessage : "conversationId"
    Users ||--o{ Conversation : "createdBy / members"
    Conversation ||--o{ Message : "conversation_id"
    Users ||--o{ ResumeProfile : "userId"
    Team ||--o{ Announcement : "teamId"
    Announcement ||--o{ PollResponse : "announcementId"
    Project ||--o{ ProjectNotification : "projectId"
    Team ||--o{ TeamAuditLog : "teamId"
    Team ||--o{ AssignmentEvent : "teamId"
    Users ||--o{ Feedback : "submitted by"
    Users ||--o{ Attachment : "uploaderId"
```

---

## Users

**Collection**: `Users` · **File**: [`user.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/user.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| gmail | String | ✅ | — | unique, lowercase, max 254 |
| password | String | ✅ | — | `select: false` (excluded from queries by default) |
| termsAccepted | Boolean | ✅ | `false` | |
| isVerified | Boolean | — | `false` | Email verification flag |
| firstName | String | ✅ | — | 4–50 chars |
| middleName | String | — | — | |
| lastName | String | ✅ | — | 4–50 chars |
| username | String | ✅ | — | unique, lowercase |
| age | Number | — | — | min 10 |
| gender | String | — | — | validate: `male`, `female`, `other` |
| photoUrl | `{ url: String, id: String }` | — | default avatar URL | |
| about | String | — | default placeholder | |
| college | String | — | — | |
| skills | [Mixed] | — | `[]` | getter normalizes to `[{ name, category }]` |
| profession | String | — | — | |
| dateOfPasswordChange | Date | — | `null` | |
| isAdmin | Boolean | — | `false` | |
| tier | String | — | `"Saarthi Free"` | enum: `Saarthi Free`, `Saarthi Pro`, `Saarthi Team` |

**Instance methods**: `getJWT()`, `validatePassword(input)`

**Indexes**: unique on `gmail`, unique on `username` (schema-level).

**Used in**:

| File | Access |
|---|---|
| [`middlewares/userAuth.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/middlewares/userAuth.js) | read (findById) |
| [`routes/authentication.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/authentication.js) | read/write (signup, signin, verify email) |
| [`routes/profRouter.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/profRouter.js) | read/write (profile CRUD, delete account) |
| [`routes/passwordManagment.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/passwordManagment.js) | read/write (reset / forgot password) |
| [`routes/userPreferennce.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/userPreferennce.js) | read (feed, connections lists) |
| [`routes/request.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/request.js) | read (lookup by username) |
| [`routes/profilePic.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/profilePic.js) | write (photo upload) |
| [`workers/outboxProcessor.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/outboxProcessor.js) | read (lookup for email) |
| [`Socket/Auth/authenticateSocket.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/Socket/Auth/authenticateSocket.js) | read (WebSocket auth) |
| [`controllers/exploreController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/exploreController.js) | read (developer search/feed) |

---

## Team

**Collection**: `Team` · **File**: [`team.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/team.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| name | String | ✅ | — | max 80 |
| description | String | — | — | max 500 |
| ownerId | ObjectId → Users | ✅ | — | mutable (ownership transfer) |
| createdBy | ObjectId → Users | ✅ | — | immutable |
| memberCount | Number | — | `1` | denormalized, updated transactionally |
| inviteCode | String | — | — | unique, sparse |
| inviteCodeExpiresAt | Date | — | `null` | |
| status | String | — | `"active"` | enum: `active`, `archived` |
| generalConversationId | ObjectId → conversation | — | `null` | |
| logo | String | — | `""` | |

**Indexes**: `{ ownerId: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/teamRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/teamRoutes.js) | CRUD, invite, archive, logo upload |
| [`controllers/teamController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/teamController.js) | read/write |
| [`middleware/team.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/middleware/team.js) | read (membership check) |
| [`services/teamSuccession.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/teamSuccession.js) | write (ownership succession) |

---

## TeamMember

**Collection**: `TeamMember` · **File**: [`teamMember.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/teamMember.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| teamId | ObjectId → Team | ✅ | — | |
| userId | ObjectId → Users | ✅ | — | |
| role | String | — | `"member"` | enum: `leader`, `admin`, `member` |
| status | String | — | `"active"` | enum: `active`, `removed`, `left` |
| joinedAt | Date | — | `Date.now` | |
| invitedBy | ObjectId → Users | — | `null` | |

**Indexes**: `{ teamId: 1, userId: 1 }` (unique), `{ userId: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`middleware/team.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/middleware/team.js) | read (requireTeamMembership) |
| [`controllers/teamController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/teamController.js) | read/write (join, leave, remove, role change) |
| [`services/teamSuccession.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/teamSuccession.js) | read/write (find successor) |
| [`controllers/analyticsController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/analyticsController.js) | read |

---

## Project

**Collection**: `Project` · **File**: [`project.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/project.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| teamId | ObjectId → Team | — | `null` | null for personal projects |
| title | String | ✅ | — | max 100 |
| description | String | — | `""` | max 1000 |
| status | String | — | `"planning"` | enum: `planning`, `active`, `on_hold`, `completed` |
| priority | String | — | `"medium"` | enum: `low`, `medium`, `high`, `urgent` |
| visibility | String | — | `"private"` | enum: `public`, `private` |
| banner | `{ url, source, public_id }` | — | nulls | source enum: `cloudinary`, `github`, `null` |
| createdBy | ObjectId → Users | ✅ | — | |
| githubRepo | String | — | `null` | |
| githubInstallationId | Number | — | `null` | |
| links | `[{ title, url, category }]` | — | — | category enum: `vcs`, `website`, `social`, `other` |
| archivedAt | Date | — | `null` | soft delete |
| publicSlug | String | — | `null` | unique, sparse |

**Indexes**: `{ teamId: 1, status: 1 }`, `{ teamId: 1, createdAt: -1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/projectRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/projectRoutes.js) | CRUD, banner, slug |
| [`controllers/projectController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/projectController.js) | read/write |
| [`routes/personalProjectRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/personalProjectRoutes.js) | CRUD for teamId=null projects |
| [`controllers/personalProjectController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/personalProjectController.js) | read/write |
| [`routes/publicRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/publicRoutes.js) | read (by publicSlug) |
| [`routes/githubRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/githubRoutes.js) | read/write (connect repo) |
| [`workers/githubSyncWorker.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/githubSyncWorker.js) | read |
| [`controllers/exploreController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/exploreController.js) | read (public projects) |

---

## Issue

**Collection**: `Issue` · **File**: [`issue.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/issue.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| teamId | ObjectId → Team | ✅ | — | denormalized for index use |
| projectId | ObjectId → Project | ✅ | — | |
| type | String | ✅ | — | enum: `feature`, `problem`, `issue` |
| title | String | ✅ | — | max 150 |
| description | String | — | `""` | max 10000 |
| status | String | — | `"open"` | enum: `open`, `in_progress`, `done`, `needs_review`, `changes_requested` |
| verificationStatus | String | — | `"UNVERIFIED"` | enum: `UNVERIFIED`, `VERIFIED`, `PARTIALLY_VERIFIED`, `NOT_VERIFIED`, `NOT_ADDRESSED`, `NEEDS_HUMAN_REVIEW`, `HUMAN_APPROVED`, `HUMAN_REJECTED` |
| lastVerifiedAt | Date | — | `null` | |
| priority | String | — | `"medium"` | enum: `low`, `medium`, `high`, `urgent` |
| createdBy | ObjectId → Users | ✅ | — | |
| assignedTo | ObjectId → Users | — | `null` | |
| linkedGoalId | ObjectId → Goals | — | `null` | |
| links | `[{ title, url, category }]` | — | — | |
| assignmentSource | String | — | `"unassigned"` | enum: `unassigned`, `self_claimed`, `leader_assigned` |
| assignedAt | Date | — | `null` | |
| archivedAt | Date | — | `null` | |
| conversationId | ObjectId → conversation | — | `null` | |
| deadline | Date | — | `null` | |

**Indexes**: `{ projectId: 1, status: 1 }`, `{ teamId: 1, assignedTo: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/issueRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/issueRoutes.js) | CRUD, claim/assign/unclaim |
| [`controllers/issueController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/issueController.js) | read/write |
| [`routes/projectRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/projectRoutes.js) | create/list under project |
| [`middleware/issue.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/middleware/issue.js) | read (ownership check) |
| [`services/contractGenerationService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/contractGenerationService.js) | read |
| [`services/verificationLifecycleService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/verificationLifecycleService.js) | write (update verification status) |
| [`controllers/noteController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/noteController.js) | write (note-to-issue conversion) |

---

## VerificationContract

**Collection**: `VerificationContract` · **File**: [`verificationContract.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/verificationContract.js)

Contains sub-schemas: Requirement, Checkpoint, EdgeCase, ExpectedBehavior, TestExpectation, EvidenceRequirement, VerificationRule, StrategicDirective.

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| issueId | ObjectId → Issue | ✅ | — | |
| version | Number | ✅ | `1` | |
| status | String | — | `"DRAFT"` | enum: `DRAFT`, `REVIEW_REQUIRED`, `APPROVED`, `ACTIVE`, `SUPERSEDED`, `ARCHIVED` |
| source | String | ✅ | `"ai"` | enum: `ai`, `human`, `hybrid` |
| summary | String | — | — | |
| preconditions | [String] | — | — | |
| requirements | [RequirementSchema] | — | — | |
| checkpoints | [CheckpointSchema] | — | — | |
| edgeCases | [EdgeCaseSchema] | — | — | |
| expectedBehaviors | [ExpectedBehaviorSchema] | — | — | |
| testExpectations | [TestExpectationSchema] | — | — | |
| evidenceRequirements | [EvidenceRequirementSchema] | — | — | |
| verificationRules | [VerificationRuleSchema] | — | — | |
| ambiguities | [String] | — | — | |
| strategicDirectives | [StrategicDirectiveSchema] | — | — | |
| customFields | `[{ key, value }]` | — | — | |
| confidence | Number | — | — | |
| approvedBy | ObjectId → Users | — | — | |
| approvedAt | Date | — | — | |
| supersededBy | ObjectId → VerificationContract | — | — | |
| createdBy | ObjectId → Users | — | — | |
| generationAttemptId | String | — | — | idempotency key |
| readinessScore | Number | — | `0` | |

**Indexes**: `{ issueId: 1, version: 1 }` (unique)

**Used in**:

| File | Access |
|---|---|
| [`routes/verificationContractRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/verificationContractRoutes.js) | CRUD, approve, regenerate |
| [`controllers/verificationContractController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/verificationContractController.js) | read/write |
| [`services/contractGenerationService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/contractGenerationService.js) | write (AI generation) |
| [`workers/outboxProcessor.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/outboxProcessor.js) | triggers generation via outbox |

---

## EvidenceSubmission

**Collection**: `EvidenceSubmission` · **File**: [`evidenceSubmission.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/evidenceSubmission.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| issueId | ObjectId → Issue | ✅ | — | |
| contractId | ObjectId → VerificationContract | ✅ | — | |
| contractVersion | Number | ✅ | — | |
| submittedBy | ObjectId → Users | ✅ | — | |
| repositoryId | ObjectId → Repository | ✅ | — | |
| artifacts | `[{ type, sha, repositoryId, parentSha }]` | — | — | type enum: `commit` |
| status | String | — | `"SUBMITTED"` | enum: `DRAFT` → `SUBMITTED` → `QUEUED` → `COLLECTING_EVIDENCE` → `ANALYZING` → final verdict |
| evidencePackage | Mixed | — | `null` | |
| verificationResultId | ObjectId → VerificationResult | — | `null` | |
| verificationRunId | String | — | `null` | |
| inputHash | String | — | `null` | |
| snapshot | Mixed | — | `null` | immutable snapshot of evidence |
| notes | String | — | `""` | max 2000 |
| verdictSummary | `{ overallStatus, confidence, totalCheckpoints, verifiedCount, summary }` | — | — | denormalized verdict |

**Indexes**: `{ issueId: 1, createdAt: -1 }`, `{ contractId: 1, contractVersion: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/evidenceSubmissionRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/evidenceSubmissionRoutes.js) | submit, list, details |
| [`controllers/evidenceSubmissionController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/evidenceSubmissionController.js) | read/write |
| [`workers/evidenceCollectorWorker.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/evidenceCollectorWorker.js) | read/write (main processing) |

---

## VerificationResult

**Collection**: `VerificationResult` · **File**: [`verificationResult.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/verificationResult.js)

This is the largest model in the system. It stores the immutable audit trail of the 3-agent verification pipeline (Claimant / Skeptic / Judge).

Key fields (abbreviated — see source for full 200-line schema):

| Field | Type | Notes |
|---|---|---|
| issueId | ObjectId → Issue | |
| submissionId | ObjectId → EvidenceSubmission | unique index |
| contractId | ObjectId → VerificationContract | |
| repositoryId | ObjectId → Repository | |
| status | String | enum: `VERIFIED`, `PARTIALLY_VERIFIED`, `NOT_VERIFIED`, `NEEDS_HUMAN_REVIEW`, `UNVERIFIABLE`, `FAILED` |
| verdict | String | enum: `Verified`, `Rejected`, `Needs Human Review` |
| confidence | Number | 0–1 |
| claimantAnalysis | Mixed | full Claimant agent output |
| skepticAnalysis | Mixed | full Skeptic agent output |
| judgeVerdict | Mixed | full Judge agent output |
| checkpointVerdicts | [CheckpointVerdictSchema] | per-checkpoint result with 3-agent fields |
| stats | `{ totalCheckpoints, verifiedCount, ... }` | |
| qualityMetrics | QualityMetricsSchema | agreement rate, blocking issues |
| agentObservability | [AgentObservabilitySchema] | model, duration, retries per agent |
| diffHandling | DiffHandlingSchema | large-diff chunking info |
| humanReviewDecision | HumanReviewDecisionSchema | human override (approve/reject) |
| finalStatus | String | post-human-review status |
| pass1_intent through pass6_scopeAndRegression | Various | backward-compatible multi-pass audit |

**Indexes**: `{ issueId: 1, createdAt: -1 }`, `{ submissionId: 1 }` (unique), `{ verificationRunId: 1 }`, `{ humanReviewRequired: 1, humanReviewDecision: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`workers/evidenceCollectorWorker.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/evidenceCollectorWorker.js) | write (save result) |
| [`controllers/evidenceSubmissionController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/evidenceSubmissionController.js) | read (latest verification, resolve) |
| [`services/verificationLifecycleService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/verificationLifecycleService.js) | read (update issue status from verdict) |

---

## Conversation

**Collection**: `conversation` · **File**: [`conversation.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/conversation.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| name | String | — | — | group name |
| createdBy | ObjectId → Users | ✅ | — | |
| groupImage | String | — | — | |
| type | String | — | `"private"` | enum: `private`, `group`, `team_general`, `team_issue`, `saved_messages` |
| teamId | ObjectId → Team | — | `null` | |
| projectId | ObjectId → Project | — | `null` | |
| issueId | ObjectId → Issue | — | `null` | |
| members | [ObjectId → Users] | ✅ | — | |
| admins | [ObjectId → Users] | ✅ | — | |
| lastMessage | ObjectId → message | — | — | |
| lastActivity | String | — | — | enum: `call`, `videoCall` |
| unreadCounts | `[{ user, count }]` | — | — | |

**Indexes**: `{ teamId: 1, type: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/chatController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/chatController.js) | read/write (list chats, send message, saved messages) |
| [`Socket/Handlers/messageHandler.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/Socket/Handlers/messageHandler.js) | read (member lookup for broadcast) |
| [`Socket/Services/MessageService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/Socket/Services/MessageService.js) | read/write |
| [`controllers/teamController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/teamController.js) | write (create generalConversation on team create) |

---

## Message

**Collection**: `message` · **File**: [`message.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/message.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| conversation_id | ObjectId → Convo | ✅ | — | |
| sender_id | ObjectId → Users | ✅ | — | |
| content | String | — | — | |
| attachments | [ObjectId → Attachment] | — | — | |
| reactions | `[{ user_id, emoji }]` | — | — | |
| deletedFor | [ObjectId → Users] | — | — | |
| replyTo | `{ userId, content, media }` | — | — | |
| forwarded | Boolean | — | `false` | |
| edited | Boolean | — | `false` | |
| editedAt | Date | — | — | |
| messageType | String | — | `"text"` | enum: `text`, `image`, `video`, `audio`, `file`, `code`, `system` |
| status | String | — | `"sending"` | enum: `sending`, `sent` |
| seenBy | `[{ user, seenAt }]` | — | — | |

**Indexes**: `{ conversation_id: 1, createdAt: -1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/chatController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/chatController.js) | read/write |
| [`Socket/Services/MessageService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/Socket/Services/MessageService.js) | write (WebSocket messages) |

---

## Note

**Collection**: `Notes` · **File**: [`note.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/note.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| owner | ObjectId → Users | ✅ | — | |
| title | String | — | `""` | |
| content | String | — | `""` | |
| blocks | [blockSchema] | — | — | block types: `paragraph`, `heading-1` through `heading-3`, `code`, `checklist`, `bullet-list`, `numbered-list`, `quote`, `callout`, `divider`, `table`, `image`, `bug-fix`, `learning`, `decision`, `command`, `api-reference`, `architecture-decision`, `dsa`, `interview` |
| tags | [String] | — | — | |
| pinned | Boolean | — | `false` | |
| favorite | Boolean | — | `false` | |
| isDeleted | Boolean | — | `false` | soft delete |
| deletedAt | Date | — | `null` | |
| projectId | ObjectId → Project | — | `null` | |
| goalId | ObjectId → Goals | — | `null` | |
| folderId | ObjectId → Folder | — | `null` | |
| linkedIssueId | ObjectId → Issue | — | `null` | |
| noteType | String | — | `"note"` | enum: `note`, `diary`, `bug-fix`, `learning`, `decision`, `command`, `api-reference`, `architecture-decision`, `dsa`, `interview` |
| wordCount | Number | — | `0` | |

**Indexes**: `{ owner: 1, isDeleted: 1, updatedAt: -1 }`, `{ tags: 1 }`, `{ projectId: 1 }`, `{ goalId: 1 }`, `{ folderId: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/noteRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/noteRoutes.js) | CRUD, restore, convert-to-issue, Shastra AI action |
| [`controllers/noteController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/noteController.js) | read/write |

---

## Goals

**Collection**: `Goals` · **File**: [`goals.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/goals.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| name | String | ✅ | — | 3–500 chars |
| status | String | ✅ | — | enum: `Completed`, `In Progress`, `On Track`, `At Risk`, `Not Started`, `On Hold`, `Removed`, `Reassigned`, `not_started`, `in_progress`, `on_hold`, `completed`, `abandoned`, `Abandoned` |
| progress | Number | — | `0` | 0–100 |
| targetDate | Date | — | — | |
| owner | ObjectId → Users | ✅ | — | |
| following | Boolean | — | `false` | |
| priority | String | ✅ | — | enum: `Critical`, `High`, `Medium`, `Low` |
| category | String | ✅ | — | |
| description | String | ✅ | — | |
| tags | [String] | — | — | |
| photos | `[{ url, id }]` | — | — | |
| isArchived | Boolean | — | `false` | |
| comments | `[{ byUser, text, timestamp, reactions }]` | — | — | embedded subdocuments |
| startedAt / pausedAt / completedAt / abandonedAt | Date | — | `null` | lifecycle timestamps |
| sourceIssueId | ObjectId → Issue | — | `null` | |
| sourceTeamId | ObjectId → Team | — | `null` | |

**Indexes**: `{ sourceIssueId: 1 }`

**Used in**:

| File | Access |
|---|---|
| [`routes/goalsRoute.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/goalsRoute.js) | CRUD, comments, reactions, photos |
| [`controllers/goalsController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/goalsController.js) | read/write |

---

## Schedules

**Collection**: `Schedules` · **File**: [`schedules.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/schedules.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| owner | ObjectId → Users | ✅ | — | |
| goal | ObjectId → Goals | ✅ | — | |
| title | String | ✅ | — | 3–100 chars |
| startTime | Date | ✅ | — | |
| endTime | Date | ✅ | — | |
| status | String | — | `"Scheduled"` | enum: `Scheduled`, `Completed`, `Missed` |
| notes | String | — | `""` | max 1000 |

**Used in**:

| File | Access |
|---|---|
| [`routes/schedulesRoute.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/schedulesRoute.js) | CRUD, analytics |
| [`controllers/schedulesController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/schedulesController.js) | read/write |

---

## Folder

**Collection**: `Folders` · **File**: [`folder.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/folder.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| name | String | ✅ | — | |
| owner | ObjectId → Users | ✅ | — | |

**Indexes**: `{ owner: 1, name: 1 }`

**Used in**: [`routes/folderRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/folderRoutes.js), [`controllers/folderController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/folderController.js)

---

## ResumeProfile (Shastra AI resume engine)

**Collection**: `resumeprofiles` · **File**: [`ResumeProfileSchema.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/ResumeProfileSchema.js)

Contains sub-schemas: Header, Project, Experience, Education, Skill, Certification, Language, CareerIntelligence (with IntelligenceDimension sub-schema).

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| userId | ObjectId → Users | ✅ | — | indexed |
| header | HeaderSchema | — | — | name, email, phone, links, location |
| skills | [SkillSchema] | — | — | `{ skillCategory, skills[] }` |
| projects | [ProjectSchema] | — | — | `{ name, stack, github, live, description, bullets[] }` |
| experience | [ExperienceSchema] | — | — | `{ role, company, startDate, endDate, bullets[] }` |
| education | [EducationSchema] | — | — | `{ degree, institution, cgpa, bullets[] }` |
| certifications | [CertificationSchema] | — | — | |
| achievements | [String] | — | — | |
| languages | [LanguageSchema] | — | — | |
| summaryBody | String | — | — | 5–1500 chars |
| isProfileCompleted | Boolean | — | `false` | |
| careerIntelligence | CareerIntelligenceSchema | — | — | 6 dimensions: profileStrength, technicalReadiness, projectEvidence, interviewReadiness, jobAlignment, communication |
| lastGeneratedResume | Date | — | — | |

**Used in**:

| File | Access |
|---|---|
| [`routes/resumeAPI.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/resumeAPI.js) | CRUD (save header/skills/projects/experience/education/certifications/achievements/languages/summary, get resume, career intelligence) |
| [`routes/aiWork.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/aiWork.js) | read (for AI resume audit/strategy/rewrite) |

---

## BotConversation

**Collection**: `bot_conversations` · **File**: [`botConversation.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/botConversation.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| userId | ObjectId → Users | ✅ | — | indexed |
| title | String | — | `"New Chat"` | |
| topic | String | — | `"General"` | enum: `Resume`, `Interview`, `DevConnect`, `ProjectManager`, `DevToolkit`, `General` |
| lastMessagePreview | String | — | `""` | max 200 |
| isPinned | Boolean | — | `false` | |
| isArchived | Boolean | — | `false` | |
| contextRefs | `[{ type, refId }]` | — | — | stubbed for tier 2/3 |
| share | `{ enabled, shareId, createdAt }` | — | — | |

**Indexes**: `{ userId: 1, isArchived: 1, updatedAt: -1 }`

**Used in**: [`routes/bot.routes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/bot.routes.js), [`controllers/bot.controller.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/bot.controller.js)

---

## BotMessage

**Collection**: `bot_messages` · **File**: [`botMessage.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/botMessage.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| conversationId | ObjectId → BotConversation | ✅ | — | indexed |
| role | String | ✅ | — | enum: `user`, `assistant` |
| content | String | ✅ | — | |
| reaction | String | — | `null` | enum: `like`, `dislike`, `null` |
| reactedAt | Date | — | `null` | |
| feedbackNote | String | — | `null` | |
| previousContent | `[{ content, createdAt }]` | — | — | edit history |
| followUps | [String] | — | — | stubbed |

**Indexes**: `{ conversationId: 1, createdAt: 1 }`, `{ content: "text" }` (text search)

**Used in**: [`routes/bot.routes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/bot.routes.js), [`controllers/bot.controller.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/bot.controller.js)

---

## Repository

**Collection**: `Repository` · **File**: [`repository.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/repository.js)

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| teamId | ObjectId → Team | ✅ | — | |
| projectId | ObjectId → Project | — | `null` | |
| githubRepositoryId | Number | ✅ | — | unique |
| owner | String | ✅ | — | GitHub org/user |
| name | String | ✅ | — | |
| description | String | — | `null` | |
| defaultBranch | String | — | `"main"` | |
| installationId | Number | ✅ | — | |
| syncStatus | String | — | `"NOT_STARTED"` | enum: `NOT_STARTED`, `QUEUED`, `SYNCING`, `COMPLETED`, `FAILED` |
| lastSyncAt | Date | — | `null` | |
| lastSyncError | String | — | `null` | |

**Indexes**: `{ teamId: 1 }`, `{ projectId: 1 }`

**Used in**: [`routes/githubRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/githubRoutes.js), [`controllers/githubController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/githubController.js), [`workers/githubSyncWorker.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/githubSyncWorker.js), [`services/evidencePackageService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/evidencePackageService.js)

---

## Commit, Branch, PullRequest, CIExecution, Conflict

Git-related models synced from GitHub. Brief summaries:

- **Commit** ([`commit.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/commit.js)): `{ repositoryId, sha, author{name,email,username}, userId, message, timestamp }`. Indexes: `{ repositoryId: 1, sha: 1 }` (unique), `{ sha: 1 }`, `{ userId: 1 }`.
- **Branch** ([`branch.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/branch.js)): `{ repositoryId, name, sha, deletedAt }`. Index: `{ repositoryId: 1, name: 1 }` (unique).
- **PullRequest** ([`pullRequest.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/pullRequest.js)): `{ repositoryId, githubPrNumber, title, description, sourceBranch, targetBranch, headSha, mergeSha, state, conflicting, conflictFiles }`. Index: `{ repositoryId: 1, githubPrNumber: 1 }` (unique).
- **CIExecution** ([`ciExecution.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/ciExecution.js)): `{ repositoryId, githubWorkflowRunId, workflowName, branch, sha, status, conclusion, startedAt, completedAt }`. Indexes: `{ repositoryId: 1 }`, `{ sha: 1 }`.
- **Conflict** ([`conflict.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/conflict.js)): `{ pullRequestId, issueId, type, status, severity, description, affectedFiles, details, resolvedAt }`. Indexes: `{ pullRequestId: 1 }`, `{ issueId: 1 }`, `{ type: 1 }`.

**Used in**: [`workers/githubSyncWorker.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/githubSyncWorker.js) (write all), [`services/githubService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/githubService.js) (read), [`services/conflictService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/conflictService.js), [`controllers/githubController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/githubController.js) (read commits), [`routes/publicRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/publicRoutes.js) (read public commits)

---

## IssueActivity, IssueLink, Comment, AssignmentEvent

Issue-related satellite models:

- **IssueActivity** ([`issueActivity.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/issueActivity.js)): audit log of status changes, verification events, assignments. Used in [`services/verificationLifecycleService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/verificationLifecycleService.js), [`controllers/issueController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/issueController.js).
- **IssueLink** ([`issueLink.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/issueLink.js)): links issues to branches/commits/PRs. Used in [`services/githubService.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/githubService.js), [`routes/webhookRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/webhookRoutes.js).
- **Comment** ([`comment.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/comment.js)): issue comments. Used in [`controllers/commentController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/commentController.js), [`routes/issueRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/issueRoutes.js).
- **AssignmentEvent** ([`assignmentEvent.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/assignmentEvent.js)): audit trail for issue claims/assignments. Used in [`controllers/issueController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/issueController.js).

---

## ConnectionRequest, Connection, BlockConnection

Social/networking models:

- **ConnectionRequest** ([`connectionRequest.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/connectionRequest.js)): `{ requesterId, receiverId, status }`. Status enum: `REQUESTED`, `REJECTED`. Used in [`routes/request.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/request.js), [`routes/userPreferennce.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/userPreferennce.js).
- **Connection** ([`connections.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/connections.js)): `{ requesterId, receiverId }`. Created when a request is accepted. Used in [`routes/request.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/request.js), [`routes/userPreferennce.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/userPreferennce.js).
- **BlockConnection** ([`blockConnection.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/blockConnection.js)): `{ requesterId, receiverId }`. Used in [`routes/request.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/request.js), [`routes/userPreferennce.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/userPreferennce.js).

---

## Announcement, PollResponse

Team communication models:

- **Announcement** ([`announcement.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/announcement.js)): `{ teamId, scope, projectId, authorId, type, title, content, attachments, status, pinned, publishedAt, poll }`. Scope enum: `TEAM`, `PROJECT`. Type enum: `ANNOUNCEMENT`, `POLL`. Used in [`routes/announcementRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/announcementRoutes.js), [`controllers/announcementController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/announcementController.js).
- **PollResponse** ([`pollResponse.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/pollResponse.js)): `{ announcementId, userId, selectedOptions }`. Unique on `{ announcementId, userId }`. Used in [`controllers/announcementController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/announcementController.js).

---

## ProjectNotification

**Collection**: `ProjectNotification` · **File**: [`projectNotification.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/projectNotification.js)

In-app notification system for project events (verification results, announcements, PR activity). Used in [`controllers/projectNotificationController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/projectNotificationController.js), [`services/notificationDispatcher.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/notificationDispatcher.js).

---

## Remaining models

- **Attachment** ([`attachment.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/attachment.js)): file uploads for chat messages. Used in [`routes/attachmentRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/attachmentRoutes.js), [`controllers/attachmentController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/attachmentController.js).
- **Review** ([`review.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/review.js)): product reviews/testimonials. Used in [`routes/review.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/review.js).
- **Feedback** ([`feedback.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/feedback.js)): user feedback submissions. Used in [`routes/feedbackRoute.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/feedbackRoute.js).
- **NewsletterSubscriber** ([`newsLetter.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/newsLetter.js)): email newsletter subscriptions. Used in [`routes/newsLetterAPI.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/newsLetterAPI.js).
- **SupportRequest** ([`supportRequest.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/supportRequest.js)): user support tickets. Used in [`routes/supportRequestRoute.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/supportRequestRoute.js).
- **EventOutbox** ([`eventOutbox.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/eventOutbox.js)): transactional outbox for async events (emails, repo sync, contract generation). Used in [`workers/outboxProcessor.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/workers/outboxProcessor.js), [`services/teamSuccession.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/teamSuccession.js).
- **TeamAuditLog** ([`teamAuditLog.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/teamAuditLog.js)): ownership succession audit trail. Used in [`services/teamSuccession.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/services/teamSuccession.js).
- **GithubEvent** ([`githubEvent.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/githubEvent.js)): raw GitHub webhook events (idempotency). Used in [`routes/webhookRoutes.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/routes/webhookRoutes.js).
- **GithubInstallState** ([`githubInstallState.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/models/githubInstallState.js)): OAuth state tokens for GitHub App install flow. TTL index on `expiresAt`. Used in [`controllers/githubController.js`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/controllers/githubController.js).
