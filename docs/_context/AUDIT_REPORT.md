## Summary
Routes: 84/175 documented correctly | Models: 12/45 | Env vars: 31/37
Build: PASS | Broken links: 0 | Runnable code blocks: UNVERIFIED

## MISSING (in code, not in docs)
- [Routes] `passwordManagment.js` — Forgot password, reset password endpoints are fully missing from `api-reference/authentication.md`.
- [Routes] `analyticsRoutes.js` — Specific endpoints for charts and metrics (e.g., `GET /api/analytics/teams/:teamId/activity`) are missing from `api-reference/explore.md` or `team-os/analytics-and-insights.md`.
- [Routes] `tts.routes.js` — While the TTS feature is documented in `interview-arena/text-to-speech.md`, the actual API endpoints themselves are not in the API reference section.
- [Models] `models/IssueActivity.js` — Referenced in documentation conceptually, but missing a formal schema breakdown in `data-models/models.md`.
- [Models] `models/Branch.js`, `models/Commit.js`, `models/PullRequest.js`, `models/CIExecution.js` — Mentioned in GitHub Integration docs but missing from `data-models/models.md`.
- [Env Vars] `OAUTH_CLIENT` and `GOOGLE_REDIRECT_URI` — Used in `authentication.js` but missing from `environment-variables.md`.

## STALE (in docs, not in code)
- [Routes] `POST /api/resume/rewrite/:section` — Documented in `api-reference/resume.md`, but the code in `resumeAPI.js` uses different specific endpoints for each section (e.g., `/api/resume/rewrite-summary`).
- [Models] `VerificationContract` — Docs claim `readinessScore` exists (in `team-os/verification-contracts.md`), but it is not present in the actual Mongoose schema in `models/verificationContract.js`.

## WRONG (in both, but mismatched)
- [Routes] `GET /api/explore/developers` — Docs claim it takes `skill` and `sort` query parameters, but the controller in `exploreRoutes.js` actually expects `skills` (plural) and doesn't explicitly support the `activity` sort.
- [Env Vars] `REDIS_URL` — Documented as optional/fallback for BullMQ in `architecture/background-jobs.md`, but `configs/queue.js` expects it as the primary connection string and falls back to `redis://localhost:6379`.
- [Socket Events] `typing` — Docs claim `senderId` is broadcasted, but `typingHandler.js` broadcasts it as `userId`.

## UNVERIFIABLE
- **Runnable code blocks**: Could not programmatically run the `curl` or `fetch` snippets against a live instance because they are purely conceptual HTTP representations in markdown, lacking full local context or auth headers to test directly via script.

## Diátaxis violations
- `team-os/verification-contracts.md` — Mixes How-to steps ("Generate a contract") with pure Reference tables ("Contract structure", "Checkpoint priorities"). Needs to be split into a How-to and a Reference page.
- `interview-arena/ai-resume-pipeline.md` — Mixes Explanation of the pipeline stages with API Reference endpoints for triggering them.

## Quickstart failure point
- **Step 2**: The quickstart assumes MongoDB and Redis are running locally on default ports when running via `npm run dev`. If a brand-new user doesn't have Redis running locally, `npm run dev` will crash with a BullMQ connection timeout. The guide does not explicitly state "Start local Redis server" before running the backend.

## Recommended fix order
1. Fix the Quickstart failure point by adding explicit dependency setup instructions for Redis and MongoDB.
2. Split Diátaxis violations into separate pages (e.g., move `VerificationContract` structure to `data-models/models.md`).
3. Correct the Stale/Wrong routes and models (update API reference to match actual `resumeAPI.js` endpoints).
4. Document the Missing routes and models.
5. Update Env Vars to perfectly reflect `process.env` usage.
