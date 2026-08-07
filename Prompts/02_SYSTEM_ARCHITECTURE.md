# 02_SYSTEM_ARCHITECTURE.md
# Enterprise AI Interview Operating System — System Architecture

**Related documents:** 01_PROJECT_REQUIREMENTS.md, 03_DATABASE_AND_APIS.md, 04_IMPLEMENTATION_PLAN.md, 05_ANTIGRAVITY_PROMPTS.md

---

## 1. Architectural Principles

1. **Separate reasoning from orchestration.** Gemini is a component the system calls, not the system itself. Every AI module has a narrow, single-responsibility prompt and a strict output schema.
2. **Memory is the spine.** No module reasons from the raw transcript alone; every module reads/writes through the Interview Memory service.
3. **Plan before you ask.** The Planner runs once, before question 1, and produces a strategy object that constrains (but does not fully determine) subsequent modules.
4. **Fail closed on AI output.** Any Gemini response that fails schema validation is retried once, then falls back to a deterministic default (see §7.4) rather than corrupting state.
5. **Feature-based, layered code organization.** Controllers → Services → Models, with AI orchestration isolated in its own service layer.

## 2. High-Level System Diagram

```
                         ┌─────────────────────────┐
                         │      React Frontend       │
                         │  (Vite, Tailwind, shadcn) │
                         └────────────┬──────────────┘
                                      │ REST (JSON)
                                      ▼
                         ┌─────────────────────────┐
                         │     Express REST API      │
                         │  Controllers → Routes      │
                         └────────────┬──────────────┘
                                      ▼
                         ┌─────────────────────────┐
                         │     Interview Service      │
                         │ (orchestrates all modules) │
                         └──┬───────┬───────┬────────┘
                            │       │       │
              ┌─────────────┘       │       └─────────────┐
              ▼                     ▼                      ▼
    ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
    │  Gemini Service    │  │  Memory Service   │  │  Report Service   │
    │ (AI module calls)  │  │ (read/write state) │  │ (final synthesis) │
    └────────┬───────────┘  └─────────┬──────────┘  └─────────┬─────────┘
             │                        │                        │
             ▼                        ▼                        ▼
     ┌───────────────┐        ┌───────────────┐        ┌───────────────┐
     │  Gemini API     │        │  MongoDB Atlas  │        │  MongoDB Atlas  │
     │ (Planner, QGen, │        │ (sessions,      │        │ (reports)       │
     │  Evaluator,     │        │  history,       │        │                 │
     │  Follow-up)     │        │  candidates)    │        │                 │
     └───────────────┘        └───────────────┘        └───────────────┘
```

## 3. Module Responsibility Map

| Module | Input | Output | Calls Gemini? |
|---|---|---|---|
| Interview Planner | Candidate profile (curriculum completion, skipped topics, weak/strong history) | Interview Plan: ordered topic list, per-topic starting difficulty, prerequisite notes | Yes |
| Question Generator | Current topic, difficulty, previous questions, weak concepts, previous answer | Next question (text + expected concept tags) | Yes |
| Answer Evaluator | Question, candidate answer, expected concepts | correctness, partial_correctness, missing_concepts[], communication_quality, difficulty_signal | Yes |
| Follow-up Generator | Evaluator output (missing_concepts), current question context | follow_up_question or null | Yes |
| Interview Memory | All of the above, as they're produced | Persisted session state (single source of truth) | No |
| Progress Tracker | Interview Memory | Derived metrics: coverage %, avg confidence, topics covered, est. remaining time | No |
| Report Generator | Full Interview Memory + all evaluations | Structured report (strengths, gaps, communication, system design, narrative) | Yes |
| Hiring Recommendation Engine | Report Generator output | Recommendation enum + supporting evidence | No (rubric-based, deterministic) |

## 4. Request-Level Data Flow (single question cycle)

```
Candidate submits answer
        ↓
POST /api/interview/answer
        ↓
Interview Service loads session from Memory
        ↓
Answer Evaluator (Gemini) scores the answer
        ↓
Memory Service persists evaluation
        ↓
Follow-up Generator checks missing_concepts
        │
        ├─ if gap exists → generate follow-up → return to candidate
        └─ if no gap → Planner-guided Question Generator produces next
           topic's question, using updated difficulty from evaluation
        ↓
Progress Tracker recomputes derived dashboard metrics
        ↓
Response returned to frontend (question OR follow-up + live metrics)
```

## 5. AI Module Isolation (why five-plus prompts, not one)

Each AI module is invoked as an independent Gemini call with:
- A dedicated system prompt (stored in `server/prompts/`, see 05_ANTIGRAVITY_PROMPTS.md).
- A strict JSON output schema enforced at the service layer.
- No knowledge of modules it doesn't need (e.g., the Question Generator never sees report-generation instructions).

This enables independent testing, independent prompt iteration, and prevents prompt bloat/hallucination that occurs when one giant prompt is asked to plan, ask, evaluate, and report simultaneously.

## 6. Technology Stack

### Frontend
- React (Vite), JavaScript
- TailwindCSS, shadcn/ui component primitives
- Framer Motion (200–300ms transitions, micro-interactions, skeleton loaders, hover elevation)
- React Router
- Recharts (skill radar, timeline, progress charts)

### Backend
- Node.js, Express.js
- Layered structure: Controllers → Services → Models, plus Middleware, Config, Prompts, Utils

### Database
- MongoDB Atlas, Mongoose ODM
- Collections: `candidates`, `interviewSessions`, `interviewHistory`, `reports` (full schemas in 03_DATABASE_AND_APIS.md)

### AI
- Gemini API, called exclusively through the Gemini Service — no direct Gemini calls from controllers.

### Deployment
- Frontend → Vercel
- Backend → Railway
- Database → MongoDB Atlas

## 7. Backend Layering Detail

### 7.1 Controllers
Thin. Parse/validate request, call the relevant service, map service result to HTTP response. No business logic.

### 7.2 Services
- `interviewService` — orchestrates the full question cycle described in §4.
- `plannerService`, `questionService`, `evaluationService`, `followUpService`, `reportService`, `recommendationService` — one per AI module (or deterministic engine).
- `geminiService` — the only module allowed to call the Gemini API. Owns prompt assembly, schema validation, retry logic.
- `memoryService` — the only module allowed to read/write `interviewSessions` / `interviewHistory` documents.

### 7.3 Repository Layer
Where appropriate (candidates, reports), a thin repository wraps Mongoose models to keep services persistence-agnostic and testable.

### 7.4 Error Handling & Resilience
- Centralized Express error-handling middleware; all errors return a standard envelope (see 03_DATABASE_AND_APIS.md §6).
- `geminiService` retries a malformed/schema-invalid response exactly once with a corrective re-prompt; on second failure it returns a deterministic fallback object (e.g., neutral difficulty, generic next question from a static bank) and logs a `degraded_mode` event — the interview must never hard-fail because of an AI hiccup.
- Rate limiting middleware on all `/api/interview/*` routes.
- Request validation middleware (schema-based) ahead of every controller.

### 7.5 Logging & Observability
Structured JSON logs per AI module invocation: `{ module, sessionId, latencyMs, success, retried }`. No candidate answer content logged at `info` level (privacy-conscious default); full payload only at `debug` level.

## 8. Frontend Architecture

### 8.1 Folder Structure
```
client/
  src/
    components/     # shared UI primitives (cards, charts, badges)
    pages/           # Landing, CandidateSelection, Dashboard, Interview, Report
    services/        # API client wrappers (one per backend resource)
    hooks/           # useInterviewSession, useLiveMetrics, etc.
    utils/           # formatting, difficulty-label mapping, etc.
    assets/
server/
  controllers/
  routes/
  services/
  models/
  middleware/
  config/
  prompts/
  utils/
```

### 8.2 Key Screens → Components
- **Dashboard**: Sidebar, Top Navigation, Analytics Cards, Timeline, Interview Panel, Progress Widgets, Skill Radar Chart.
- **Interview Panel**: question display, answer input, live confidence/difficulty indicator, follow-up indicator (visually distinct from a primary question).
- **Report**: strengths/gaps two-column layout, communication + system-design rating badges, recommendation banner with supporting evidence.

### 8.3 Design System

| Token | Value |
|---|---|
| Theme | Dark Premium SaaS |
| Background | `#0B1020` |
| Surface | `#141B34` |
| Primary | `#4F7DFF` |
| Success | `#22C55E` |
| Warning | `#F59E0B` |
| Danger | `#EF4444` |
| Text Primary | `#FFFFFF` |
| Text Secondary | `#94A3B8` |
| Heading font | Plus Jakarta Sans (fallback Sora) |
| Body font | Inter |
| Code font | JetBrains Mono |

Visual language: large rounded cards, soft shadows, glassmorphism, blue accent glows, consistent spacing, enterprise dashboard density. The reference dashboard image is inspiration only — layout must be original. Responsive: desktop-first, then tablet, then mobile.

## 9. Engineering Standards

- SOLID principles across services.
- Feature-based organization (not type-only dumping grounds).
- Reusable, composable React components; no page-level component exceeds a few hundred lines before extraction.
- Service Layer pattern on the backend (§7.2); Repository pattern where persistence logic would otherwise leak into services (§7.3).
- Environment configuration via `.env` + `config/` module, never hardcoded secrets/keys.
- Validation on every mutating endpoint (see 03_DATABASE_AND_APIS.md §4 for schema-level detail).

## 10. Cross-Cutting Concerns Summary

| Concern | Mechanism |
|---|---|
| Validation | Request-schema middleware (e.g., Zod/Joi) on every POST/PUT |
| Rate limiting | Per-IP + per-session limiter on `/api/interview/*` |
| Error handling | Centralized error middleware, standard response envelope |
| Logging | Structured JSON logs, module-tagged |
| AI resilience | Schema validation → 1 retry → deterministic fallback |
| Security | Mock auth middleware gate on all non-public routes |
| Config | `.env` + `server/config/` |

## 11. Deployment Topology

```
Vercel (client) ──HTTPS──▶ Railway (server) ──TLS──▶ MongoDB Atlas
                                   │
                                   ▼
                              Gemini API
```

CORS restricted to the deployed Vercel origin in production; permissive in local dev. Environment variables (`GEMINI_API_KEY`, `MONGODB_URI`, `CLIENT_ORIGIN`) injected via Railway/Vercel project settings, never committed.
