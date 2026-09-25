# Backend API reference

> Every HTTP route registered in `Backend/src/index.js`, grouped by product section. For field-level schema details, see [Models → relevant model](./MODELS.md). Auth uses cookie-based JWT (`token` cookie) unless noted otherwise. "Auth: `userAuth`" means the [`userAuth`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/middlewares/userAuth.js) middleware is applied.

---

## Route summary

| Method | Endpoint | Auth | Section | Description |
|---|---|---|---|---|
| **Authentication** | | | | |
| POST | `/api/auth/check-username` | none | Auth | Check username availability |
| POST | `/api/auth/complete-profile` | none | Auth | Complete profile after OAuth |
| GET | `/api/login/google` | none | Auth | Initiate Google OAuth |
| GET | `/api/login/google/callback` | none | Auth | Google OAuth callback |
| POST | `/api/auth/signup` | none | Auth | Email/password signup |
| POST | `/api/auth/signin` | none | Auth | Email/password login |
| POST | `/api/auth/signout` | none | Auth | Clear auth cookie |
| GET | `/api/auth/verify-email` | userAuth | Auth | Send email verification OTP |
| POST | `/api/auth/verify-email` | userAuth | Auth | Verify email OTP |
| PATCH | `/api/auth/reset-password` | userAuth | Auth | Reset password (logged in) |
| POST | `/api/auth/forgot-password` | none | Auth | Request forgot-password email |
| POST | `/api/auth/forgot-password/:token` | none | Auth | Validate reset token |
| PATCH | `/api/auth/forgot-password/:token1` | none | Auth | Set new password via token |
| **Profile & social** | | | | |
| GET | `/api/profile/me` | userAuth | Profile | Get current user profile |
| GET | `/api/profile/update-identity` | userAuth | Profile | Get identity fields for edit |
| PATCH | `/api/profile/update-identity` | userAuth | Profile | Update identity fields |
| POST | `/api/profile/me/delete` | userAuth | Profile | Initiate account deletion |
| DELETE | `/api/profile/me/delete` | userAuth | Profile | Confirm account deletion |
| POST | `/api/profile/others` | none | Profile | View another user's profile |
| GET | `/api/users/me/activity-feed` | userAuth | Profile | Activity feed |
| PATCH | `/api/profile/me/edit` | userAuth | Profile | Edit profile fields |
| POST | `/api/profile-pic/upload` | userAuth | Profile | Upload profile picture |
| POST | `/api/profile-pic/remove` | userAuth | Profile | Remove profile picture |
| **Connections (DevConnect)** | | | | |
| POST | `/api/request/send/:toUserName` | userAuth | Interaction | Send connection request |
| POST | `/api/block/:toUserName` | userAuth | Interaction | Block user |
| POST | `/api/request/review/:status/:connectionId` | userAuth | Interaction | Accept/reject request |
| GET | `/api/user/connections` | userAuth | Interaction | List connections |
| GET | `/api/user/blocked` | userAuth | Interaction | List blocked users |
| DELETE | `/api/user/blocked/:blockedConUserId` | userAuth | Interaction | Unblock user |
| DELETE | `/api/user/connections/:connectionUserId` | userAuth | Interaction | Remove connection |
| GET | `/api/user/requests/received` | userAuth | Interaction | Received requests |
| GET | `/api/user/requests/send` | userAuth | Interaction | Sent requests |
| DELETE | `/api/user/requests/send/:requestId` | userAuth | Interaction | Cancel sent request |
| GET | `/api/user/feed` | userAuth | Interaction | User discovery feed |
| **Chat (DevConnect)** | | | | |
| GET | `/api/chats` | userAuth | Interaction | List conversations |
| POST | `/api/send-message` | userAuth | Interaction | Send message (HTTP fallback) |
| POST | `/api/get-message/:conversationId` | userAuth | Interaction | Fetch messages (paginated) |
| GET | `/api/saved-messages` | userAuth | Interaction | Get saved messages conversation |
| DELETE | `/api/saved-messages/clear` | userAuth | Interaction | Clear saved messages |
| PUT | `/api/messages/:id` | userAuth | Interaction | Edit message |
| DELETE | `/api/messages/:id` | userAuth | Interaction | Delete message |
| **Attachments (DevConnect)** | | | | |
| POST | `/api/attachments/upload` | userAuth | Interaction | Upload file attachment |
| DELETE | `/api/attachments/:attachmentId` | userAuth | Interaction | Delete attachment |
| **Teams (TeamOS — project management)** | | | | |
| POST | `/api/teams/` | userAuth | Project mgmt | Create team |
| GET | `/api/teams/mine` | userAuth | Project mgmt | List my teams |
| POST | `/api/teams/join` | userAuth + rate limit | Project mgmt | Join via invite code |
| GET | `/api/teams/invite/:code` | none | Project mgmt | Get invite details (public) |
| GET | `/api/teams/:teamId` | userAuth + membership | Project mgmt | Team details |
| GET | `/api/teams/:teamId/workspace` | userAuth + membership | Project mgmt | Team workspace data |
| GET | `/api/teams/:teamId/members` | userAuth + membership | Project mgmt | List members |
| POST | `/api/teams/:teamId/leave` | userAuth + membership | Project mgmt | Leave team |
| PATCH | `/api/teams/:teamId` | userAuth + leader | Project mgmt | Update team |
| PATCH | `/api/teams/:teamId/archive` | userAuth + leader | Project mgmt | Archive team |
| DELETE | `/api/teams/:teamId` | userAuth + leader | Project mgmt | Delete team |
| POST | `/api/teams/:teamId/invite` | userAuth + leader | Project mgmt | Generate invite code |
| DELETE | `/api/teams/:teamId/members/:userId` | userAuth + leader | Project mgmt | Remove member |
| PATCH | `/api/teams/:teamId/members/:userId/role` | userAuth + leader | Project mgmt | Update member role |
| POST | `/api/teams/:teamId/transfer-ownership` | userAuth + leader | Project mgmt | Transfer ownership |
| POST | `/api/teams/:teamId/logo/upload` | userAuth + leader | Project mgmt | Upload team logo |
| **Projects (TeamOS)** | | | | |
| POST | `/api/teams/:teamId/projects/` | userAuth + membership | Project mgmt | Create project |
| GET | `/api/teams/:teamId/projects/` | userAuth + membership | Project mgmt | List projects |
| GET | `/api/teams/:teamId/projects/:projectId` | userAuth + membership | Project mgmt | Project details |
| PATCH | `/api/teams/:teamId/projects/:projectId` | userAuth + membership | Project mgmt | Update project |
| PATCH | `/api/teams/:teamId/projects/:projectId/archive` | userAuth + leader | Project mgmt | Archive project |
| DELETE | `/api/teams/:teamId/projects/:projectId` | userAuth + leader | Project mgmt | Delete project |
| POST | `/api/teams/:teamId/projects/:projectId/issues` | userAuth + membership | Project mgmt | Create issue |
| GET | `/api/teams/:teamId/projects/:projectId/issues` | userAuth + membership | Project mgmt | List issues |
| POST | `/api/teams/:teamId/projects/:projectId/notify-leader` | userAuth + membership | Project mgmt | Notify leader to link repo |
| GET | `/api/teams/:teamId/projects/:projectId/notifications` | userAuth + membership | Project mgmt | Get project notifications |
| POST | `/api/teams/:teamId/projects/:projectId/notifications/read-all` | userAuth + membership | Project mgmt | Mark all read |
| POST | `/api/teams/:teamId/projects/:projectId/notifications/:id/read` | userAuth + membership | Project mgmt | Mark one read |
| POST | `/api/teams/:teamId/projects/:projectId/banner/upload` | userAuth + membership | Project mgmt | Upload banner |
| POST | `/api/teams/:teamId/projects/:projectId/banner/github` | userAuth + membership | Project mgmt | Fetch banner from GitHub |
| DELETE | `/api/teams/:teamId/projects/:projectId/banner` | userAuth + membership | Project mgmt | Remove banner |
| POST | `/api/teams/:teamId/projects/:projectId/regenerate-slug` | userAuth + leader | Project mgmt | Regenerate public slug |
| **Issues (TeamOS)** | | | | |
| GET | `/api/teams/:teamId/issues/` | userAuth + membership | Project mgmt | List issues (team-wide) |
| GET | `/api/teams/:teamId/issues/:issueId` | userAuth + membership | Project mgmt | Issue details |
| PATCH | `/api/teams/:teamId/issues/:issueId` | userAuth + membership | Project mgmt | Update issue |
| PATCH | `/api/teams/:teamId/issues/:issueId/archive` | userAuth + owner/leader | Project mgmt | Archive issue |
| DELETE | `/api/teams/:teamId/issues/:issueId` | userAuth + leader/admin | Project mgmt | Delete issue |
| POST | `/api/teams/:teamId/issues/:issueId/claim` | userAuth + membership | Project mgmt | Self-claim issue |
| POST | `/api/teams/:teamId/issues/:issueId/assign` | userAuth + leader/admin | Project mgmt | Assign issue |
| POST | `/api/teams/:teamId/issues/:issueId/unclaim` | userAuth + membership | Project mgmt | Unclaim issue |
| GET | `/api/teams/:teamId/issues/:issueId/comments` | userAuth + membership | Project mgmt | List comments |
| POST | `/api/teams/:teamId/issues/:issueId/comments` | userAuth + membership | Project mgmt | Add comment |
| PATCH | `/api/teams/:teamId/issues/:issueId/comments/:commentId` | userAuth + membership | Project mgmt | Edit comment |
| DELETE | `/api/teams/:teamId/issues/:issueId/comments/:commentId` | userAuth + membership | Project mgmt | Delete comment |
| **Issue descriptions (AI-generated)** | | | | |
| POST | `/api/issues/generate-description` | userAuth + rate limit | Project mgmt | AI-generate issue description |
| POST | `/api/issues/improve-title` | userAuth + rate limit | Project mgmt | AI-improve issue title |
| **Verification contracts (TeamOS — Pramana pipeline)** | | | | |
| POST | `/api/issues/:issueId/contracts/` | userAuth | Project mgmt | Generate AI contract |
| POST | `/api/issues/:issueId/contracts/manual` | userAuth | Project mgmt | Create manual contract |
| GET | `/api/issues/:issueId/contracts/` | userAuth | Project mgmt | Get current contract |
| GET | `/api/issues/:issueId/contracts/versions` | userAuth | Project mgmt | List contract versions |
| PATCH | `/api/issues/:issueId/contracts/` | userAuth | Project mgmt | Update contract |
| POST | `/api/issues/:issueId/contracts/approve` | userAuth | Project mgmt | Approve contract |
| POST | `/api/issues/:issueId/contracts/regenerate` | userAuth | Project mgmt | Regenerate contract |
| DELETE | `/api/issues/:issueId/contracts/` | userAuth | Project mgmt | Delete contract |
| **Evidence & verification (TeamOS — 3-agent pipeline)** | | | | |
| POST | `/api/issues/:issueId/evidence` | userAuth | Project mgmt | Submit evidence for verification |
| GET | `/api/issues/:issueId/evidence` | userAuth | Project mgmt | List evidence submissions |
| GET | `/api/issues/:issueId/evidence/:submissionId` | userAuth | Project mgmt | Evidence submission details |
| GET | `/api/issues/:issueId/verification` | userAuth | Project mgmt | Latest verification result |
| POST | `/api/issues/:issueId/verification/run` | userAuth | Project mgmt | Trigger verification run |
| POST | `/api/issues/:issueId/evidence/:submissionId/resolve` | userAuth | Project mgmt | Human review resolve |
| **Announcements (TeamOS)** | | | | |
| GET | `/api/teams/:teamId/projects/:projectId/announcements/` | membership | Project mgmt | List announcements |
| POST | `/api/teams/:teamId/projects/:projectId/announcements/` | membership | Project mgmt | Create announcement |
| PATCH | `/api/teams/:teamId/projects/:projectId/announcements/:id` | membership | Project mgmt | Update announcement |
| DELETE | `/api/teams/:teamId/projects/:projectId/announcements/:id` | membership | Project mgmt | Delete announcement |
| POST | `/api/teams/:teamId/projects/:projectId/announcements/:id/vote` | membership | Project mgmt | Vote on poll |
| **Analytics (TeamOS)** | | | | |
| GET | `/api/teams/:teamId/projects/:projectId/analytics/completion-rate` | membership | Project mgmt | Issue completion rate |
| GET | `/api/teams/:teamId/projects/:projectId/analytics/assignment-split` | membership | Project mgmt | Assignment distribution |
| GET | `/api/teams/:teamId/projects/:projectId/analytics/idle-members` | membership | Project mgmt | Idle members report |
| GET | `/api/teams/:teamId/projects/:projectId/analytics/project-breakdown` | membership | Project mgmt | Project breakdown |
| GET | `/api/teams/:teamId/projects/:projectId/analytics/contribution-trend` | membership | Project mgmt | Contribution trend |
| GET | `/api/teams/:teamId/projects/:projectId/analytics/verification-activity` | membership | Project mgmt | Verification activity |
| **GitHub integration (TeamOS)** | | | | |
| GET | `/api/github/install` | userAuth | Project mgmt | Start GitHub App install |
| GET | `/api/github/setup` | none | Project mgmt | GitHub App setup callback |
| GET | `/api/github/repositories` | userAuth | Project mgmt | List accessible repos |
| POST | `/api/projects/:projectId/github/repository` | userAuth | Project mgmt | Connect repo to project |
| POST | `/api/projects/:projectId/github/sync` | userAuth | Project mgmt | Trigger repo sync |
| GET | `/api/projects/:projectId/github/commits` | userAuth | Project mgmt | List project commits |
| GET | `/api/projects/:projectId/github/commits/:sha` | userAuth | Project mgmt | Commit details |
| POST | `/api/github/webhook/` | none (signature verified) | Project mgmt | GitHub webhook receiver |
| **Personal projects** | | | | |
| POST | `/api/personal-projects/` | userAuth | Project mgmt | Create personal project |
| GET | `/api/personal-projects/` | userAuth | Project mgmt | List personal projects |
| GET | `/api/personal-projects/:projectId` | userAuth | Project mgmt | Personal project details |
| PATCH | `/api/personal-projects/:projectId` | userAuth | Project mgmt | Update personal project |
| DELETE | `/api/personal-projects/:projectId` | userAuth | Project mgmt | Delete personal project |
| GET | `/api/personal-projects/:projectId/notifications` | userAuth | Project mgmt | Get notifications |
| POST | `/api/personal-projects/:projectId/notifications/read-all` | userAuth | Project mgmt | Mark all read |
| POST | `/api/personal-projects/:projectId/notifications/:id/read` | userAuth | Project mgmt | Mark one read |
| POST | `/api/personal-projects/:projectId/banner/upload` | userAuth | Project mgmt | Upload banner |
| POST | `/api/personal-projects/:projectId/banner/github` | userAuth | Project mgmt | Fetch GitHub banner |
| DELETE | `/api/personal-projects/:projectId/banner` | userAuth | Project mgmt | Remove banner |
| POST | `/api/personal-projects/:projectId/regenerate-slug` | userAuth | Project mgmt | Regenerate slug |
| **Public project views** | | | | |
| GET | `/api/public/projects/:slug` | none | Project mgmt | Public project details |
| GET | `/api/public/projects/:slug/issues` | none | Project mgmt | Public project issues |
| GET | `/api/public/projects/:slug/commits` | none | Project mgmt | Public project commits |
| **Shastra AI (resume engine — interview arena)** | | | | |
| POST | `/api/build-resume/header-info-save` | userAuth | Interview arena | Save header info |
| POST | `/api/build-resume/skills-info-save` | userAuth | Interview arena | Save skills |
| POST | `/api/build-resume/project-info-save` | userAuth | Interview arena | Save projects |
| POST | `/api/build-resume/experience-info-save` | userAuth | Interview arena | Save experience |
| POST | `/api/build-resume/education-info-save` | userAuth | Interview arena | Save education |
| POST | `/api/build-resume/certifications-info-save` | userAuth | Interview arena | Save certifications |
| POST | `/api/build-resume/achievements-info-save` | userAuth | Interview arena | Save achievements |
| POST | `/api/build-resume/languages-info-save` | userAuth | Interview arena | Save languages |
| POST | `/api/build-resume/summary-body` | userAuth | Interview arena | Save summary |
| GET | `/api/build-resume/get-resume` | userAuth | Interview arena | Get own resume |
| GET | `/api/build-resume/get-resume/:username` | none | Interview arena | Get resume by username (public) |
| GET | `/api/resume/career-intelligence` | userAuth | Interview arena | Get career intelligence scores |
| POST | `/api/resume/career-intelligence/generate` | userAuth | Interview arena | Generate career intelligence |
| **Shastra AI (AI resume analysis — interview arena)** | | | | |
| POST | `/api/resume/audit` | userAuth | Interview arena | AI resume audit |
| POST | `/api/resume/strategy` | userAuth | Interview arena | AI resume strategy |
| POST | `/api/resume/rewrite/summary` | userAuth | Interview arena | AI rewrite summary |
| POST | `/api/resume/rewrite/experience` | userAuth | Interview arena | AI rewrite experience |
| POST | `/api/resume/rewrite/projects` | userAuth | Interview arena | AI rewrite projects |
| POST | `/api/resume/rewrite/skills` | userAuth | Interview arena | AI rewrite skills |
| POST | `/api/resume/coherence` | userAuth | Interview arena | AI coherence check |
| POST | `/api/resume/skillgap` | userAuth | Interview arena | AI skill gap analysis |
| POST | `/api/resume/growth` | userAuth | Interview arena | AI growth plan |
| POST | `/api/generate-exp-pointer` | userAuth | Interview arena | Generate experience bullets |
| POST | `/api/generate-edu-pointer` | userAuth | Interview arena | Generate education bullets |
| POST | `/api/generate-skills` | userAuth | Interview arena | Generate skills list |
| POST | `/api/generate-summary` | userAuth | Interview arena | Generate professional summary |
| POST | `/api/improve-pointer` | userAuth | Interview arena | Improve bullet point |
| POST | `/api/generate-project-pointer` | userAuth | Interview arena | Generate project bullets |
| POST | `/api/resume/generate-jd` | userAuth | Interview arena | Generate job description |
| POST | `/api/shastra/tts` | userAuth | Interview arena | Text-to-speech (ElevenLabs) |
| **Shastra AI bot (chat assistant)** | | | | |
| POST | `/api/bot/chat` | userAuth + rate limit | Interview arena | Send message to AI bot |
| GET | `/api/conversations` | userAuth | Interview arena | List bot conversations |
| POST | `/api/conversations` | userAuth | Interview arena | Create bot conversation |
| GET | `/api/conversations/:id` | userAuth | Interview arena | Get bot conversation |
| PATCH | `/api/conversations/:id` | userAuth | Interview arena | Update conversation |
| DELETE | `/api/conversations/:id` | userAuth | Interview arena | Delete conversation |
| GET | `/api/share/:shareId` | none | Interview arena | View shared conversation |
| POST | `/api/conversations/:id/share` | userAuth + rate limit | Interview arena | Share conversation |
| POST | `/api/conversations/:id/messages` | userAuth + rate limit | Interview arena | Post message |
| PATCH | `/api/messages/:id/reaction` | userAuth | Interview arena | React to message |
| POST | `/api/messages/:id/regenerate` | userAuth + rate limit | Interview arena | Regenerate AI response |
| PATCH | `/api/messages/:id` | userAuth + rate limit | Interview arena | Edit message |
| **Goals (dev diary)** | | | | |
| GET | `/api/goals` | userAuth | Dev diary | List goals |
| GET | `/api/goals/:id` | userAuth | Dev diary | Goal details |
| POST | `/api/goals` | userAuth | Dev diary | Create goal |
| PUT | `/api/goals/:id` | userAuth | Dev diary | Update goal |
| DELETE | `/api/goals/:id` | userAuth | Dev diary | Delete goal |
| PATCH | `/api/goals/:id/archive` | userAuth | Dev diary | Archive goal |
| POST | `/api/goals/:id/comments` | userAuth | Dev diary | Add comment |
| PUT | `/api/goals/:id/comments/:commentId` | userAuth | Dev diary | Edit comment |
| DELETE | `/api/goals/:id/comments/:commentId` | userAuth | Dev diary | Delete comment |
| POST | `/api/goals/:id/comments/:commentId/reactions` | userAuth | Dev diary | Toggle reaction |
| POST | `/api/goals/upload-photos` | userAuth | Dev diary | Upload goal photos |
| DELETE | `/api/goals/photo` | userAuth | Dev diary | Remove goal photo |
| **Schedules (dev diary)** | | | | |
| GET | `/api/schedules` | userAuth | Dev diary | List schedules |
| GET | `/api/schedules/analytics` | userAuth | Dev diary | Schedule analytics |
| POST | `/api/schedules` | userAuth | Dev diary | Create schedule |
| PATCH | `/api/schedules/:id` | userAuth | Dev diary | Update schedule |
| DELETE | `/api/schedules/:id` | userAuth | Dev diary | Delete schedule |
| **Notes (dev diary)** | | | | |
| GET | `/api/notes` | userAuth | Dev diary | List notes |
| GET | `/api/notes/:id` | userAuth | Dev diary | Get note |
| POST | `/api/notes` | userAuth | Dev diary | Create note |
| PUT | `/api/notes/:id` | userAuth | Dev diary | Update note |
| DELETE | `/api/notes/:id` | userAuth | Dev diary | Soft delete note |
| PATCH | `/api/notes/:id/restore` | userAuth | Dev diary | Restore deleted note |
| DELETE | `/api/notes/:id/permanent` | userAuth | Dev diary | Permanently delete note |
| POST | `/api/notes/:id/shastra` | userAuth | Dev diary | Shastra AI action on note |
| POST | `/api/notes/:id/convert-to-issue` | userAuth | Dev diary | Convert note to issue |
| POST | `/api/notes/upload-image` | userAuth | Dev diary | Upload image for note |
| **Folders (dev diary)** | | | | |
| GET | `/api/folders` | userAuth | Dev diary | List folders |
| POST | `/api/folders` | userAuth | Dev diary | Create folder |
| PUT | `/api/folders/:id` | userAuth | Dev diary | Rename folder |
| DELETE | `/api/folders/:id` | userAuth | Dev diary | Delete folder |
| **Explore** | | | | |
| GET | `/api/explore/metrics` | userAuth | Interaction | Platform metrics |
| GET | `/api/explore/projects` | userAuth | Interaction | Public projects |
| GET | `/api/explore/developers` | userAuth | Interaction | Explore developers |
| GET | `/api/explore/leaderboard` | userAuth | Interaction | Leaderboard |
| GET | `/api/explore/search` | userAuth | Interaction | Global search |
| **Platform operations** | | | | |
| POST | `/api/feedback` | none | Platform | Submit feedback |
| POST | `/api/create-review` | none | Platform | Submit product review |
| POST | `/api/submit-request` | none | Platform | Submit support request |
| POST | `/api/newsletter/subscribe` | none | Platform | Subscribe to newsletter |
| GET | `/api/newsletter/unsubscribe` | none | Platform | Unsubscribe from newsletter |
| POST | `/api/create-order` | none | Platform | Create Razorpay order |

---

## WebSocket API

The real-time layer uses **native WebSocket** (`ws` library) — not Socket.IO — mounted on the same HTTP server.

**Connection**: `wss://<host>/` with JWT in cookie or `?token=` query parameter.

**Inbound message types** (JSON, `does` field):

| `does` | Fields | Description |
|---|---|---|
| `typing` | conversationId, isTyping, messageType, members, conversationType | Typing indicator broadcast |
| `message` | clientMessageId, conversationId, content, messageType, members, type, replyTo, localChatKey, attachments | Send chat message in real-time |

**Authentication**: JWT verified via [`authenticateSocket`](file:///Users/vineetchandel/Developer/CodeSarthi-main/Backend/src/Socket/Auth/authenticateSocket.js). Connection closed with `1008 Unauthorized` on failure.

**Heartbeat**: Server pings every 30 seconds, terminates stale connections.
