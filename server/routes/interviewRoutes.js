import express from 'express';
import { interviewController } from '../controllers/interviewController.js';
import { mockAuth } from '../middleware/mockAuth.js';
import { validateStart, validateQuestion, validateAnswer } from '../middleware/validate.js';
import { interviewRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

// Candidates API (Public)
router.get('/candidates', interviewController.listCandidates);
router.post('/candidates/register', interviewController.registerCandidate);
router.get('/candidates/:candidateId/verify', interviewController.verifyCandidate);
router.get('/candidates/:candidateId/intelligence', interviewController.getCandidateIntelligence);

// Cohort Analytics API (Public)
router.get('/analytics/cohort', interviewController.cohortAnalytics);

// Interview Lifecycle Actions
// Start (Public - establishes candidateId mapping)
router.post('/interview/start', validateStart, interviewController.start);

// Question (Gated, Rate Limited)
router.post(
  '/interview/question', 
  mockAuth, 
  interviewRateLimiter, 
  validateQuestion, 
  interviewController.question
);

// Answer (Gated, Rate Limited)
router.post(
  '/interview/answer', 
  mockAuth, 
  interviewRateLimiter, 
  validateAnswer, 
  interviewController.answer
);

// Get live session state (Public or Gated - public for dashboard polling convenience)
router.get('/interview/session/:sessionId', interviewController.getSession);

// Interview Log endpoint (timeline)
router.get('/interview/log/:sessionId', mockAuth, interviewController.getInterviewLog);

router.get('/interview/report/:sessionId', mockAuth, interviewController.report);

export default router;
