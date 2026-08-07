# 05_ANTIGRAVITY_PROMPTS.md
# Enterprise AI Interview Operating System — Antigravity Execution Prompts

**Related documents:** 01_PROJECT_REQUIREMENTS.md, 02_SYSTEM_ARCHITECTURE.md, 03_DATABASE_AND_APIS.md, 04_IMPLEMENTATION_PLAN.md

---

## 1. How to Use This Document

This document contains two kinds of prompts:

- **Part A — Antigravity Build Prompts**: one prompt per phase from 04_IMPLEMENTATION_PLAN.md, to be given to the coding AI (Antigravity) in order. Each prompt references the other four documents as its spec so Antigravity never has to guess architecture, schema, or requirements.
- **Part B — Application Gemini Prompts**: the actual system prompts the *product itself* uses at runtime for each AI module (Planner, Question Generator, Evaluator, Follow-up, Report Generator). These are the canonical source for `server/prompts/*.js` and should be mirrored verbatim into `PROMPTS.md` per the hackathon compliance requirement (01_PROJECT_REQUIREMENTS.md §11).

Feed Part A prompts to Antigravity **one phase at a time**, only advancing once the previous phase's exit criteria (04_IMPLEMENTATION_PLAN.md) are met.

---

## Part A — Antigravity Build Prompts

### Phase 1 Prompt — Project Setup & Foundation

```
You are building the foundation for an Enterprise AI Interview Operating System —
not a chatbot. Read 01_PROJECT_REQUIREMENTS.md, 02_SYSTEM_ARCHITECTURE.md, and
04_IMPLEMENTATION_PLAN.md (Phase 1 section) before writing any code.

Task:
1. Scaffold a monorepo with client/ (React + Vite + TailwindCSS + shadcn/ui) and
   server/ (Node.js + Express) following the folder structure in
   02_SYSTEM_ARCHITECTURE.md §8.1 and §7.
2. Configure Tailwind with the exact design tokens in 02_SYSTEM_ARCHITECTURE.md §8.3
   (dark premium SaaS theme — background #0B1020, surface #141B34, primary #4F7DFF,
   success #22C55E, warning #F59E0B, danger #EF4444, text primary #FFFFFF,
   text secondary #94A3B8; heading font Plus Jakarta Sans/Sora, body Inter, code
   JetBrains Mono).
3. Set up server/config/index.js reading GEMINI_API_KEY, MONGODB_URI, CLIENT_ORIGIN
   from environment variables, with a .env.example committed (never a real key).
4. Add a minimal health-check route (GET /api/health) returning the standard
   response envelope from 03_DATABASE_AND_APIS.md §6.
5. Commit in small, meaningful increments per the commit table in
   04_IMPLEMENTATION_PLAN.md Phase 1 (do not squash into one commit).

Do not implement any AI logic, database models, or interview features yet —
this phase is scaffolding only. Exit criteria: both client and server boot with
`npm run dev`, client renders a themed empty shell, /api/health returns 200.
```

### Phase 2 Prompt — Backend Core (Data + AI Plumbing)

```
Continue the Enterprise AI Interview Operating System build. Read
03_DATABASE_AND_APIS.md §2 (schemas) and 02_SYSTEM_ARCHITECTURE.md §7
(layering, resilience) before writing code.

Task:
1. Connect Mongoose to MongoDB Atlas via server/config/db.js.
2. Implement Mongoose models for candidates, interviewSessions,
   interviewHistory, and reports EXACTLY per the schemas in
   03_DATABASE_AND_APIS.md §2, including the specified indexes.
3. Write a seed script (server/utils/seed.js) that loads the supplied
   curriculum JSON and candidate JSON into the candidates collection,
   falling back to a sensible default profile if data is missing
   (01_PROJECT_REQUIREMENTS.md §9).
4. Implement server/services/geminiService.js as the ONLY module allowed to
   call the Gemini API. It must: assemble prompts, call Gemini, validate the
   response against a strict JSON schema per module, retry once on schema
   failure with a corrective re-prompt, and fall back to a deterministic
   default on a second failure — logging a degraded_mode event
   (02_SYSTEM_ARCHITECTURE.md §7.4).
5. Implement mock authentication middleware (no real identity provider —
   01_PROJECT_REQUIREMENTS.md §5.2) gating all non-public routes.
6. Implement request-validation middleware, centralized error-handling
   middleware (standard envelope, status codes per 03_DATABASE_AND_APIS.md §6),
   and rate limiting on /api/interview/* routes.

Do not implement interview business logic yet — this phase is data + AI
plumbing only. Exit criteria: DB connects and seeds successfully, a manual
test call through geminiService returns schema-validated JSON, an
unauthenticated request to a gated route returns 401.
```

### Phase 3 Prompt — Adaptive Interview Engine

```
This is the core of the product. Read 01_PROJECT_REQUIREMENTS.md §6-§7,
02_SYSTEM_ARCHITECTURE.md §3-§5, and 03_DATABASE_AND_APIS.md §3 in full
before writing code. This phase is what distinguishes this system from a
chatbot — treat each module as an independently testable service, never as
one combined prompt.

Task:
1. Create server/prompts/{planner,questionGenerator,evaluator,followUp,report}.js
   using the EXACT prompt text from 05_ANTIGRAVITY_PROMPTS.md Part B of this
   document. Do not merge them into a single prompt.
2. Implement plannerService + POST /api/interview/start exactly per
   03_DATABASE_AND_APIS.md §3.1: load candidate profile, call the Planner
   module, persist a new interviewSessions document with status
   "in_progress".
3. Implement memoryService as the ONLY module allowed to read/write
   interviewSessions and interviewHistory documents. All other services go
   through it.
4. Implement questionService + POST /api/interview/question per §3.2,
   generating a question from current topic, difficulty, previous questions,
   weak concepts, and previous answer — never repeating an already-asked
   question (FR-4.3).
5. Implement evaluationService scoring every answer for correctness,
   partial correctness, missing concepts, communication quality, and a
   difficulty-adjustment signal, per the interviewHistory.evaluation schema
   in 03_DATABASE_AND_APIS.md §2.3.
6. Implement followUpService: if evaluator output contains missingConcepts,
   generate exactly one targeted follow-up question referencing the gap,
   bounded by a configurable max follow-up depth (default 2) per FR-5.2.
7. Implement POST /api/interview/answer to orchestrate the full cycle exactly
   as described in 02_SYSTEM_ARCHITECTURE.md §4: evaluate → persist →
   follow-up decision → next question or topic advance → return updated
   liveMetrics, matching the response shape in 03_DATABASE_AND_APIS.md §3.3.
8. Implement progressService deriving coveragePercent, averageConfidence,
   topicsCovered, and estimatedRemainingMinutes from Interview Memory
   (no separate AI call — deterministic derivation).
9. Implement reportService + GET /api/interview/report/:sessionId per §3.4,
   synthesizing the full session memory and all evaluations into the report
   schema in §2.4. The report must NEVER be a bare numeric score — it must
   contain categorical technicalStrengths, needsImprovement, communication,
   systemDesign, and a narrativeSummary (FR-7.1).
10. Implement recommendationService applying the deterministic rubric in
    03_DATABASE_AND_APIS.md §5 — this is NOT a Gemini call. Every
    recommendation must include at least one supportingStrengths entry and,
    when the label isn't strong_proceed, at least one supportingGaps entry.

Exit criteria: a full interview can be driven end-to-end via direct API calls
(no UI needed yet) and produces a persisted report + recommendation. Verify
against acceptance criteria AC-1 through AC-6 in 01_PROJECT_REQUIREMENTS.md §13
before proceeding to Phase 4.
```

### Phase 4 Prompt — Frontend Experience

```
Build the enterprise frontend over the Phase 3 APIs. Read
01_PROJECT_REQUIREMENTS.md §7 (user journey) and 02_SYSTEM_ARCHITECTURE.md §8
(frontend architecture, design system) before writing code. This is an
enterprise analytics dashboard and interview control center — it must NOT
resemble a messaging/chat app.

Task:
1. Build client/src/services/*.js — one API client wrapper per backend
   resource (candidates, interview, reports, analytics), matching the
   endpoints and response shapes in 03_DATABASE_AND_APIS.md §3.
2. Build the Landing page communicating the product as an enterprise
   interview platform, with mock login entry.
3. Build the Candidate Selection page listing candidates with a curriculum
   completion snapshot, supporting both "start new" and "resume/view past"
   sessions.
4. Build the Dashboard shell: sidebar, top navigation, analytics cards,
   timeline, interview panel entry point, and progress widgets — showing
   current interview status, coverage, progress, weak/strong areas,
   questions asked, average confidence, topics covered, timeline, interview
   status, and estimated remaining time (01_PROJECT_REQUIREMENTS.md §7.3).
5. Build the Interview Panel: question display, answer input, a visually
   distinct follow-up indicator (a follow-up must look different from a
   fresh topic question), and a live difficulty/confidence indicator that
   visibly updates after each submitted answer.
6. Build the Skill Radar and any cohort-level analytics charts with
   Recharts.
7. Build the Final Report screen: two-column strengths/gaps layout,
   communication and system-design rating badges, and a recommendation
   banner that surfaces the supportingStrengths/supportingGaps evidence
   (not just the bare label).
8. Apply Framer Motion for 200-300ms transitions, skeleton loaders while
   awaiting AI responses, and hover elevation on cards.
9. Apply the exact design tokens from 02_SYSTEM_ARCHITECTURE.md §8.3
   throughout — do not introduce new colors ad hoc.
10. Pass a responsive review at desktop, tablet, and mobile breakpoints,
    desktop-first.

Exit criteria: the full Demo Flow in 01_PROJECT_REQUIREMENTS.md §10 (Landing
→ Candidate Selection → Dashboard → Interview → Adaptive Question →
Follow-up → Live Evaluation → Final Report → Hiring Recommendation →
Analytics) is click-through-able against the live backend with no console
errors.
```

### Phase 5 Prompt — Optimization, Deployment & Docs

```
Finalize the Enterprise AI Interview Operating System for delivery. Read
04_IMPLEMENTATION_PLAN.md Phase 5 and 01_PROJECT_REQUIREMENTS.md §11-§12
before starting.

Task:
1. Deploy the backend to Railway and the frontend to Vercel, configuring
   CORS to the deployed Vercel origin (02_SYSTEM_ARCHITECTURE.md §11).
2. Configure the production MongoDB Atlas cluster and verify connectivity
   from Railway.
3. Write/finalize README.md: setup instructions, architecture summary
   (link to 02_SYSTEM_ARCHITECTURE.md), and demo instructions matching the
   Demo Flow in 01_PROJECT_REQUIREMENTS.md §10.
4. Write/finalize PROMPTS.md mirroring Part B of this document exactly, so
   it stays in sync with server/prompts/*.js.
5. Run the full Demo Flow end-to-end on the deployed instance and fix any
   bugs found; do not defer fixes to a final giant commit — commit each fix
   separately with a `fix:` prefix.
6. Complete a final responsive/cross-browser QA pass.

Exit criteria: fresh clone + README steps produce a running app in under 10
minutes; deployed URLs are functional; the Demo Flow completes on the
deployed instance without manual intervention.
```

---

## Part B — Application Gemini Prompts (canonical source for server/prompts/*.js and PROMPTS.md)

> Each prompt below must be sent as an isolated Gemini call by `geminiService`. Every prompt ends with an explicit output-schema instruction; `geminiService` must reject and retry any response that isn't valid JSON matching that schema.

### B.1 Planner Prompt (`server/prompts/planner.js`)

```
SYSTEM:
You are a senior technical interviewer preparing for an interview before it
begins. You will be given a candidate's curriculum completion profile. You do
not ask questions yet — you produce an interview strategy.

Reasoning steps to follow internally:
1. Identify which topics the candidate completed, skipped, or is weak in.
2. Identify prerequisite relationships (e.g., Vector Databases assumes
   Embeddings) and flag when a prerequisite is not confirmed strong.
3. Order topics so that: skipped/weak topics are surfaced (not hidden),
   foundational/prerequisite topics come before dependent ones, and the
   sequence still allows a natural interview narrative.
4. Assign a starting difficulty (easy/medium/hard) per topic based on the
   candidate's signal for that topic.

INPUT (JSON): candidate profile — completedDays, skippedDays, topicStatus[],
historicalSignals.{strongTopics, weakTopics}.

OUTPUT (JSON only, no prose, no markdown fences):
{
  "topicOrder": string[],
  "startingDifficulty": "easy" | "medium" | "hard",
  "perTopicDifficulty": [{ "topic": string, "difficulty": "easy"|"medium"|"hard" }],
  "prerequisiteNotes": string[]
}
```

### B.2 Question Generator Prompt (`server/prompts/questionGenerator.js`)

```
SYSTEM:
You are a senior technical interviewer asking the next question in a live
interview. You never ask a question already in the previousQuestions list.
You calibrate question depth to the given difficulty level, and you subtly
target the given weakConcepts when the topic allows it, without making the
question feel like a trap.

INPUT (JSON): topic, difficulty, previousQuestions: string[], weakConcepts:
string[], previousAnswer (nullable string).

OUTPUT (JSON only):
{
  "questionText": string,
  "expectedConcepts": string[]
}
```

### B.3 Answer Evaluator Prompt (`server/prompts/evaluator.js`)

```
SYSTEM:
You are a senior technical interviewer evaluating a candidate's spoken/typed
answer immediately after they give it. Be fair but rigorous: partial credit
is expected and normal. Identify concretely which expected concepts were
present, missing, or misunderstood. Assess communication quality
independently of correctness — a candidate can be technically right but
explain poorly, or vice versa. Recommend a difficulty signal for the next
question based on how strong this answer was.

INPUT (JSON): questionText, expectedConcepts: string[], answerText.

OUTPUT (JSON only):
{
  "correctness": "correct" | "partially_correct" | "incorrect",
  "missingConcepts": string[],
  "communicationQuality": "strong" | "moderate" | "weak",
  "difficultySignal": "increase" | "hold" | "decrease",
  "reasoning": string
}
```

### B.4 Follow-up Generator Prompt (`server/prompts/followUp.js`)

```
SYSTEM:
You are a senior technical interviewer deciding whether to probe deeper
before moving on, the way a human interviewer does when an answer is
incomplete. Only generate a follow-up if missingConcepts is non-empty and at
least one of them is a substantive gap (not a trivial phrasing omission). The
follow-up must reference the specific missing concept directly and stay
within the same topic.

INPUT (JSON): questionText, answerText, missingConcepts: string[],
currentFollowUpDepth (int), maxFollowUpDepth (int).

OUTPUT (JSON only):
{
  "shouldFollowUp": boolean,
  "followUpQuestion": string | null
}

If currentFollowUpDepth >= maxFollowUpDepth, shouldFollowUp must be false
regardless of missingConcepts.
```

### B.5 Report Generator Prompt (`server/prompts/report.js`)

```
SYSTEM:
You are a senior technical interviewer writing a structured hiring report
immediately after an interview, the way you would for a hiring committee.
You NEVER output a bare numeric score as the primary output. You synthesize
across the entire session memory and all per-answer evaluations, not just the
final answer.

INPUT (JSON): sessionMemory (topicsCovered, mistakes, strongAreas,
weakAreas, confidenceHistory, communicationSignals, skippedConcepts), all
turn evaluations from interviewHistory.

OUTPUT (JSON only):
{
  "technicalStrengths": string[],
  "needsImprovement": string[],
  "communication": "strong" | "moderate" | "weak",
  "systemDesign": "strong" | "moderate" | "weak" | "not_assessed",
  "narrativeSummary": string,
  "skillRadar": [{ "skill": string, "score": number }]
}

Note: recommendation.label and its supporting evidence are computed
deterministically downstream by recommendationService per the rubric in
03_DATABASE_AND_APIS.md §5 — do not generate a recommendation label here.
```

### B.6 Safety / Output-Schema Guardrail (applied by `geminiService` to every call above)

```
SYSTEM (appended to every module prompt):
Respond with strictly valid JSON matching the schema given. No markdown code
fences, no explanatory prose before or after the JSON, no trailing commas.
If you cannot confidently produce a field, use a reasonable empty value
(empty array/string) rather than omitting the field. Do not include any
content unrelated to a professional technical interview.
```

---

## 2. Maintenance Note

`server/prompts/*.js` is the executable source of truth at runtime; this document and `PROMPTS.md` must be updated in the same commit any time a prompt changes, per the hackathon compliance requirement in 01_PROJECT_REQUIREMENTS.md §11.
