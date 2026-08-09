import { interviewService } from '../services/interviewService.js';
import { reportService } from '../services/reportService.js';
import { recommendationService } from '../services/recommendationService.js';
import { memoryService } from '../services/memoryService.js';
import Candidate from '../models/candidate.js';
import Report from '../models/report.js';
import InterviewSession from '../models/interviewSession.js';

const DEFAULT_TOPICS = [
  "Prompt Engineering",
  "Embeddings & Similarity",
  "Vector Databases",
  "RAG Architectures",
  "LLM Fine-Tuning",
  "Agentic Workflows",
  "Evaluation & Guardrails",
  "Model Serving & Optimization"
];

class InterviewController {
  /**
   * Register a new candidate with detailed profile fields.
   */
  async registerCandidate(req, res, next) {
    try {
      const { name, email, college, degree, github, linkedin, cohort, completedCount = 0, skippedCount = 0 } = req.body;

      if (!name || !email) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Name and email are required for registration.'
          }
        });
      }

      const candidateId = `cand_${Math.random().toString(36).substring(2, 10)}`;

      // Generate curriculum progress from counts
      const completedDays = Array.from({ length: Number(completedCount) }, (_, i) => i + 1);
      const skippedDays = Array.from({ length: Number(skippedCount) }, (_, i) => Number(completedCount) + i + 1);
      
      const topicStatus = DEFAULT_TOPICS.map((topic, index) => {
        let status = 'not_started';
        let confidenceHint = 0.5;
        if (index < Number(completedCount)) {
          status = 'completed';
          confidenceHint = parseFloat((0.6 + Math.random() * 0.3).toFixed(2));
        } else if (index < Number(completedCount) + Number(skippedCount)) {
          status = 'skipped';
          confidenceHint = parseFloat((0.1 + Math.random() * 0.2).toFixed(2));
        }
        return { topic, status, confidenceHint };
      });

      // Simple heuristic for historical weak/strong topics based on completed and skipped
      const strongTopics = completedCount > 0 ? [DEFAULT_TOPICS[0]] : [];
      const weakTopics = skippedCount > 0 ? [DEFAULT_TOPICS[Number(completedCount)]] : [];

      const candidate = new Candidate({
        candidateId,
        name,
        email,
        college,
        degree,
        github,
        linkedin,
        cohort,
        status: 'registered',
        curriculumProgress: {
          completedDays,
          skippedDays,
          topicStatus
        },
        historicalSignals: {
          strongTopics,
          weakTopics
        }
      });

      await candidate.save();

      res.status(201).json({
        success: true,
        data: candidate
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Run verification check on a candidate's profile.
   */
  async verifyCandidate(req, res, next) {
    try {
      const { candidateId } = req.params;
      const candidate = await Candidate.findOne({ candidateId });

      if (!candidate) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Candidate ${candidateId} not found.`
          }
        });
      }

      const warnings = [];

      // Check Profile Completeness
      const missingProfileFields = [];
      if (!candidate.college) missingProfileFields.push('College');
      if (!candidate.degree) missingProfileFields.push('Degree');
      if (!candidate.github) missingProfileFields.push('GitHub Profile');
      if (!candidate.linkedin) missingProfileFields.push('LinkedIn Profile');
      if (!candidate.cohort) missingProfileFields.push('Cohort');

      if (missingProfileFields.length > 0) {
        warnings.push(`Candidate profile is incomplete. Missing fields: ${missingProfileFields.join(', ')}.`);
      }

      // Check Curriculum Assignment
      if (!candidate.curriculumProgress || !candidate.curriculumProgress.topicStatus || candidate.curriculumProgress.topicStatus.length === 0) {
        warnings.push('No learning curriculum is assigned to this candidate.');
      }

      // Check Progress Threshold (at least 1 day completed/skipped)
      const progressCount = (candidate.curriculumProgress?.completedDays?.length || 0) + 
                            (candidate.curriculumProgress?.skippedDays?.length || 0);
      if (progressCount === 0) {
        warnings.push('Minimum upskilling progress check failed. At least 1 day must be completed or skipped.');
      }

      // Check Foundational AI Topics covered
      const promptEng = candidate.curriculumProgress?.topicStatus?.find(t => t.topic === 'Prompt Engineering');
      if (!promptEng || promptEng.status === 'not_started') {
        warnings.push('Foundational topic "Prompt Engineering" has not been started.');
      }

      const pass = warnings.length === 0;

      // Update DB status if verified
      if (pass) {
        candidate.status = 'verified';
        await candidate.save();
      } else {
        candidate.status = 'registered';
        await candidate.save();
      }

      res.status(200).json({
        success: true,
        data: {
          candidate,
          pass,
          warnings
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Derive candidate intelligence summary for planning.
   */
  async getCandidateIntelligence(req, res, next) {
    try {
      const { candidateId } = req.params;
      const candidate = await Candidate.findOne({ candidateId });

      if (!candidate) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Candidate ${candidateId} not found.`
          }
        });
      }

      const completed = candidate.curriculumProgress?.topicStatus?.filter(t => t.status === 'completed').map(t => t.topic) || [];
      const skipped = candidate.curriculumProgress?.topicStatus?.filter(t => t.status === 'skipped').map(t => t.topic) || [];
      
      // Calculate learning confidence
      const completedWithConfidence = candidate.curriculumProgress?.topicStatus?.filter(t => t.status === 'completed' && t.confidenceHint !== undefined) || [];
      const avgConfidence = completedWithConfidence.length > 0
        ? completedWithConfidence.reduce((sum, t) => sum + t.confidenceHint, 0) / completedWithConfidence.length
        : 0.5;

      // Recommended difficulty
      let recommendedDifficulty = 'medium';
      if (avgConfidence > 0.75) recommendedDifficulty = 'hard';
      else if (avgConfidence < 0.4) recommendedDifficulty = 'easy';

      // Estimated duration: 3 minutes per assigned topic
      const totalTopics = candidate.curriculumProgress?.topicStatus?.length || 0;
      const estDuration = totalTopics * 3;

      res.status(200).json({
        success: true,
        data: {
          candidateId,
          name: candidate.name,
          completedTopicsCount: completed.length,
          completedTopics: completed,
          skippedTopicsCount: skipped.length,
          skippedTopics: skipped,
          learningConfidence: parseFloat(avgConfidence.toFixed(2)),
          recommendedDifficulty,
          estimatedInterviewDuration: estDuration,
          strongAreas: candidate.historicalSignals?.strongTopics || [],
          weakAreas: candidate.historicalSignals?.weakTopics || []
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List all candidates.
   */
  async listCandidates(req, res, next) {
    try {
      const candidates = await Candidate.find({});
      const candidatesWithSessions = [];
      
      for (const candidate of candidates) {
        const latestSession = await InterviewSession.findOne({ candidateId: candidate.candidateId }).sort({ createdAt: -1 });
        candidatesWithSessions.push({
          ...candidate.toObject(),
          latestSession: latestSession ? { sessionId: latestSession.sessionId, status: latestSession.status } : null
        });
      }

      res.status(200).json({
        success: true,
        data: candidatesWithSessions
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Starts an interview session.
   */
  async start(req, res, next) {
    try {
      const { candidateId } = req.body;
      const result = await interviewService.startSession(candidateId);
      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Fetches the next question.
   */
  async question(req, res, next) {
    try {
      const { sessionId } = req.body;
      const result = await interviewService.getNextQuestion(sessionId);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Submits an answer and evaluates it.
   */
  async answer(req, res, next) {
    try {
      const { sessionId, questionId, answerText } = req.body;
      const result = await interviewService.submitAnswer(sessionId, questionId, answerText);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves a session's current state.
   */
  async getSession(req, res, next) {
    try {
      const { sessionId } = req.params;
      const session = await memoryService.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Session ${sessionId} not found.`
          }
        });
      }

      const history = await memoryService.getHistory(sessionId);
      const sessionObj = session.toObject();
      sessionObj.history = history;

      res.status(200).json({
        success: true,
        data: sessionObj
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Fetches (or generates if not present) the final report.
   */
  async report(req, res, next) {
    try {
      const { sessionId } = req.params;
      
      // 1. Check if cached report exists
      let cachedReport = await Report.findOne({ sessionId });
      if (cachedReport) {
        return res.status(200).json({
          success: true,
          data: cachedReport
        });
      }

      // 2. Fetch session details
      const session = await memoryService.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Session ${sessionId} not found.`
          }
        });
      }

      if (session.status !== 'completed') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Cannot generate a report for an incomplete session.'
          }
        });
      }

      // 3. Fetch history turns
      const history = await memoryService.getHistory(sessionId);

      // 4. Generate report with Gemini
      const reportData = await reportService.generateReport(session.memory, history);

      // 5. Calculate recommendation using rubric + live competency mastery
      const recommendation = recommendationService.computeRecommendation(
        reportData,
        history,
        session.currentState.competencyMastery   // Phase 3: pass live mastery map
      );

      // 6. Save report to DB
      const report = new Report({
        sessionId,
        candidateId: session.candidateId,
        technicalStrengths: reportData.technicalStrengths,
        needsImprovement: reportData.needsImprovement,
        communication: reportData.communication,
        systemDesign: reportData.systemDesign || 'not_assessed',
        problemSolving: reportData.problemSolving || 'moderate',
        aiEngineering: reportData.aiEngineering || 'moderate',
        learningRoadmap: recommendation.learningRoadmap || reportData.learningRoadmap || [],
        narrativeSummary: reportData.narrativeSummary,
        recommendation: {
          label: recommendation.label,
          overallCompetencyScore: recommendation.overallCompetencyScore,
          supportingStrengths: recommendation.supportingStrengths,
          supportingGaps: recommendation.supportingGaps,
          competencyBreakdown: recommendation.competencyBreakdown || {},
          learningRoadmap: recommendation.learningRoadmap || [],
          evidenceItems: recommendation.evidenceItems || []
        },
        skillRadar: reportData.skillRadar
      });


      await report.save();

      res.status(200).json({
        success: true,
        data: report
      });
    } catch (error) {
      next(error);
    }
  }

  // Interview Log endpoint (timeline events)
  async getInterviewLog(req, res, next) {
    try {
      const { sessionId } = req.params;
      const session = await memoryService.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: `Session ${sessionId} not found.` }
        });
      }
      // Return timeline events (already stored in session.timeline)
      res.status(200).json({
        success: true,
        data: session.timeline
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cohort aggregate analytics.
   */
  async cohortAnalytics(req, res, next) {
    try {
      // 1. Fetch completed sessions & reports
      const completedSessions = await InterviewSession.find({ status: 'completed' });
      const allReports = await Report.find({});
      
      // Compute cohort average confidence
      let totalConfidenceSum = 0;
      let totalConfidenceCount = 0;
      
      completedSessions.forEach(s => {
        const history = s.memory?.confidenceHistory || [];
        if (history.length > 0) {
          totalConfidenceSum += history.reduce((sum, val) => sum + val, 0);
          totalConfidenceCount += history.length;
        }
      });
      
      const averageConfidence = totalConfidenceCount > 0 
        ? parseFloat((totalConfidenceSum / totalConfidenceCount).toFixed(2)) 
        : 0;

      // Compute common weak concepts
      const weakConceptsMap = {};
      completedSessions.forEach(s => {
        const mistakes = s.memory?.mistakes || [];
        mistakes.forEach(m => {
          weakConceptsMap[m] = (weakConceptsMap[m] || 0) + 1;
        });
      });

      const commonWeakTopics = Object.entries(weakConceptsMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([concept, count]) => ({ concept, count }));

      // Completion Funnel: planned, in_progress, completed
      const plannedCount = await InterviewSession.countDocuments({ status: 'planned' });
      const inProgressCount = await InterviewSession.countDocuments({ status: 'in_progress' });
      const completedCount = await InterviewSession.countDocuments({ status: 'completed' });

      // Aggregate skill scores
      const skillAverages = {};
      allReports.forEach(r => {
        r.skillRadar.forEach(sr => {
          if (!skillAverages[sr.skill]) {
            skillAverages[sr.skill] = { sum: 0, count: 0 };
          }
          skillAverages[sr.skill].sum += sr.score;
          skillAverages[sr.skill].count += 1;
        });
      });

      const averageSkills = Object.entries(skillAverages).map(([skill, data]) => ({
        skill,
        score: Math.round(data.sum / data.count)
      }));

      res.status(200).json({
        success: true,
        data: {
          averageConfidence,
          commonWeakTopics,
          completionFunnel: {
            planned: plannedCount,
            inProgress: inProgressCount,
            completed: completedCount
          },
          averageSkills
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

export const interviewController = new InterviewController();
