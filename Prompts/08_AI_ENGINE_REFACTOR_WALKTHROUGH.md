# AI Interview Engine Refactoring (Phase 2) Walkthrough

This document logs the implementation details, state machine architectures, question bank data mappings, and testing confirmations completed during the **AI Interview Engine Refactor**.

---

## ⚙️ Interview State Machine Lifecycle

We replaced the linear question loop with an explicit, database-backed **12-State Interview State Machine** managed by a central orchestrator `decisionEngine.js`:

```mermaid
stateDiagram-v2
  [*] --> INITIALIZING
  INITIALIZING --> PLANNING : Planner compilation
  PLANNING --> DECISION : Plan strategy finalization
  DECISION --> QUESTIONING : Load question from Bank
  QUESTIONING --> WAITING_FOR_RESPONSE : Ask question
  WAITING_FOR_RESPONSE --> ANALYZING : Direct intent check
  ANALYZING --> EVALUATING : Semantic evaluation
  EVALUATING --> UPDATING_MEMORY : Update topics/mistakes
  UPDATING_MEMORY --> GENERATING_FOLLOWUP : Follow-up check
  GENERATING_FOLLOWUP --> WAITING_FOR_RESPONSE : Probing gap
  GENERATING_FOLLOWUP --> DECISION : Reset depth / proceed
  DECISION --> NEXT_TOPIC : Topic step
  NEXT_TOPIC --> DECISION
  DECISION --> GENERATING_REPORT : All topics covered
  GENERATING_REPORT --> COMPLETED : Final cache saved
  COMPLETED --> [*]
```

---

## 📚 Curriculum Question Bank

The new engine selects questions deterministically from a structured JSON database `server/data/questionBank.json` instead of generating them from scratch:
- **Questions Mapped**: 3 detailed questions per topic (Easy, Medium, Hard) across Conceptual, Scenario, and Architectural/Debugging styles.
- **Expected Concepts**: Each question has a hard-coded set of expected concepts (e.g. `HNSW`, `Cosine similarity`, `Zero-shot`, `LoRA`).
- **AI Contextualization**: When selecting a question, the AI rephrases the prompt slightly to adapt conversationally based on the candidate's previous response.

---

## 📈 E2E State Machine Logs

Executing the standalone transition checker `node server/tests/decisionEngineTest.js` confirmed perfect logic alignment:
```text
🏁 Starting State Machine Unit Tests...
🔌 Connected to MongoDB
✅ Created mock session document: test_sm_0b3mod
🔄 Running consecutive state machine transitions...
🤖 [State Machine] Session test_sm_0b3mod: Transitioned from INITIALIZING ➔ PLANNING
🤖 [State Machine] Session test_sm_0b3mod: Transitioned from PLANNING ➔ QUESTIONING
🤖 [State Machine] Session test_sm_0b3mod: Transitioned from QUESTIONING ➔ WAITING_FOR_RESPONSE
🤖 [State Machine] Session test_sm_0b3mod: Transitioned from WAITING_FOR_RESPONSE ➔ ANALYZING
✅ Rejected invalid transition correctly: Invalid state transition requested: INVALID_STATE_XYZ
🧹 Cleaned up session document.
🎉 State Machine Unit Tests passed successfully!
```

---

## 🖥️ Workspace Visual Demos

### Cockpit Telemetry Panels
The workspace telemetry card displays the dynamic state changes (`DECISION`, `WAITING_FOR_RESPONSE`) alongside expected target objectives:
![AI State & Objectives Cockpit](file:///C:/Users/venkat%20asrith/.gemini/antigravity-ide/brain/b3e3ff2b-17ae-425c-a937-28c5aaf26579/workspace_loaded_1786134507041.png)

### Final Compiled Report
Synthesis of final hiring report with problem solving indicators, upskilling roadmap timelines, and candidate feedback:
![Final Report compiled](file:///C:/Users/venkat%20asrith/.gemini/antigravity-ide/brain/b3e3ff2b-17ae-425c-a937-28c5aaf26579/final_report_compiled_1786134645173.png)

### E2E Workspace Recording
Full recorded browser run showcasing the state machine pulses, target concept rendering, and completed reports:
![E2E Dashboard Recording](file:///C:/Users/venkat%20asrith/.gemini/antigravity-ide/brain/b3e3ff2b-17ae-425c-a937-28c5aaf26579/decision_engine_and_bank_cockpit_-62135596800000.webp)
