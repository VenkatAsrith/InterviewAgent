# InterviewOS — Workflow & System Architecture Summary

This document provides a comprehensive analysis of the implemented **Enterprise AI Interview Operating System (InterviewOS)**, detailing the milestones achieved, the end-to-end architecture, the state machine lifecycles, and the dynamic cognitive reasoning workflows.

---

## 🚀 1. Milestone Deliverables Summary

Since the inception of this codebase, the application has transitioned from a linear chat-like mock setup into a resilient, production-ready enterprise evaluation system. Below are the key milestones completed:

### Milestone 1: Enterprise Candidate Registry & Scaffolding
*   **Monorepo Structure**: Set up a clean React + Vite frontend and a Node.js + Express backend with Mongoose schemas matching candidate upskilling requirements.
*   **Baseline Data & Seeding**: Created schemas for `Candidate`, `InterviewSession`, `InterviewHistory`, and `Report` with indexes for query optimization. Implemented `server/utils/seed.js` to ingest real candidate records and learning histories.
*   **SaaS UI Styling**: Configured CSS variables, font families (Inter, Sora, JetBrains Mono), and dark premium themes matching the Enterprise cockpit specification.

### Milestone 2: AI Cognition Layer Decoupling
*   **Reasoning Agent Chain**: Decoupled the monolithic Gemini response evaluation into 6 discrete, specialized reasoning modules in `server/prompts/`:
    1.  `intent.js`: Directness classification (e.g., direct attempt, partial attempt, bluffing, misunderstanding).
    2.  `conceptExtractor.js`: Noun scanning to identify exact key terms.
    3.  `gapDetector.js`: Computes semantic deficiencies against target knowledge graphs.
    4.  `communication.js`: Scores depth and clarity.
    5.  `confidence.js`: Analyzes phrase markers and hesitation.
    6.  `evaluator.js` / `interviewService.js`: Adjusts difficulty and registers transparency notes.

### Milestone 3: 12-State Interview State Machine
*   **Deterministic Orchestration**: Developed `decisionEngine.js` to manage session state changes dynamically rather than linear loops, eliminating out-of-order execution or session corruption.
*   **Persistence**: Every state transition is recorded in the MongoDB database, showing telemetry notes for the cockpit workspace.

### Milestone 4: Dynamic Question Synthesis & Quota Resilience
*   **Knowledge Base Transition**: Removed the static question bank in favor of `server/data/knowledgeBase.json`, featuring curriculum specs across 8 key topics (RAG, Vector DBs, Prompt Engineering, etc.).
*   **Contextual Questioning**: Questions are dynamically generated at runtime using AI models, adjusting to candidate expertise, difficulty signal history, and interview styles (e.g., Scenario Analysis, Debugging Discussion, System Design).
*   **Quota Fallbacks**: Built a local rule-based template generator inside `questionService.js` to construct technical prompts dynamically when Gemini API quotas are exhausted (429 errors), ensuring 100% platform availability.

### Milestone 5: Competency Scorecard Overhaul
*   **Multi-Turn Rubric**: Replaced binary grading with a weighted multi-metric evaluation across Technical Accuracy, Concept Coverage, Architecture Thinking, Problem Solving, Communication, Trade-off Analysis, and Confidence.
*   **Recruiter Rubric Categorization**: Configured hiring recommendation rules mapping to specific threshold tiers:
    *   **Strong Hire** (90–100)
    *   **Hire** (80–89)
    *   **Hire with Mentoring** (70–79)
    *   **Borderline** (60–69)
    *   **No Hire** (Below 60)

---

## 🏗️ 2. High-Level System Architecture

The core of InterviewOS is structured as a decoupled, layered event-loop:

```mermaid
graph TD
    Client[Vite + React Dashboard Frontend] <--> |REST API / JSON| Server[Node.js + Express API Backend]
    
    subgraph Backend Layer
        Server --> Router[Routes /api/interview]
        Router --> Auth[Mock Auth & Validation]
        Auth --> Service[InterviewService Orchestrator]
        Service <--> MemoryService[MemoryService CRUD]
        Service <--> DecisionEngine[DecisionEngine State Machine]
        Service <--> GeminiService[GeminiService API Wrapper]
    end
    
    subgraph Database Layer
        MemoryService <--> MongoDB[(MongoDB Local/Atlas)]
    end
    
    subgraph AI Cognition Layer
        GeminiService --> IP[Planner Agent]
        GeminiService --> IG[Question Generator Agent]
        GeminiService --> IE[Answer Evaluator Chain]
        
        subgraph Evaluator Chain
            IE --> E1[Intent Analyzer]
            IE --> E2[Concept Extractor]
            IE --> E3[Gap Detector]
            IE --> E4[Communication Analyzer]
            IE --> E5[Confidence Engine]
        end
    end
```

---

## 🔄 3. Interview State Machine Lifecycle

The state machine manages the progression of each interview session. Below is the transition flow:

```mermaid
stateDiagram-v2
  [*] --> INITIALIZING : Start Session Request
  
  INITIALIZING --> PLANNING : Load candidate upskilling metrics
  PLANNING --> DECISION : Planner compiles starting difficulty
  
  DECISION --> QUESTIONING : Load/Generate active question
  QUESTIONING --> WAITING_FOR_RESPONSE : Dispatch question to candidate
  
  WAITING_FOR_RESPONSE --> ANALYZING : Candidate submits text response
  ANALYZING --> EVALUATING : Determine direct intent & concepts
  
  EVALUATING --> UPDATING_MEMORY : Score competencies & save history
  
  UPDATING_MEMORY --> GENERATING_FOLLOWUP : Concept gaps check
  
  GENERATING_FOLLOWUP --> WAITING_FOR_RESPONSE : Probe gap (depth < max)
  GENERATING_FOLLOWUP --> DECISION : Reset depth & advance topic
  
  DECISION --> NEXT_TOPIC : Topic completed
  NEXT_TOPIC --> DECISION : Move index forward
  
  DECISION --> GENERATING_REPORT : All topics covered
  GENERATING_REPORT --> COMPLETED : Finalize scorecard & recommendations
  
  COMPLETED --> [*]
```

### Detailed State Explanations

1.  **`INITIALIZING`**: Session document created; workspace setup begun.
2.  **`PLANNING`**: AI compiles candidate's logs to generate topic sequences and calibrate starting difficulty.
3.  **`DECISION`**: Strategy finalization. The system decides whether to continue questioning, prompt a follow-up, switch topics, or finish.
4.  **`QUESTIONING`**: Synthesizes a new topic question.
5.  **`WAITING_FOR_RESPONSE`**: Halts server operations and waits for candidate submission.
6.  **`ANALYZING`**: Intent classification run (`intent.js`) on the candidate's answer.
7.  **`EVALUATING`**: Full cognition chain execution (parsing concepts, gaps, communication metrics, and confidence level).
8.  **`UPDATING_MEMORY`**: Computes competency mastery scores and updates database session logs.
9.  **`GENERATING_FOLLOWUP`**: Generates a targeted follow-up question if gaps are discovered and follow-up limit (depth 2) is not exceeded.
10. **`NEXT_TOPIC`**: Shifts the current topic index.
11. **`GENERATING_REPORT`**: Assembles final recruiter evaluation report once all planned topics are tested.
12. **`COMPLETED`**: Freezes session state and displays report data to recruiters.

---

## 🧠 4. AI Cognition Parallel Pipeline & Evaluators

The evaluation pipeline guarantees consistent, schema-checked JSON responses from the Gemini API. If the API returns invalid formats, the wrapper retries with corrective schemas.

### Metric Distribution Formulas
The final scorecard aggregates ratings from individual turns using the following formula:

$$\text{Final Score} = 0.30(A) + 0.20(C) + 0.15(S) + 0.15(P) + 0.10(M) + 0.05(T) + 0.05(E)$$

Where:
*   **$A$ (Technical Accuracy)**: 0–100 semantic validation score.
*   **$C$ (Concept Coverage)**: Percentage of expected concepts mentioned.
*   **$S$ (Architecture Thinking)**: Depth rating of structural systems.
*   **$P$ (Problem Solving)**: Scenario resolution score.
*   **$M$ (Communication)**: Clarity and structure score.
*   **$T$ (Trade-off Analysis)**: Awareness of pros/cons.
*   **$E$ (Confidence)**: Certitude metrics.

---

## 🛠️ 5. Integration Verification Commands

To verify that the state machine, API fallbacks, evaluation pipeline, and reports remain operational, developers should run:

```bash
# Test 1: Full candidate interview cycle E2E (Simulated responses)
node server/tests/interviewLoopTest.js

# Test 2: State Machine unit flow transition validator
node server/tests/decisionEngineTest.js
```
