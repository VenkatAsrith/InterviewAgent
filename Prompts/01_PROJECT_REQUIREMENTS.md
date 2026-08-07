# 01_PROJECT_REQUIREMENTS.md
# Enterprise AI Interview Operating System — Project Requirements

**Document owner:** Principal Software Architect / Product Manager
**Status:** Approved for implementation
**Related documents:** 02_SYSTEM_ARCHITECTURE.md, 03_DATABASE_AND_APIS.md, 04_IMPLEMENTATION_PLAN.md, 05_ANTIGRAVITY_PROMPTS.md

---

## 1. Purpose

This document defines *what* we are building and *why*. It is the source of truth for scope, personas, functional requirements, non-functional requirements, and acceptance criteria. Every downstream document (architecture, database/API, implementation plan, build prompts) must trace back to a requirement defined here.

## 2. Product Statement

> **Do not build an AI chatbot. Build an Enterprise AI Interview Operating System that happens to use conversational AI as one of its capabilities.**

The system conducts adaptive, context-aware technical interviews on behalf of a hiring organization. It plans an interview based on a candidate's learning history, asks questions that adapt in real time to the candidate's answers, probes weak explanations with follow-ups, maintains a structured memory of the entire session, evaluates every answer, and produces a recruiter-grade report with a hiring recommendation — all surfaced through an enterprise analytics dashboard, not a chat window.

## 3. Problem Statement

Organizations that run large technical cohorts (bootcamps, internal upskilling programs, mass engineering hiring) cannot scale 1:1 human interviews. Naive chatbot-based "AI interviewers" fail because they:

- Ask static or randomly-ordered questions with no awareness of what the candidate already studied, skipped, or struggled with.
- Cannot probe a shallow answer the way a human interviewer would.
- Produce a single numeric score instead of a structured, defensible hiring signal.
- Present a chat transcript instead of decision-support analytics.

## 4. Target Users / Personas

| Persona | Goal | Primary Surface |
|---|---|---|
| **Candidate** | Complete an adaptive interview that fairly reflects their actual knowledge and gives them a chance to explain their reasoning | Interview Panel |
| **Recruiter / Engineering Manager** | Review candidate performance quickly, trust the recommendation, drill into evidence | Analytics Dashboard, Final Report |
| **Program Administrator** | Configure curricula, monitor interview health across a cohort, ensure system integrity | Dashboard (cohort view) |
| **Hackathon Judge** (context-specific) | Assess AI engineering quality, adaptivity, and production readiness within ~5 minutes | Demo Flow (Section 10) |

## 5. Scope

### 5.1 In Scope
- Candidate profile ingestion (curriculum completion, skipped topics, historical weak/strong areas) from supplied JSON.
- Interview planning based on candidate profile (topic order, starting difficulty, prerequisite awareness).
- Adaptive question generation grounded in current topic, difficulty, prior questions, and prior answers.
- Real-time answer evaluation (correctness, partial credit, missing concepts, communication quality).
- Follow-up question generation when an answer is incomplete or ambiguous.
- Persistent interview memory across the full session (and optionally across sessions for a candidate).
- Progress tracking during the live interview.
- Recruiter-style structured final report (strengths, gaps, communication, system design rating, recommendation).
- Hiring recommendation classification (e.g., Strong Proceed / Proceed / Borderline / Do Not Proceed).
- Enterprise analytics dashboard (cohort + single-candidate views).
- Mock authentication (no production-grade auth/identity provider required for hackathon scope).
- REST API backing all of the above.

### 5.2 Out of Scope (explicitly excluded from this build)
- Real production authentication/SSO, payments, multi-tenant billing.
- Video/audio proctoring or webcam-based integrity checks.
- Live human-in-the-loop interviewer handoff.
- Native mobile apps (responsive web only).
- Fine-tuning or hosting a custom model — Gemini API is used as the reasoning provider for all AI modules.

## 6. Core Modules (functional decomposition)

Each module is a distinct service with a single responsibility (detailed contracts in 02_SYSTEM_ARCHITECTURE.md and 03_DATABASE_AND_APIS.md):

1. **Interview Planner** — builds an interview strategy from the candidate profile before the interview starts.
2. **Question Generator** — produces the next question given topic, difficulty, history, and weak concepts.
3. **Answer Evaluator** — scores and analyzes each answer against expected concepts.
4. **Follow-up Generator** — decides whether to probe deeper and generates the probing question.
5. **Interview Memory** — the durable state store for everything the AI has learned about the candidate during the session.
6. **Progress Tracker** — derives live coverage/progress metrics from memory for the dashboard.
7. **Report Generator** — synthesizes memory + evaluations into a structured recruiter report.
8. **Hiring Recommendation Engine** — applies a rubric to the report to produce a final recommendation label.

## 7. User Journey (functional requirements by screen)

```
Landing → Candidate Selection → Dashboard → Interview →
Adaptive Questions → Follow-up Questions → Live Evaluation →
Final Report → Hiring Recommendation
```

### 7.1 Landing
- FR-1.1: Display product positioning as an enterprise interview platform (not a chat app).
- FR-1.2: Entry point into mock authentication.

### 7.2 Candidate Selection
- FR-2.1: List available candidates (from supplied candidate JSON / seeded DB) with curriculum completion snapshot.
- FR-2.2: Allow starting a new interview session or resuming/viewing a past one.

### 7.3 Dashboard
- FR-3.1: Show current interview status, coverage, progress, weak/strong areas, questions asked, average confidence, topics covered, timeline, and estimated remaining time (see Section 10 of the master prompt — this is a control center, not a chat log).
- FR-3.2: Support both a single-candidate view and a cohort-level analytics view.

### 7.4 Interview (Adaptive)
- FR-4.1: Before the first question, the Planner must generate an interview plan (topic order, difficulty curve) from the candidate profile.
- FR-4.2: Each question must be generated using: current topic, difficulty, previous questions, weak concepts, previous answer.
- FR-4.3: The system must never repeat a question already asked in the session.
- FR-4.4: Difficulty must adapt based on evaluator output (increase on strong answers, hold/decrease on weak ones).

### 7.5 Follow-up
- FR-5.1: After each answer, the Evaluator's output must be checked for missing concepts; if present, the Follow-up Generator produces one targeted probing question before moving to the next topic.
- FR-5.2: Follow-up depth is bounded (max N follow-ups per question, configurable, default 2) to keep interview length predictable.

### 7.6 Live Evaluation
- FR-6.1: Every answer must be evaluated for: correctness, partial correctness, missing concepts, communication quality, and a difficulty-adjustment signal.
- FR-6.2: Evaluation results must be written to Interview Memory immediately (not batched) so the dashboard reflects live state.

### 7.7 Final Report
- FR-7.1: Report must include: Technical Strengths, Needs Improvement, Communication rating, System Design rating, and a Recommendation — not a single numeric score (see master prompt Section "Final Report").
- FR-7.2: Report must be generated from Interview Memory + all Evaluator outputs, not regenerated ad hoc from the raw transcript.

### 7.8 Hiring Recommendation
- FR-8.1: Recommendation must be one of a fixed enum (e.g., `strong_proceed`, `proceed`, `borderline`, `do_not_proceed`) derived by explicit rubric (see 03_DATABASE_AND_APIS.md §5).
- FR-8.2: Recommendation must be explainable — traceable to specific strengths/gaps in the report.

### 7.9 Analytics
- FR-9.1: Skill radar chart per candidate.
- FR-9.2: Cohort-level aggregate views (average confidence, common weak topics, completion funnel).

## 8. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Adaptivity** | No two candidates with different profiles should receive an identical question sequence. |
| **Context Awareness** | Every AI call must include relevant memory context; no AI module operates statelessly. |
| **Modularity** | Each of the 8 core modules must be independently testable via its own prompt/service boundary — no single mega-prompt. |
| **Latency** | Question/evaluation round trip should target < 4s p95 (Gemini call + processing). |
| **Reliability** | All Gemini calls must have schema validation + retry/fallback; malformed AI output must never corrupt Interview Memory. |
| **Security** | Mock auth only, but input validation and rate limiting are still required on all endpoints. |
| **Observability** | Structured logging on every AI module invocation (module name, input summary, latency, success/failure). |
| **Responsiveness** | Desktop-first, must degrade gracefully to tablet and mobile. |
| **Maintainability** | SOLID principles, service-layer separation, feature-based folder structure (see 02_SYSTEM_ARCHITECTURE.md). |

## 9. Data Inputs

- **Curriculum JSON** (supplied): day-by-day topic map, used to determine "completed," "skipped," and prerequisite relationships.
- **Candidate JSON** (supplied): per-candidate completion status, historical weak/strong signals if available.
- Where supplied data is unavailable, the system must fall back to a sensible default profile (all topics "not started," neutral difficulty) rather than failing.

## 10. Demo Flow (Hackathon)

1. Landing Page
2. Candidate Selection
3. Dashboard
4. Interview
5. Adaptive Question
6. Follow-up
7. Live Evaluation
8. Final Report
9. Hiring Recommendation
10. Analytics

This sequence must be demoable end-to-end in under 5 minutes.

## 11. Hackathon Compliance Requirements

- Repository created **after** kickoff (not pre-existing).
- Frequent, meaningful commits — 20–40 total across the build (see 04_IMPLEMENTATION_PLAN.md for the commit cadence). No single giant final commit.
- Maintain living `README.md`, `PROMPTS.md`, architecture docs, and a deployment guide throughout the build, not only at the end.
- Mock authentication only — no real identity provider integration.
- Use the supplied curriculum JSON and candidate JSON wherever available instead of synthetic data.

## 12. Success Criteria

The final application must:

- Feel like a premium enterprise SaaS product, not a chat demo.
- Demonstrably decompose AI reasoning into modular components (Planner, Generator, Evaluator, Follow-up, Report) rather than one prompt.
- Be deployable (Vercel + Railway + MongoDB Atlas) from a clean checkout.
- Be understandable by a judge within 5 minutes via the Demo Flow.
- Visibly show *adaptive* behavior — e.g., a strong answer measurably changes the next question's difficulty within the same demo run.

## 13. Acceptance Criteria (traceable to FRs)

- [ ] AC-1: Given a candidate profile with a skipped topic and a weak topic, the generated Interview Plan places the weak topic earlier and at reduced starting difficulty than an unrelated strong topic (validates FR-4.1).
- [ ] AC-2: Given two consecutive strong evaluations, the next question's difficulty level increases (validates FR-4.4).
- [ ] AC-3: Given an answer missing a key concept (per Evaluator output), a follow-up question referencing that concept is generated before the next topic begins (validates FR-5.1).
- [ ] AC-4: The dashboard reflects a new evaluation within one API round trip with no manual refresh required (validates FR-6.2, FR-3.1).
- [ ] AC-5: The final report contains no bare numeric-only score field as the primary output; it contains categorical strengths/gaps/communication/system-design/recommendation (validates FR-7.1).
- [ ] AC-6: The hiring recommendation enum value is always accompanied by at least one supporting strength and one supporting gap from the report (validates FR-8.2).
