# 04_IMPLEMENTATION_PLAN.md
# Enterprise AI Interview Operating System — Implementation Plan

**Related documents:** 01_PROJECT_REQUIREMENTS.md, 02_SYSTEM_ARCHITECTURE.md, 03_DATABASE_AND_APIS.md, 05_ANTIGRAVITY_PROMPTS.md

---

## 1. Purpose

This document sequences the build into five phases, each broken into concrete, committable units of work. It is the bridge between the specification documents and the actual prompts given to the coding AI (05_ANTIGRAVITY_PROMPTS.md maps 1:1 onto these phases).

## 2. Guiding Constraints

- 20–40 meaningful commits across the whole build; no giant final commit.
- `README.md`, `PROMPTS.md`, and architecture docs are living documents updated as each phase lands, not written retroactively.
- Mock authentication only.
- Use supplied curriculum JSON / candidate JSON as seed data wherever available.
- Each phase should leave the app in a runnable state (even if incomplete) — no phase should require a subsequent phase to compile.

## 3. Phase Breakdown

### Phase 1 — Project Setup & Foundation

**Goal:** Runnable skeleton, both client and server, with folder structure and environment config in place.

| Task | Deliverable | Suggested commit |
|---|---|---|
| Initialize monorepo layout (`client/`, `server/`) | Root structure per 02_SYSTEM_ARCHITECTURE.md §8.1/§7 | `chore: initial project scaffold` |
| Vite + React + Tailwind + shadcn/ui setup | Client boots to a blank themed shell | `feat(client): frontend foundation` |
| Express app skeleton with layered folders | `server/{controllers,routes,services,models,middleware,config,prompts,utils}` | `feat(server): backend foundation` |
| Environment config | `.env.example`, `server/config/index.js` reading `GEMINI_API_KEY`, `MONGODB_URI`, `CLIENT_ORIGIN` | `chore: environment configuration` |
| Design tokens wired into Tailwind config | Dark theme palette from 02_SYSTEM_ARCHITECTURE.md §8.3 available as Tailwind theme extension | `feat(client): design system tokens` |

**Exit criteria:** `npm run dev` boots client and server; client renders a themed empty shell; server responds `200` on a health-check route.

---

### Phase 2 — Backend Core (Data + AI Plumbing)

**Goal:** Database connected, models defined, Gemini service callable, mock auth in place.

| Task | Deliverable | Suggested commit |
|---|---|---|
| MongoDB Atlas connection + Mongoose setup | `server/config/db.js` | `feat(server): mongo integration` |
| Mongoose models for all 4 collections | `server/models/*.js` per 03_DATABASE_AND_APIS.md §2 | `feat(server): data models` |
| Seed script for curriculum + candidate JSON | `server/utils/seed.js` | `feat(server): seed candidate data` |
| `geminiService` (schema validation + retry + fallback) | `server/services/geminiService.js` per 02_SYSTEM_ARCHITECTURE.md §7.4 | `feat(server): gemini service with resilience` |
| Mock auth middleware | `server/middleware/mockAuth.js` | `feat(server): mock authentication` |
| Validation + error-handling middleware | `server/middleware/validate.js`, `server/middleware/errorHandler.js` | `feat(server): validation and error handling` |
| Rate limiting middleware | `server/middleware/rateLimit.js` | `feat(server): rate limiting` |

**Exit criteria:** DB connects, seed data loads, a manual `geminiService.testCall()` returns validated JSON, mock-auth-gated route returns `401` when unauthenticated.

---

### Phase 3 — Adaptive Interview Engine (the core AI product)

**Goal:** All 8 modules from 01_PROJECT_REQUIREMENTS.md §6 implemented and wired through `interviewService`.

| Task | Deliverable | Suggested commit |
|---|---|---|
| Prompt files for each AI module | `server/prompts/{planner,questionGenerator,evaluator,followUp,report}.js` | `feat(ai): dedicated module prompts` |
| Planner service + `POST /interview/start` | Per 03_DATABASE_AND_APIS.md §3.1 | `feat(ai): interview planner module` |
| Memory service (session + history read/write) | `server/services/memoryService.js` | `feat(server): interview memory engine` |
| Question Generator service + `POST /interview/question` | Per §3.2 | `feat(ai): adaptive question generator` |
| Evaluator service | Scoring logic per §2.3 schema | `feat(ai): answer evaluation engine` |
| Follow-up service | Decision + generation per FR-5.1/5.2 | `feat(ai): follow-up generator` |
| `POST /interview/answer` full orchestration | Wires Evaluator → Follow-up → next Question per 02_SYSTEM_ARCHITECTURE.md §4 | `feat(server): interview answer orchestration` |
| Progress Tracker (derived metrics) | `server/services/progressService.js` | `feat(server): live progress tracking` |
| Report Generator + Recommendation Engine | `POST` internal, `GET /interview/report/:sessionId` | `feat(ai): report generation and hiring recommendation` |

**Exit criteria:** A full interview can be driven end-to-end via API calls alone (e.g., through Postman/curl script), producing a persisted report with a recommendation, satisfying AC-1 through AC-6 in 01_PROJECT_REQUIREMENTS.md §13.

---

### Phase 4 — Frontend Experience

**Goal:** Full enterprise UI over the Phase 3 APIs.

| Task | Deliverable | Suggested commit |
|---|---|---|
| API client layer | `client/src/services/*.js` (one per resource) | `feat(client): api client layer` |
| Landing + mock login | `client/src/pages/Landing.jsx` | `feat(client): landing page` |
| Candidate Selection page | `client/src/pages/CandidateSelection.jsx` | `feat(client): candidate selection` |
| Dashboard shell (sidebar, top nav, cards) | `client/src/pages/Dashboard.jsx` + components | `feat(client): dashboard shell` |
| Live progress widgets + timeline | Recharts-based components | `feat(client): live progress widgets` |
| Interview Panel (question/answer/follow-up UI) | `client/src/pages/Interview.jsx` | `feat(client): adaptive interview panel` |
| Skill radar + analytics charts | `client/src/components/SkillRadar.jsx`, cohort charts | `feat(client): analytics visualizations` |
| Final Report + Recommendation screen | `client/src/pages/Report.jsx` | `feat(client): final report screen` |
| Framer Motion polish pass | Transitions, skeleton loaders, hover elevation | `feat(client): motion and micro-interactions` |
| Responsive pass | Tablet/mobile breakpoints | `feat(client): responsive layout` |

**Exit criteria:** Full Demo Flow (01_PROJECT_REQUIREMENTS.md §10) is click-through-able in the browser against the live backend.

---

### Phase 5 — Optimization, Deployment & Docs

**Goal:** Production-deployable, documented, judge-ready.

| Task | Deliverable | Suggested commit |
|---|---|---|
| Deploy backend to Railway | Live API URL | `chore: deploy backend to railway` |
| Deploy frontend to Vercel | Live app URL, `CLIENT_ORIGIN`/CORS wired | `chore: deploy frontend to vercel` |
| MongoDB Atlas production cluster + network access | Connection verified from Railway | `chore: configure production database` |
| README.md finalize | Setup, architecture summary, demo instructions | `docs: finalize readme` |
| PROMPTS.md finalize | All AI module prompts documented (source of truth mirrors `server/prompts/`) | `docs: finalize prompts documentation` |
| Bug fixes from end-to-end pass | — | `fix: end-to-end polish` |
| Final responsive/QA pass | — | `fix: responsive and cross-browser polish` |

**Exit criteria:** Fresh clone + documented setup steps → running app in under 10 minutes; deployed URLs functional; Demo Flow works on the deployed instance.

## 4. Git Strategy Summary

Matches 04's phase table commit messages above; aim for the following approximate distribution across 20–40 total commits:

- Phase 1: 4–6 commits
- Phase 2: 6–8 commits
- Phase 3: 8–10 commits (the core AI engineering — most heavily reviewed by judges)
- Phase 4: 8–10 commits
- Phase 5: 6–8 commits

Conventional commit prefixes (`feat`, `fix`, `chore`, `docs`) used throughout for judge readability.

## 5. Risk Register

| Risk | Mitigation |
|---|---|
| Gemini output doesn't match schema | `geminiService` retry + deterministic fallback (02_SYSTEM_ARCHITECTURE.md §7.4) |
| Interview runs too long for a demo | Configurable max topics / max follow-up depth (default caps in Planner output) |
| Judges can't see "adaptivity" in a short demo | Seed one candidate profile specifically designed to show a visible difficulty jump within 2–3 questions |
| Time pressure causes schema drift between docs and code | 03_DATABASE_AND_APIS.md is treated as the single schema source of truth; any code-side change must be reflected there same-commit |
| Report feels like "just a score" | Report Generator prompt (05_ANTIGRAVITY_PROMPTS.md) explicitly forbids a bare numeric-only output, enforced by schema |

## 6. Definition of Done (project-level)

- All Section 13 acceptance criteria in 01_PROJECT_REQUIREMENTS.md pass.
- All endpoints in 03_DATABASE_AND_APIS.md §3 implemented and manually verified.
- Deployed, publicly reachable frontend + backend.
- README + PROMPTS.md complete and accurate to the shipped code.
- Demo Flow walkthrough completes without manual intervention or console errors.
