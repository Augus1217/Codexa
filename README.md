# CodeSarthi

A full-stack, AI-assisted platform for developer career preparation and team collaboration. It combines resume building, mock interview practice, an AI assistant, and project management into one workspace.

Built solo by **Vineet Chandel**, final-year engineering student.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)
- [Links](#links)

---

## Features

### Shastra AI

Conversational AI assistant powered by Gemini, accessed at `/app/shastraAI`.

- Multi-turn chat with conversation history and Redis caching
- Shareable conversations via public links
- Voice input (speech-to-text) and text-to-speech output via ElevenLabs
- Language support: English, Hindi, Hinglish
- Context-aware suggestions for career roadmaps, resume analysis, and mock interview practice

### Interview Arena

A structured resume and career pipeline at `/app/interview-arena`.

- **Career profile builder** — section-by-section guided input: header, experience, education, skills, projects, certifications, summary, additional details
- **6-stage AI resume pipeline** driven by Groq:
  - Stage 0 — Profile audit (health score, content issues, missing fields)
  - Stage 1 — Targeting strategy (ATS keyword map, narrative, per-section rewrite instructions)
  - Stage 2a–2d — Parallel section rewrites (summary, experience bullets, project bullets, skills curation)
  - Stage 3 — Profile assembly (merge rewritten sections back into the original document shape)
  - Stage 4 — Skill gap analysis (coverage percentage, missing critical/preferred skills)
  - Stage 5 — Growth recommendations (prioritized 30–90 day action plan)
- AI-generated job descriptions for tailoring
- Resume template selection and PDF export via jspdf + html2canvas

### TeamOS

Team collaboration and project management, spread across the dashboard.

- **Teams** — create, join via invite links, role-based membership (owner, admin, member), ownership transfer
- **Projects** — Kanban board and list views, project detail panels, linked commits
- **Issues** — create, assign, comment, link issues; AI-powered description generation and title improvement
- **Verification contracts** — AI generates testable completion conditions from issues; multi-pass verification engine (verifier → skeptic → adjudicator) validates submitted evidence against contracts
- **GitHub App integration** — webhook-driven sync for commits, branches, PRs; evidence collection worker
- **Goals** — create and track goals with linked issues, analytics dashboards, completion rate and assignment split charts
- **Scheduler** — calendar UI, schedule creation, goal analytics
- **Discussions** — real-time team chat over native WebSocket (ws), typing indicators, emoji reactions, message forwarding, search, announcements, file attachments via Cloudinary
- **Notes** — rich note editor with folder organization

### General

- **Dashboard** — unified overview of teams, projects, goals, and activity
- **Explore** — discover other users and content
- **User profiles** — public profile pages, connections (send/receive/accept), profile editing
- **Auth** — email/password signup with email verification (Nodemailer + Resend), Google OAuth, JWT sessions, rate limiting
- **Keyboard shortcuts** — `⌘K` search palette, `⌘⇧K` / `⌘J` quick capture
- **Landing site** — marketing pages, blog, support/feedback forms, developer docs

---

## Tech Stack

### Frontend

| Dependency | Version |
|---|---|
| React | 19.2 |
| Vite | 7.2 |
| React Router | 7.11 |
| Redux Toolkit | 2.11 |
| Tailwind CSS | 3.4 |
| Framer Motion | 12.42 |
| GSAP | 3.15 |
| Monaco Editor | 4.7 |
| Recharts | 3.10 |
| Socket.IO Client | 4.8 |
| Radix UI | 1.4 |
| DaisyUI | 5.5 |
| Mermaid | 11.17 |
| jspdf + html2canvas | 4.2 / 1.4 |

### Backend

| Dependency | Version |
|---|---|
| Node.js | 22 (Docker image) |
| Express | 5.2 |
| Mongoose (MongoDB) | 9.0 |
| ioredis | 6.0 |
| ws (WebSocket) | 8.20 |
| Groq SDK | 1.1 |
| OpenAI SDK | 6.35 |
| BullMQ | 6.2 |
| Cloudinary | 2.9 |
| Nodemailer | 9.0 |
| Resend | 6.10 |
| Razorpay | 2.9 |
| bcryptjs | 3.0 |
| jsonwebtoken | 9.0 |
| google-auth-library | 11.0 |

### Infrastructure

- **Nginx** — reverse proxy with SSL termination, HTTP→HTTPS redirect, WebSocket upgrade support
- **Docker** — multi-stage builds (node:22-alpine), three-service compose (frontend, backend, nginx)

---

## Installation

### Prerequisites

- Node.js 22+
- MongoDB instance (Atlas or local)
- Redis instance

### Manual

```bash
# Clone
git clone [REPO_LINK]
cd CodeSarthi-main

# Backend
cd Backend
cp .env.example .env
# Fill in your .env values (see Environment Variables below)
npm install
npm run dev          # starts with nodemon on port 3000

# Frontend (separate terminal)
cd ../Frontend
npm install
npm run dev          # starts Vite dev server on port 5173
```

### Docker

The repo includes Dockerfiles for frontend, backend, and nginx, orchestrated by `docker-compose.yml`.

```bash
# Clone
git clone [REPO_LINK]
cd CodeSarthi-main

# Set up environment
cp Backend/.env.example Backend/.env
# Fill in your .env values

# Build and start all services
docker compose up --build
```

This starts three containers on a shared `codesarthi-network` bridge:

| Service | Exposes | Base Image |
|---|---|---|
| `frontend` | 80 (internal) | nginx:alpine (serves Vite build) |
| `backend` | 3000 (internal) | node:22-alpine |
| `nginx` | 80, 443 (host) | nginx:alpine |

The nginx config expects SSL certificates at `/etc/letsencrypt/live/codesarthi.in/`. For local development without SSL, you may need to modify `nginx/nginx.conf` to serve over plain HTTP.

---

## Environment Variables

All variables live in `Backend/.env`. See [`Backend/.env.example`](Backend/.env.example) for the full template.

| Variable | Purpose |
|---|---|
| `DB_LINK` | MongoDB connection string |
| `PORT` | Backend server port (default: 3000) |
| `JWT_SECRET` | JWT signing secret |
| `NODE_ENV` | `development` or `production` |
| `CLOUD_NAME`, `CLOUD_KEY`, `CLOUD_SECRET` | Cloudinary credentials for image/file uploads |
| `EMAIL`, `PASSWORD` | Nodemailer SMTP credentials |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD` | Redis connection |
| `AT_FRONT` | Frontend URL (default: `http://localhost:5173`) |
| `AT_BACK` | Backend URL (default: `http://localhost:3000`) |
| `RESEND_API_KEY` | Resend transactional email API key |
| `RAZORPAY_KEY_ID`, `RAZORPAY_SECRET` | Razorpay payment gateway |
| `GEMINI_CHAT_API_KEY` | Gemini API key for Shastra AI |
| `GEMINI_VERIFICATION_ENGINE_API_KEY` | Gemini key for verification engine |
| `GROQ_API_KEY` | Groq key for resume pipeline |
| `GROQ_DESCRIPTION_API_KEY` | Groq key for issue description generation |
| `GROQ_CONTRACT_API_KEY` | Groq key for verification contracts |
| `OAUTH_CLIENT`, `OAUTH_SECRET_KEY` | Google OAuth credentials |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL |
| `ELEVENLABS_API_KEY` | ElevenLabs TTS API key |
| `ELEVENLABS_*_VOICE_ID` | Voice IDs for English, Hindi, Hinglish |
| `ELEVENLABS_MODEL_ID` | TTS model (default: `eleven_flash_v2_5`) |
| `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY` | GitHub App credentials |
| `GITHUB_WEBHOOK_SECRET` | GitHub webhook signature verification |

---

## Project Structure

```
CodeSarthi-main/
├── Frontend/
│   ├── src/
│   │   ├── Pages/
│   │   │   ├── Shastra/            # Shastra AI chat interface
│   │   │   ├── INTERVIEW-ARENA/    # Resume pipeline + career profile
│   │   │   ├── PROJECT-MANAGER/    # Goals, issues, projects, teams, analytics
│   │   │   ├── DISCUSSION/         # Real-time team chat
│   │   │   ├── SCHEDULER/          # Calendar and scheduling
│   │   │   ├── CARRER-PROFILE-CREATION/  # Step-by-step resume builder
│   │   │   ├── Toolkit/            # Docs, blogs, flashcards
│   │   │   └── auth/               # Login, signup, profile completion
│   │   ├── components/             # Shared UI (navbar, bot, modals, issues)
│   │   ├── hooks/                  # Custom hooks (bot stream, TTS, etc.)
│   │   ├── socket/                 # WebSocket context and provider
│   │   ├── Main/                   # Landing page sections
│   │   └── utils/                  # Redux store and utilities
│   ├── Dockerfile
│   └── package.json
├── Backend/
│   ├── src/
│   │   ├── routes/                 # Express route handlers
│   │   ├── controllers/            # Business logic
│   │   ├── models/                 # Mongoose schemas
│   │   ├── services/               # AI engines, GitHub, TTS, notifications
│   │   ├── workers/                # BullMQ workers (evidence, GitHub sync, outbox)
│   │   ├── Socket/                 # WebSocket server (ws) + handlers
│   │   ├── middleware(s)/          # Auth, rate limiting
│   │   ├── configs/                # DB, Redis, queue, verification policy
│   │   └── index.js                # Server entry point
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── nginx/
│   ├── nginx.conf                  # Reverse proxy + SSL config
│   └── Dockerfile
└── docker-compose.yml
```

---

## Contributing

Contributing guidelines are being written. In the meantime, feel free to open an issue or reach out directly if you'd like to contribute.

---

## License

License details are coming soon.

---

## Links

- **Repository**: [REPO_LINK]
- **Live**: [codesarthi.in](https://codesarthi.in)
