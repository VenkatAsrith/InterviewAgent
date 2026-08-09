# InterviewOS — Enterprise AI Interview Operating System

> [!NOTE]
> ### 🌐 Live Demo Deployment
> You can access the live system here: **[InterviewOS Dashboard & Recruiter Terminal](https://interview-os-production.up.railway.app/)**  
> *Note: Deployed sandbox links are hosted on public cloud resources and are subject to expiration or resource exhaustion.*

---

## 💡 The Core Idea

**InterviewOS** is a standardized, curriculum-aware hiring operating system designed to conduct adaptive, real-time technical assessments. Rather than placing a generic, unstructured chatbot in front of a candidate, InterviewOS maps candidate upskilling histories, compiles custom multi-stage interview blueprints, manages state transitions dynamically, evaluates responses through parallel cognitive layers, and delivers recruiters a weighted competency scorecard.

### The Problem it Solves
Standard AI interview tools are linear, easily bluffed, lack context from candidate upskilling courses, and output simplistic pass/fail metrics. InterviewOS provides:
*   **Upskilling Alignment**: Reads the candidate's learning history (skipped days, mastery topics) to formulate targeted questioning strategies.
*   **Adaptive Heuristics**: Dynamically scales technical difficulty up/down based on accuracy and confidence.
*   **Explainable Decision Trails**: Logs every evaluation shift, concept gap, and state transition to a central database timeline.

---

## 🛠️ Our Technical Approach

We structured InterviewOS using a decoupled, layered event-loop:

1.  **Orchestrated State Machine**: Managed by [decisionEngine.js](file:///d:/Projects%20June/InterviewAgent/server/services/decisionEngine.js), the interview cycles through 12 database-backed states (from `INITIALIZING` to `COMPLETED`), protecting against out-of-order state corruption.
2.  **AI Cognition Parallel Pipeline**: Decoupled candidate evaluations into 6 specialized prompts:
    *   **Intent Analyzer**: Categorizes attempts (Direct, Bluff, Misunderstanding).
    *   **Concept Extractor**: Identifies technical nouns mentioned in answers.
    *   **Gap Detector**: Cross-references expected curriculum concepts to flag omissions.
    *   **Communication & Confidence Engines**: Scores clarity and parses certitude indexes.
3.  **Resilient Quota Fallbacks**: When Gemini API limits are exhausted (429 errors), the system falls back to a structural local template engine, synthesizing scenario questions from `knowledgeBase.json` to keep assessments 100% active.
4.  **Weighted Competency Scorecard**: Employs a multi-turn scorecard combining Technical Accuracy (30%), Concept Coverage (20%), System Design (15%), Problem Solving (15%), Communication (10%), Trade-off Analysis (5%), and Confidence (5%) into a final recruiter hiring recommendation.

---

## ⚡ Setup & Execution Guide

### Prerequisites
*   Node.js (v18+)
*   MongoDB (running locally on port 27017 or a MongoDB Atlas URI)

### Installation
Clone the workspace and install the package dependencies for both workspaces:
```bash
# Install server dependencies
cd server
npm install --legacy-peer-deps

# Install client dependencies
cd ../client
npm install --legacy-peer-deps
```

### Configuration & Gemini API Key
Create a `.env` file in the `server` directory (mirroring `server/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/?appName=Cluster0
GEMINI_API_KEY=your_gemini_api_key
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

> [!IMPORTANT]
> **Gemini API Key Guidance:**
> *   **Baseline Testing Key**: For convenience, a temporary, low-rate-limit key has been pre-configured in [server/.env](file:///d:/Projects%20June/InterviewAgent/server/.env) to allow quick evaluation checks.
> *   **Production Key**: For custom assessments, high concurrency, or custom prompt validation, please generate your own Google Gemini API Key and replace the default value.

---

## 🏃 Running and Testing the Platform

### 1. Seed Candidate Upskilling Data
Before starting, import candidate profiles and curriculum histories into your MongoDB cluster:
```bash
cd server
npm run seed
```

### 2. Boot Local Development Servers
Run the dev servers for both the frontend client and the backend server.
```bash
# In the server directory
npm run dev

# In the client directory
npm run dev
```
Open [[http://localhost:5173/](http://localhost:5173/](https://interviewagentvinura.netlify.app/)) to navigate the portal.

### 3. Run Automated Validation Suites
Execute verification drivers directly from terminal:
```bash
# Test 1: Verify State Machine Lifecycle transitions
node server/tests/decisionEngineTest.js

# Test 2: Run End-to-End Interview Q&A Loop simulation
node server/tests/interviewLoopTest.js
```
