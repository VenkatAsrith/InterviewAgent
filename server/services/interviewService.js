import { plannerService } from './plannerService.js';
import { questionService } from './questionService.js';
import { evaluationService } from './evaluationService.js';
import { followUpService } from './followUpService.js';
import { progressService } from './progressService.js';
import { memoryService } from './memoryService.js';
import { decisionEngine } from './decisionEngine.js';
import Candidate from '../models/candidate.js';

// Cross-competency prerequisite spillover map:
// When a topic is mastered, related prerequisite topics also get partial credit.
const COMPETENCY_PREREQUISITES = {
  "RAG Architectures": ["Embeddings & Similarity", "Vector Databases"],
  "Vector Databases": ["Embeddings & Similarity"],
  "Agentic Workflows": ["Prompt Engineering", "LLM Fine-Tuning"],
  "Evaluation & Guardrails": ["Prompt Engineering", "Agentic Workflows"],
  "Model Serving & Optimization": ["LLM Fine-Tuning"],
  "LLM Fine-Tuning": ["Prompt Engineering", "Embeddings & Similarity"]
};

/**
 * Computes the mastery delta for a topic based on evaluation result.
 * Returns a numeric delta (positive = improved, negative = regressed).
 */
function computeMasteryDelta(evaluation) {
  let delta = 0;

  // Base delta from correctness
  if (evaluation.correctness === 'correct') delta += 15;
  else if (evaluation.correctness === 'partially_correct') delta += 5;
  else delta -= 10; // incorrect

  // Confidence bonus/penalty
  const conf = evaluation.confidenceScore ?? 0.5;
  if (conf >= 0.8) delta += 5;
  else if (conf < 0.3) delta -= 5;

  // Difficulty bonus: answering hard questions correctly is worth more
  if (evaluation.difficultySignal === 'increase') delta += 5;
  else if (evaluation.difficultySignal === 'decrease') delta -= 3;

  return delta;
}

/**
 * Updates the competencyMastery map on a session for a given topic.
 * Also propagates a spillover delta to prerequisite topics.
 */
function updateCompetencyMastery(session, topic, delta) {
  const mastery = session.currentState.competencyMastery;

  // Update target topic (clamp 0–100)
  const current = mastery.get(topic) ?? 50;
  mastery.set(topic, Math.max(0, Math.min(100, current + delta)));

  // Spillover to prerequisites at 40% of the delta
  const prereqs = COMPETENCY_PREREQUISITES[topic] || [];
  const spilloverDelta = Math.round(delta * 0.4);
  if (spilloverDelta !== 0) {
    prereqs.forEach(prereqTopic => {
      if (mastery.has(prereqTopic)) {
        const prereqCurrent = mastery.get(prereqTopic);
        mastery.set(prereqTopic, Math.max(0, Math.min(100, prereqCurrent + spilloverDelta)));
      }
    });
  }

  // Mark the Map as modified so Mongoose detects the change
  session.markModified('currentState.competencyMastery');
}

class InterviewService {
  /**
   * Starts a new interview session for a candidate.
   */
  async startSession(candidateId) {
    // 1. Fetch candidate
    const candidate = await Candidate.findOne({ candidateId });
    if (!candidate) {
      const error = new Error(`Candidate with ID ${candidateId} not found.`);
      error.status = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    // 2. Initialize session document in INITIALIZING state
    const sessionId = `sess_${Math.random().toString(36).substring(2, 10)}`;
    const sessionData = {
      sessionId,
      candidateId,
      status: 'in_progress',
      plan: {
        topicOrder: [],
        startingDifficulty: 'medium',
        perTopicDifficulty: [],
        prerequisiteNotes: []
      },
      currentState: {
        state: 'INITIALIZING',
        currentTopicIndex: 0,
        currentDifficulty: 'medium',
        followUpDepth: 0,
        askedQuestionIds: []
      },
      memory: {
        topicsCovered: [],
        mistakes: [],
        strongAreas: [],
        weakAreas: [],
        confidenceHistory: [],
        communicationSignals: [],
        skippedConcepts: []
      },
      timeline: [],
      estimatedRemainingMinutes: 15
    };

    await memoryService.createSession(sessionData);
    console.log(`🧠 [InterviewService] Session ${sessionId} initialized in INITIALIZING state.`);

    // 3. Move to PLANNING state and run planner
    await decisionEngine.transitionTo(sessionId, 'PLANNING', 'AI planner is analyzing candidate background and curriculum logs.');
    const plan = await plannerService.generatePlan(candidate);

    // Update plan details in DB
    const session = await memoryService.getSession(sessionId);
    session.plan = plan;
    session.currentState.currentDifficulty = plan.startingDifficulty || 'medium';
    session.estimatedRemainingMinutes = plan.topicOrder.length * 3;

    // ── Phase 2: Initialize competencyMastery baseline from plan topics ──
    // Base = 50 (neutral). Adjust using candidate's historical signals.
    const strongTopics = new Set(candidate.historicalSignals?.strongTopics || []);
    const weakTopics   = new Set(candidate.historicalSignals?.weakTopics   || []);
    plan.topicOrder.forEach(topic => {
      let baseline = 50;
      if (strongTopics.has(topic)) baseline = 65;
      else if (weakTopics.has(topic)) baseline = 35;
      session.currentState.competencyMastery.set(topic, baseline);
    });
    session.markModified('currentState.competencyMastery');

    await session.save();


    // 4. Move to DECISION and finalize blueprint strategy
    await decisionEngine.transitionTo(sessionId, 'DECISION', 'Interview blueprint compiled. Difficulty thresholds and topic sequence loaded.');

    return {
      sessionId,
      plan
    };
  }

  /**
   * Generates or fetches the next question.
   */
  async getNextQuestion(sessionId) {
    const session = await memoryService.getSession(sessionId);
    if (!session) {
      const error = new Error(`Session ${sessionId} not found.`);
      error.status = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    if (session.status !== 'in_progress') {
      const error = new Error(`Session is in status ${session.status} and cannot generate questions.`);
      error.status = 400;
      error.code = 'BAD_REQUEST';
      throw error;
    }

    const { currentTopicIndex, currentDifficulty } = session.currentState;
    const { topicOrder } = session.plan;

    // Check if we finished all topics
    if (currentTopicIndex >= topicOrder.length) {
      await decisionEngine.transitionTo(sessionId, 'GENERATING_REPORT', 'Assessment completed. Compiling final recruiter report.');
      session.status = 'completed';
      await session.save();
      await decisionEngine.transitionTo(sessionId, 'COMPLETED', 'Executive recruiter report cached. Session finalized.');
      return { type: 'complete' };
    }

    const currentTopic = topicOrder[currentTopicIndex];

    // Get previous questions asked in this session
    const history = await memoryService.getHistory(sessionId);

    // Return the active unanswered question if it already exists in history
    const activeUnansweredTurn = history.find(h => h.answerText === '');
    if (activeUnansweredTurn) {
      await decisionEngine.transitionTo(sessionId, 'WAITING_FOR_RESPONSE', `Awaiting candidate response for: "${activeUnansweredTurn.questionText}"`);
      const styleConfig = session.plan.perTopicStyle?.find(s => s.topic === activeUnansweredTurn.topic);
      const interviewStyle = styleConfig ? styleConfig.style : "Foundational Concept";
      return {
        questionId: activeUnansweredTurn.questionId,
        topic: activeUnansweredTurn.topic,
        difficulty: activeUnansweredTurn.difficulty,
        questionText: activeUnansweredTurn.questionText,
        isFollowUp: activeUnansweredTurn.isFollowUp,
        expectedConcepts: activeUnansweredTurn.expectedConcepts || [],
        interviewStyle
      };
    }

    // Move to QUESTIONING state to generate or select a question
    await decisionEngine.transitionTo(sessionId, 'QUESTIONING', `Generating dynamic scenario for topic "${currentTopic}"...`);

    const latestTurn = history[history.length - 1];
    const previousAnswer = latestTurn ? latestTurn.answerText : null;

    const styleConfig = session.plan.perTopicStyle?.find(s => s.topic === currentTopic);
    const interviewStyle = styleConfig ? styleConfig.style : "Foundational Concept";

    // Generate/Contextualize question dynamically
    const generated = await questionService.generateQuestion({
      topic: currentTopic,
      difficulty: currentDifficulty,
      interviewStyle,
      previousAnswer
    });

    const questionId = `q_${Math.random().toString(36).substring(2, 8)}`;

    // Add to history
    await memoryService.addTurnToHistory({
      sessionId,
      turnIndex: history.length,
      topic: currentTopic,
      difficulty: currentDifficulty,
      questionId,
      questionText: generated.questionText,
      expectedConcepts: generated.expectedConcepts,
      answerText: '',
      isFollowUp: false
    });

    // Update state to WAITING_FOR_RESPONSE
    session.currentState.askedQuestionIds.push(questionId);
    await session.save();

    await decisionEngine.transitionTo(sessionId, 'WAITING_FOR_RESPONSE', `Asked dynamic question [Style: ${interviewStyle}]: "${generated.questionText}" [Difficulty: ${currentDifficulty}]`);

    return {
      questionId,
      topic: currentTopic,
      difficulty: currentDifficulty,
      questionText: generated.questionText,
      isFollowUp: false,
      expectedConcepts: generated.expectedConcepts || [],
      interviewStyle
    };
  }

  /**
   * Processes a candidate answer and triggers evaluation + follow-up decision.
   */
  async submitAnswer(sessionId, questionId, answerText) {
    const session = await memoryService.getSession(sessionId);
    if (!session) {
      const error = new Error(`Session ${sessionId} not found.`);
      error.status = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    if (session.status !== 'in_progress') {
      const error = new Error(`Session is in status ${session.status} and cannot accept answers.`);
      error.status = 400;
      error.code = 'BAD_REQUEST';
      throw error;
    }

    // Find the history turn representing this question
    const history = await memoryService.getHistory(sessionId);
    const turn = history.find(h => h.questionId === questionId);

    if (!turn) {
      const error = new Error(`Question ${questionId} not found in this session history.`);
      error.status = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    if (turn.answerText && turn.evaluation) {
      const error = new Error(`Question ${questionId} has already been answered and evaluated.`);
      error.status = 409;
      error.code = 'CONFLICT';
      throw error;
    }

    // Move to ANALYZING state
    await decisionEngine.transitionTo(sessionId, 'ANALYZING', 'Analyzing candidate response. Extracting semantic intent and key concepts.');

    // Move to EVALUATING state
    await decisionEngine.transitionTo(sessionId, 'EVALUATING', 'Comparing expected concepts against candidate response. Detecting target gaps.');

    const evaluation = await evaluationService.evaluateAnswer({
      questionText: turn.questionText,
      expectedConcepts: turn.expectedConcepts,
      answerText
    });

    // Save evaluation to turn
    turn.answerText = answerText;
    turn.evaluation = evaluation;
    await turn.save();

    // Move to UPDATING_MEMORY state
    await decisionEngine.transitionTo(sessionId, 'UPDATING_MEMORY', 'Updating candidate intelligence memory logs and confidence curves.');

    const memory = session.memory;

    // Track covered topics
    if (!memory.topicsCovered.includes(turn.topic)) {
      memory.topicsCovered.push(turn.topic);
    }

    // Track mistakes (include missing concepts and misconceptions)
    if (evaluation.correctness === 'incorrect' || evaluation.correctness === 'partially_correct') {
      evaluation.missingConcepts.forEach(c => {
        if (!memory.mistakes.includes(c)) {
          memory.mistakes.push(c);
        }
      });
      if (evaluation.misconceptions && evaluation.misconceptions.length > 0) {
        evaluation.misconceptions.forEach(m => {
          if (!memory.mistakes.includes(m)) {
            memory.mistakes.push(`Misconception: ${m}`);
          }
        });
      }
    }

    // Track weak/strong areas
    if (evaluation.correctness === 'correct') {
      if (!memory.strongAreas.includes(turn.topic)) {
        memory.strongAreas.push(turn.topic);
      }
    } else if (evaluation.correctness === 'incorrect') {
      if (!memory.weakAreas.includes(turn.topic)) {
        memory.weakAreas.push(turn.topic);
      }
    }

    // Track communication signals
    if (evaluation.communicationQuality === 'weak') {
      memory.communicationSignals.push(`Weak explanation on ${turn.topic}: reasoning depth is ${evaluation.communicationMetrics?.reasoningDepth || 'low'}`);
    }

    const confidence = evaluation.confidenceScore !== undefined ? evaluation.confidenceScore : 0.5;
    memory.confidenceHistory.push(confidence);

    // ── Phase 2: Update competencyMastery for the answered topic ──
    const masteryDelta = computeMasteryDelta(evaluation);
    updateCompetencyMastery(session, turn.topic, masteryDelta);
    const newMasteryLevel = session.currentState.competencyMastery.get(turn.topic) ?? 50;
    console.log(`📊 [Mastery] Topic "${turn.topic}": delta=${masteryDelta > 0 ? '+' : ''}${masteryDelta}, new level=${newMasteryLevel}`);
    await memoryService.appendTimelineEvent(
      sessionId,
      'evaluation',
      `[Mastery Update] Topic "${turn.topic}": mastery ${masteryDelta >= 0 ? 'improved' : 'regressed'} by ${Math.abs(masteryDelta)} pts → ${newMasteryLevel}/100`
    );


    // Difficulty Controller Heuristics with Decision Transparency
    let newDifficulty = session.currentState.currentDifficulty;
    let difficultyExplanation = `Maintained difficulty at ${newDifficulty}: candidate showed moderate conceptual understanding.`;
    
    if (evaluation.difficultySignal === 'increase') {
      if (newDifficulty === 'easy') {
        newDifficulty = 'medium';
        difficultyExplanation = `Difficulty increased to medium: candidate answer on "${turn.topic}" demonstrated solid technical vocabulary and clarity.`;
      } else if (newDifficulty === 'medium') {
        newDifficulty = 'hard';
        difficultyExplanation = `Difficulty increased to hard: candidate answer on "${turn.topic}" demonstrated high reasoning depth and trade-off awareness.`;
      }
    } else if (evaluation.difficultySignal === 'decrease') {
      if (newDifficulty === 'hard') {
        newDifficulty = 'medium';
        difficultyExplanation = `Difficulty decreased to medium: candidate response on "${turn.topic}" had key conceptual gaps or incorrect reasoning.`;
      } else if (newDifficulty === 'medium') {
        newDifficulty = 'easy';
        difficultyExplanation = `Difficulty decreased to easy: candidate answer on "${turn.topic}" missed multiple expected core concepts.`;
      }
    }
    session.currentState.currentDifficulty = newDifficulty;

    // Log difficulty adjustment inside EVALUATING state log
    await memoryService.appendTimelineEvent(sessionId, 'evaluation', `[State: EVALUATING] ${difficultyExplanation}`);

    // Move to GENERATING_FOLLOWUP
    await decisionEngine.transitionTo(sessionId, 'GENERATING_FOLLOWUP', 'Analyzing conceptual gaps to determine follow-up probe necessity.');

    const maxFollowUpDepth = 2;
    const followUpResult = await followUpService.generateFollowUp({
      questionText: turn.questionText,
      answerText,
      missingConcepts: evaluation.missingConcepts,
      currentFollowUpDepth: session.currentState.followUpDepth,
      maxFollowUpDepth
    });

    if (followUpResult.shouldFollowUp && followUpResult.followUpQuestion) {
      const followUpQuestionId = `${questionId}f${session.currentState.followUpDepth + 1}`;
      
      await memoryService.addTurnToHistory({
        sessionId,
        turnIndex: history.length,
        topic: turn.topic,
        difficulty: turn.difficulty,
        questionId: followUpQuestionId,
        questionText: followUpResult.followUpQuestion,
        expectedConcepts: evaluation.missingConcepts,
        answerText: '',
        isFollowUp: true
      });

      session.currentState.followUpDepth += 1;
      session.currentState.askedQuestionIds.push(followUpQuestionId);
      await session.save();

      // Transition to WAITING_FOR_RESPONSE for the follow-up
      const targetedConcept = evaluation.missingConcepts[0] || 'details';
      await decisionEngine.transitionTo(
        sessionId, 
        'WAITING_FOR_RESPONSE', 
        `Asked targeted follow-up on gap "${targetedConcept}": "${followUpResult.followUpQuestion}"`
      );

      const liveMetrics = progressService.calculateMetrics(session);

      return {
        evaluation,
        next: {
          type: 'follow_up',
          questionId: followUpQuestionId,
          questionText: followUpResult.followUpQuestion
        },
        liveMetrics
      };
    }

    // Move to DECISION to advance or hold
    await decisionEngine.transitionTo(sessionId, 'DECISION', 'No follow-up required. AI Planner deciding next topic checkpoint...');

    session.currentState.followUpDepth = 0;
    session.currentState.currentTopicIndex += 1;

    // Check if we finished all topics
    if (session.currentState.currentTopicIndex >= session.plan.topicOrder.length) {
      await decisionEngine.transitionTo(sessionId, 'GENERATING_REPORT', 'Assessment completed. Compiling final recruiter report.');
      session.status = 'completed';
      await session.save();
      await decisionEngine.transitionTo(sessionId, 'COMPLETED', 'Executive recruiter report cached. Session finalized.');

      const liveMetrics = progressService.calculateMetrics(session);

      return {
        evaluation,
        next: {
          type: 'complete'
        },
        liveMetrics
      };
    }

    // Move to NEXT_TOPIC state
    await decisionEngine.transitionTo(sessionId, 'NEXT_TOPIC', 'Transitioning through knowledge graph topics.');

    const nextTopic = session.plan.topicOrder[session.currentState.currentTopicIndex];
    
    // Look up default difficulty for this topic from plan
    const topicDifficultyConfig = session.plan.perTopicDifficulty.find(d => d.topic === nextTopic);
    if (evaluation.difficultySignal === 'hold') {
      session.currentState.currentDifficulty = topicDifficultyConfig?.difficulty || 'medium';
    }

    await session.save();

    // Fetch the new question (this transitions session to QUESTIONING then WAITING_FOR_RESPONSE)
    const nextQuestion = await this.getNextQuestion(sessionId);
    const liveMetrics = progressService.calculateMetrics(session);

    return {
      evaluation,
      next: {
        type: 'question',
        questionId: nextQuestion.questionId,
        questionText: nextQuestion.questionText
      },
      liveMetrics
    };
  }
}

export const interviewService = new InterviewService();
