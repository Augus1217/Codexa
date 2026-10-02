# Career Arena Removal Manifest

## 1. DELETE — Career-Only Files (entire file removed)

### Frontend — Pages
| File | Evidence |
|------|----------|
| `Frontend/src/Pages/INTERVIEW-ARENA/` (entire directory, all files recursively) | Only imported by career routes in App.jsx L50-65, L108-109 |
| `Frontend/src/Pages/CARRER-PROFILE-CREATION/` (entire directory, all files recursively) | Only imported by career/resume routes in App.jsx L46-49, L89-107 |
| `Frontend/src/Main/PagesMain/Sub-Category/Developers-Category/MOCK-INTERVIEWS/` (entire directory) | Only imported by App.jsx L111 for `/mock-interview` route |
| `Frontend/src/Main/PagesMain/Sub-Category/Developers-Category/RESUME-BUILDER/` (entire directory) | Only imported by App.jsx L112 for `/resume-builder` route |

### Frontend — Utils (career-only)
| File | Evidence |
|------|----------|
| `Frontend/src/utils/careerIntelligenceEngine.js` | Career intelligence scoring — only used by INTERVIEW-ARENA pages |
| `Frontend/src/utils/resumeScoring.js` | Resume scoring utility — only used by CARRER-PROFILE-CREATION pages |
| `Frontend/src/utils/resStore.js` | Resume Redux store/slice — only used by career pages |

### Backend — Routes
| File | Evidence |
|------|----------|
| `Backend/src/routes/resumeAPI.js` | Entire file is resume/career intelligence routes. Imported in index.js L42 as `resRouter` |

### Backend — Models
| File | Evidence |
|------|----------|
| `Backend/src/models/ResumeProfileSchema.js` | Resume profile model — only imported by resumeAPI.js |

### Docs-site — Interview Arena docs
| File | Evidence |
|------|----------|
| `docs-site/docs/interview-arena/` (entire directory) | Career Arena documentation |
| `docs-site/docs/api-reference/resume.md` | Resume API reference |

---

## 2. EDIT — Shared Files (remove only career parts)

### Frontend
| File | Lines/Sections to Remove | Details |
|------|--------------------------|---------|
| `Frontend/src/App.jsx` | L46-66 (career imports), L89-112 (more career imports), L181-182 (public career routes), L249-285 (protected career routes) | Remove all career/resume/interview/mock imports and routes. Keep all other routes intact. |
| `Frontend/src/components/Navigations.jsx` | L1-4 (remove unused lucide imports: `UserCircle, ClipboardCheck, FolderKanban, Target, Microscope, TrendingUp, Briefcase, Map, FileText, Command, Brain`), L59-70 (entire `CareerArenaPages` export) | Remove the CareerArenaPages array and its unused icon imports. Keep Pages, NextPages, ProfilePlace, SettingPlace, ByePlace. |
| `Frontend/src/components/Navbar.jsx` | L8 (CareerArenaPages import), L44 (isCareerArenaOpen state), L49-52 (useEffect closing career dropdown), L80 (isCareerArenaOpen dep), L167 (CareerArenaPages in allPages), L294-366 (Career Arena Dropdown JSX block) | Remove the Career Arena sidebar dropdown and all its state/logic. |
| `Frontend/src/Main/Nav.jsx` | L98-117 (Features categories with "Resume Builder" and "Mock Interview" entries) | Remove the resume and mock interview entries from the Features dropdown. Keep other entries (Developer Toolkit, Global Developers Community). |
| `Frontend/src/Main/Footer.jsx` | L70 ("Resume Generation" sitemap link), L94-95 ("Resume Builder" and "AI Mock Interview" featured links) | Remove career-related footer links. |
| `Frontend/src/seo/seoConfig.js` | Career-related SEO entries (if any for /career/*, /build-resume/*, /mock-interview, /resume-builder) | Remove career route SEO config entries. |
| `Frontend/src/seo/structuredData.js` | Career-related structured data entries | Remove career-related structured data. |
| `Frontend/src/Main/PagesMain/Main-Category/Developers.jsx` | References to resume/interview features | Inspect and remove career references. |
| `Frontend/src/components/navSearch.jsx` | Career/resume search entries (if any) | Inspect and remove. |
| `Frontend/public/sitemap.xml` | Career route URLs | Remove career URLs. |
| `Frontend/public/robots.txt` | Career route rules (if any) | Inspect and remove. |
| `Backend/src/index.js` | L42 (`resRouter` import), L80 (`app.use("/api", resRouter)`), L110 (`app.use("/", resRouter)`) | Remove resume router import and registrations. |
| `Backend/src/config/botKnowledge.js` | Section 1: L39 mention of Career Engine in mission; Section 7 L174-189 PILLAR 1 CAREER ENGINE; L224 Interview Arena mention; L247-249 career routes in nav matrix; L273 career FAQ; general career/resume/interview references throughout | Strip all career knowledge. Add out-of-scope reply instruction. |
| `Backend/src/controllers/bot.controller.js` | L82 topic list contains "Resume" and "Interview"; L92 validTopics contains same | Remove "Resume" and "Interview" from topic lists. |
| `Backend/src/utils/validation.js` | Resume validation functions (validateHeaderData, validateSkillsData, etc.) — verify if used elsewhere | If only used by resumeAPI.js, mark for deletion. If shared, edit. |

### Docs-site
| File | Lines/Sections to Remove |
|------|--------------------------|
| `docs-site/sidebars.js` | Interview Arena sidebar category |
| `docs-site/docusaurus.config.js` | Career/interview navbar items (if any) |
| `docs-site/docs/intro.md` | Career Arena feature descriptions |
| `docs-site/docs/architecture/system-overview.md` | Career architecture references |
| `docs-site/docs/getting-started/environment-variables.md` | GEMINI_RESUME_* env vars |
| `docs-site/docs/getting-started/quickstart.md` | Career setup steps |
| `docs-site/docs/api-reference/overview.md` | Resume API references |

### Root docs
| File | Lines/Sections to Remove |
|------|--------------------------|
| `README.md` | Career/resume/interview feature descriptions |
| `WORKFLOWS.md` | Career workflow descriptions |
| `ARCHITECTURE.md` | Career architecture sections |
| `CONTRIBUTING.md` | Career contribution guidelines |
| `CHANGELOG.md` | Career changelog entries |
| `docs/_context/*.md` | Career references in all context docs |
| `docker-compose.yml` | GEMINI_RESUME_* env vars (if present) |
| `nginx/nginx.conf` | Career route proxy rules (if any) |

---

## 3. KEEP-SHARED (with reason)

| File | Reason |
|------|--------|
| `Backend/src/controllers/bot.controller.js` | Shastra AI controller — KEEP (edit only to remove "Resume"/"Interview" topics) |
| `Backend/src/config/botKnowledge.js` | Shastra AI knowledge — KEEP (edit to remove career knowledge, add out-of-scope reply) |
| `Backend/src/routes/bot.routes.js` | Bot/Shastra routes — KEEP (no career-specific routes here) |
| `Backend/src/models/botConversation.js` | Bot conversation model — KEEP |
| `Backend/src/models/botMessage.js` | Bot message model — KEEP |
| `Backend/src/models/user.js` | User model — KEEP (no career-specific fields found) |
| `Frontend/src/Pages/Shastra/Shastra.jsx` | Shastra AI page — KEEP (may reference career in suggested questions) |
| `Frontend/src/components/Bot/*` | Bot components — KEEP (may reference career in suggested questions) |
| `Frontend/src/hooks/useTextToSpeech.js` | TTS hook — KEEP (used by Shastra, not career-only) |
| `Frontend/src/hooks/useSpeechToText.js` | STT hook — KEEP |
| `Frontend/src/hooks/useAudioVisualizer.js` | Audio hook — KEEP |
| `Frontend/src/BasePages/ProfileOther.jsx` | User profile page — KEEP (this is the user profile, not career profile) |
| `Frontend/src/personalPages/editProfile.jsx` | Edit profile — KEEP |
| `Frontend/src/utils/appStore.js` | Redux store — EDIT if it imports resStore |
| `Frontend/src/Main/Main2.jsx` | Landing page — EDIT to remove career sections |
| `Frontend/src/Main/SecondLanding.jsx` | Landing page — EDIT to remove career sections |
| `Frontend/src/Main/DashboardBento.jsx` | Dashboard bento — INSPECT for career cards |
| `Frontend/src/Pages/Dashboard.jsx` | Dashboard — INSPECT for career cards/links |
| `Backend/src/routes/tts.routes.js` | TTS routes — KEEP (used by Shastra, not career-only) |
| `Backend/src/services/elevenLabs.service.js` | ElevenLabs TTS — KEEP |
| `Backend/src/controllers/tts.controller.js` | TTS controller — KEEP |
| Toolkit data/content files (css.js, html.js, etc.) | KEEP — the word "interview" in educational content is about learning, not the career feature |

---

## 4. NEEDS-DECISION

| Item | Evidence For Removal | Evidence For Keeping | Question |
|------|---------------------|---------------------|----------|
| `Backend/src/utils/validation.js` | Contains validateHeaderData, validateSkillsData, etc. used only by resumeAPI.js | May contain other shared validators (handleRouteError, statusMapping) | Need to inspect if ALL validators in this file are resume-only |
| `@google/genai` package in Backend | Used by resumeAPI.js CareerIntelligenceService | May be used by other AI features | Check if any other file imports `@google/genai` |
| `Frontend/src/utils/prepareTextForSpeech.js` | Contains "arena" in comments? | Used by Shastra TTS | Inspect content |
| `Frontend/src/Main/ContentFirst.jsx` etc. | May contain career feature cards | May be general landing sections | Inspect for career content |
| `Frontend/src/Pages/Dashboard.jsx` | May link to career features | Main dashboard page | Inspect career links |

---

## Collections to Drop (migration script)
- `resumeprofiles` (from ResumeProfileSchema model)

## Redis Key Patterns to Purge
- `bot:v2:cache:*` — These are general bot cache keys, NOT career-specific. KEEP.
- No career-specific Redis keys found.

## Env Vars to Remove
- `GEMINI_RESUME_API_KEY`
- `GEMINI_RESUME_MODEL`
