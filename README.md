# CodeSarthi

> Full-stack AI-powered developer career and productivity platform.

**Production**: [codesarthi.in](https://codesarthi.in)

---

## What is CodeSarthi?

CodeSarthi is an integrated platform for software developers that combines project management, career development, team collaboration, and AI-powered tools into a single workspace. The name draws from Sanskrit — "Sarthi" means charioteer (सारथी), a guide who drives your career forward.

### Product sections

| Section | Internal name | What it does |
|---|---|---|
| **Project management** | TeamOS / Pramana | Teams, projects, issues, 3-agent AI verification pipeline, GitHub integration, analytics |
| **Interaction** | DevConnect | User discovery, connection requests, real-time WebSocket chat, explore/leaderboard |
| **Interview arena** | Shastra AI | Resume builder, AI resume analysis (audit/strategy/rewrite), career intelligence, bot assistant |
| **Dev diary** | Lakshya | Goals, time-block scheduler, structured notes (20 block types), folders |
| **Toolkit** | Toolkit | Tech documentation browser, flashcard study mode, blog system |

### Signature feature: Pramana verification pipeline

When a developer marks an issue as "done," CodeSarthi doesn't just take their word for it. The system runs a **3-agent adversarial verification pipeline**:

1. **Claimant** (advocate) — builds the strongest case that the work satisfies each contract checkpoint
2. **Skeptic** (adversary) — independently searches for evidence that requirements are NOT met
3. **Judge** (arbiter) — resolves disagreements using raw evidence, deterministic facts, and both analyses

All three agents run on Gemini 3.6 Flash. Before any AI agent executes, the engine extracts unforgeable deterministic facts (commit counts, file stats, deleted tests, assertion changes, scope violations). The final verdict uses a weighted policy engine with priority-based scoring.

---

## Tech stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| Vite | 7 | Build tooling, dev server |
| React Router | 7 | Client-side routing |
| Redux Toolkit | 2 | State management |
| Tailwind CSS | 3 | Utility-first styling |
| DaisyUI | 5 | Component library |
| Framer Motion | 13 | Animations |
| GSAP | 3 | Advanced animations |
| Recharts | 3 | Data visualization |
| XYFlow | 12 | Flowchart diagrams |
| Monaco Editor | 4 | Code editing in notes |
| Fuse.js | 7 | Fuzzy search |
| jsPDF + html2canvas | — | PDF generation |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | — | Runtime |
| Express | 5 | HTTP framework |
| MongoDB / Mongoose | 9 | Database / ODM |
| Redis | 5 | Caching, OTP storage |
| BullMQ | 6 | Job queue (evidence processing) |
| `ws` | 8 | WebSocket server (real-time chat) |
| OpenAI SDK | 6 | Gemini AI (verification engine, Shastra chat) |
| Google GenAI SDK | 2 | Contract generation |
| Groq SDK | 1 | Resume AI pipeline |
| Cloudinary | 2 | Image/file uploads |
| Resend | 6 | Transactional email |
| Razorpay | 2 | Payments |
| ElevenLabs | — | Text-to-speech |

### Infrastructure

| Component | Technology |
|---|---|
| Reverse proxy | NGINX (TLS 1.2+1.3, HTTP/2, WebSocket) |
| Containerization | Docker Compose |
| SSL | Let's Encrypt (auto-renewal) |
| CI/CD | — |

---

## Repository structure

```
CodeSarthi/
├── Backend/
│   ├── src/
│   │   ├── index.js              # Server entry point
│   │   ├── configs/              # DB, Redis, BullMQ, verification policy
│   │   ├── middlewares/          # userAuth (JWT cookie)
│   │   ├── middleware/           # team, issue authorization
│   │   ├── models/              # 42 Mongoose schemas
│   │   ├── routes/              # 35 route files
│   │   ├── controllers/         # 21 controllers
│   │   ├── services/            # Core business logic (verification engine, etc.)
│   │   ├── workers/             # BullMQ workers (evidence, sync, outbox)
│   │   └── Socket/              # WebSocket server, handlers, auth
│   ├── .env.example             # Environment variable template (65 vars)
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── App.jsx              # Route definitions (80+ routes)
│   │   ├── Body.jsx             # Protected layout shell
│   │   ├── ProtectedRoute.jsx   # Auth guard
│   │   ├── Pages/               # Page components by section
│   │   ├── Main/                # Landing/marketing pages
│   │   ├── components/          # Shared components (Navbar, QuickCapture)
│   │   ├── personalPages/       # Settings, connections, profile
│   │   ├── utils/               # Redux store, slices
│   │   └── socket/              # Socket provider
│   └── package.json
├── nginx/
│   ├── nginx.conf               # Reverse proxy config
│   └── Dockerfile
├── ARCHITECTURE.md              # System architecture
├── WORKFLOWS.md                 # End-to-end workflows
└── README.md                    # This file
```

---

## Getting started

### Prerequisites

- Node.js ≥ 18
- MongoDB instance (local or Atlas)
- Redis instance
- Accounts: Cloudinary, Google OAuth, Resend (optional: Razorpay, ElevenLabs, GitHub App, Gemini API, Groq API)

### Backend

```bash
cd Backend
cp .env.example .env
# Fill in all required environment variables
npm install
npm run dev          # Starts with nodemon on port 3000
```

### Frontend

```bash
cd Frontend
npm install
npm run dev          # Starts Vite dev server on port 5173
```

### Production (Docker Compose)

```bash
docker compose up -d
# NGINX serves on ports 80/443
# Frontend on :80 (static), Backend on :3000
```

---

## Documentation

| Document | Description |
|---|---|
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | System topology, layer structure, deployment, verification pipeline |
| [`WORKFLOWS.md`](./WORKFLOWS.md) | 10 end-to-end user workflows with sequence diagrams |
| [`Backend/docs/MODELS.md`](./Backend/docs/MODELS.md) | All 42 Mongoose models with field tables, ER diagram, indexes |
| [`Backend/docs/API.md`](./Backend/docs/API.md) | Complete API reference — 130+ routes organized by product section |
| [`Frontend/docs/ROUTING.md`](./Frontend/docs/ROUTING.md) | All 80+ frontend routes with hierarchy diagram |

---

## Key concepts

| Term | Meaning |
|---|---|
| **Shastra** (शास्त्र) | "Scripture / knowledge" — AI assistant and resume intelligence engine |
| **Pramana** (प्रमाण) | "Proof / evidence" — the 3-agent verification pipeline |
| **Lakshya** (लक्ष्य) | "Goal / target" — goal tracking and scheduler system |
| **TeamOS** | Team, project, and issue management system |
| **DevConnect** | Social networking and real-time chat system |
| **Verification Contract** | AI-generated checklist of testable completion criteria for an issue |
| **Evidence Submission** | Developer-submitted commits/artifacts proving issue completion |
| **Claimant / Skeptic / Judge** | The three adversarial AI agents in the verification pipeline |

---

## License

Proprietary. All rights reserved.
