# Adaptive Competency-Based AI Interviewer Walkthrough

This document logs the implementation details, weighted competency scorecard formulas, DB schema upgrades, and integration results completed during the **Adaptive Competency-Based AI Interviewer Overhaul**.

---

## ⚖️ Weighted Competency Scorecard Formula

We replaced generic answer evaluations with a multi-turn weighted competency scorecard:
- **Technical Accuracy** (30%)
- **Concept Coverage** (20%)
- **Architecture Thinking** (15%)
- **Problem Solving** (15%)
- **Communication** (10%)
- **Trade-off Analysis** (5%)
- **Confidence** (5%)

At report compilation time, `recommendationService.js` iterates through all evaluated history turns to extract dynamic percentages for each metric and aggregates them into a final numerical score (0-100).

Candidates are classified according to corporate hiring thresholds:
- **90–100**: Strong Hire (`strong_hire`)
- **80–89**: Hire (`hire`)
- **70–79**: Hire with Mentoring (`hire_with_mentoring`)
- **60–69**: Borderline (`borderline`)
- **Below 60**: No Hire (`no_hire`)

---

## 📂 Database Schema Upgrades

- **`Report` Schema (`server/models/report.js`)**: Updated the recommendation label enum to enforce the new classifications and added `overallCompetencyScore` as a persistent numerical property.

---

## 📈 Integration E2E Logs

```text
Step 2: Starting interview session...
✅ Session created successfully! sessionId: sess_8il91vqt
Plan topics: Prompt Engineering -> Embeddings & Similarity -> Vector Databases -> RAG Architectures

--- Q&A Turn #1 ---
[Topic: Prompt Engineering] [Difficulty: medium]
Question: "[Style: Foundational Concept] You are building an e-commerce chatbot classifier. User inputs must be routed to technical support, refunds, or product queries. Under medium criteria, describe how you would design this system using Zero-shot, Few-shot, Chain of Thought..."

...

=============================================================
📋 FINAL RECRUITER REPORT
=============================================================
Session ID: sess_8il91vqt
Recommendation: BORDERLINE
Technical Strengths: [ 'General AI Concept Knowledge' ]
Needs Improvement: [ 'Specific Implementation Details' ]

🎉 Integration test completed successfully!
```

---

## 🖥️ Workspace Visual Demos

### Recruiter Evaluation Scorecard
Synthesized executive report page showing the numerical **Competency Score** of **62/100** and the updated **Borderline** hiring recommendation rubric:
![Recruiter Competency Report](file:///C:/Users/venkat%20asrith/.gemini/antigravity-ide/brain/b3e3ff2b-17ae-425c-a937-28c5aaf26579/recruiter_report_1786136109219.png)

### E2E Scorecard Recording
Recorded run showcasing the dynamic question styling, answer submissions, evaluation state machine transitions, and report scorecard compiles:
![E2E Scorecard Recording](file:///C:/Users/venkat%20asrith/.gemini/antigravity-ide/brain/b3e3ff2b-17ae-425c-a937-28c5aaf26579/competency_scorecard_flow_1786135886579.webp)
