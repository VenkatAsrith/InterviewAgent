import { geminiService, fallbacks } from './geminiService.js';
import { reportPrompt } from '../prompts/report.js';

class ReportService {
  /**
   * Validates report schema output
   */
  validateReport(data) {
    if (!data) return false;
    
    const hasStrengths = Array.isArray(data.technicalStrengths) && data.technicalStrengths.every(s => typeof s === 'string');
    const hasImprovements = Array.isArray(data.needsImprovement) && data.needsImprovement.every(i => typeof i === 'string');
    const hasCommunication = ["strong", "moderate", "weak"].includes(data.communication);
    const hasSystemDesign = ["strong", "moderate", "weak", "not_assessed"].includes(data.systemDesign);
    const hasProblemSolving = ["strong", "moderate", "weak"].includes(data.problemSolving);
    const hasAiEngineering = ["strong", "moderate", "weak"].includes(data.aiEngineering);
    const hasRoadmap = Array.isArray(data.learningRoadmap) && data.learningRoadmap.every(r => typeof r === 'string');
    const hasNarrative = typeof data.narrativeSummary === 'string' && data.narrativeSummary.trim() !== '';
    const hasSkillRadar = Array.isArray(data.skillRadar) && 
      data.skillRadar.every(sr => typeof sr.skill === 'string' && typeof sr.score === 'number');

    return hasStrengths && hasImprovements && hasCommunication && hasSystemDesign && 
      hasProblemSolving && hasAiEngineering && hasRoadmap && hasNarrative && hasSkillRadar;
  }

  /**
   * Synthesizes memory and history into a structured report using Gemini.
   */
  async generateReport(sessionMemory, allTurnEvaluations) {
    const inputData = {
      sessionMemory: {
        topicsCovered: sessionMemory.topicsCovered || [],
        mistakes: sessionMemory.mistakes || [],
        strongAreas: sessionMemory.strongAreas || [],
        weakAreas: sessionMemory.weakAreas || [],
        confidenceHistory: sessionMemory.confidenceHistory || [],
        communicationSignals: sessionMemory.communicationSignals || [],
        skippedConcepts: sessionMemory.skippedConcepts || []
      },
      turnEvaluations: allTurnEvaluations
        .filter(t => t.evaluation)
        .map(t => ({
          topic: t.topic,
          difficulty: t.difficulty,
          questionText: t.questionText,
          answerText: t.answerText,
          evaluation: {
            correctness: t.evaluation.correctness,
            missingConcepts: t.evaluation.missingConcepts,
            misconceptions: t.evaluation.misconceptions || [],
            extractedConcepts: t.evaluation.extractedConcepts || [],
            intent: t.evaluation.intent || 'correct_attempt',
            confidenceScore: t.evaluation.confidenceScore || 0.5,
            communicationQuality: t.evaluation.communicationQuality,
            communicationMetrics: t.evaluation.communicationMetrics || { reasoningDepth: 'medium', tradeOffAwareness: false, clarity: 'medium' },
            reasoning: t.evaluation.reasoning
          }
        }))
    };

    return await geminiService.callModule(
      'report',
      reportPrompt,
      inputData,
      this.validateReport,
      fallbacks.report
    );
  }
}

export const reportService = new ReportService();
