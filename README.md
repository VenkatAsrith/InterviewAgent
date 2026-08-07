# Enterprise AI Interview Operating System (InterviewOS)

InterviewOS is an Enterprise AI Interview Operating System designed to conduct adaptive, context-aware technical interviews based on candidate learning logs, evaluate responses in real-time, and output recruiter-grade decision support recommendations and dashboards.

This application is built with a React/Vite frontend (styled with Tailwind CSS) and a Node.js/Express/Mongoose backend, powered by the Google Gemini API (`gemini-flash-latest`).

---

## High-Level Architecture

The system coordinates operations across 8 core modules:
1. **Interview Planner**: Creates an interview plan (difficulty curve, topic order) based on candidate upskilling histories.
2. **Question Generator**: Asks context-aware questions tailored to the active topic, difficulty level, and prior answers.
3. **Answer Evaluator**: Scores responses, extracts missing concepts, rates communication quality, and adjusts difficulty dynamically.
4. **Follow-up Generator**: Probes identified concept gaps before moving on to new topics (bounded by depth rules).
5. **Interview Memory**: Centralized session database that tracks timeline history and derived knowledge state.
6. **Progress Tracker**: Computes live coverage percentage, confidence averages, and remaining session time.
7. **Report Generator**: Synthesizes the entire session memory and logs into technical strengths and improvement areas.
8. **Hiring Recommendation Engine**: Derives Proceed/Borderline decisions using a strict rubric on the synthesized report.

---

## Quick Start Guide

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally on port 27017, or a MongoDB Atlas URI)
- Google Gemini API Key

### Installation

1. Clone or download the repository, then install root and workspaces dependencies:
   ```bash
   npm install --legacy-peer-deps
   npm install --prefix server --legacy-peer-deps
   npm install --prefix client --legacy-peer-deps
   ```

2. Create a `.env` configuration file in the root directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/interview-agent
   GEMINI_API_KEY=your_actual_gemini_api_key
   CLIENT_ORIGIN=http://localhost:5173
   NODE_ENV=development
   ```

3. Seed the candidates collection with baseline upskilling profiles:
   ```bash
   npm run seed
   ```

4. Boot both client and server development servers:
   ```bash
   npm run dev
   ```

Open [http://localhost:5173/](http://localhost:5173/) in your browser to experience the platform.

---

## Automated Verification

Run our integration test driver to simulate a candidate completing an interview loop from start to report generation:
```bash
node server/tests/interviewLoopTest.js
```
