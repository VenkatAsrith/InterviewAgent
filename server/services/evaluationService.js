import { geminiService, fallbacks } from './geminiService.js';
import { evaluatorPrompt } from '../prompts/evaluator.js';
import { intentPrompt } from '../prompts/intent.js';
import { conceptExtractorPrompt } from '../prompts/conceptExtractor.js';
import { gapDetectorPrompt } from '../prompts/gapDetector.js';
import { communicationPrompt } from '../prompts/communication.js';
import { confidencePrompt } from '../prompts/confidence.js';

class EvaluationService {
  // Validators
  validateIntent(data) {
    if (!data) return false;
    const validIntents = ["correct_attempt", "partially_answered", "indirect_answer", "guessed", "misunderstood"];
    return validIntents.includes(data.intent) && typeof data.reasoning === 'string';
  }

  validateConcepts(data) {
    if (!data) return false;
    return Array.isArray(data.extractedConcepts);
  }

  validateGap(data) {
    if (!data) return false;
    return Array.isArray(data.missingConcepts) && Array.isArray(data.misconceptions);
  }

  validateCommunication(data) {
    if (!data) return false;
    const validQualities = ["strong", "moderate", "weak"];
    return validQualities.includes(data.communicationQuality);
  }

  validateConfidence(data) {
    if (!data) return false;
    return typeof data.confidenceScore === 'number';
  }

  validateCorrectness(data) {
    if (!data) return false;
    const validCorrectness = ["correct", "partially_correct", "incorrect"];
    return validCorrectness.includes(data.correctness) && typeof data.reasoning === 'string';
  }

  /**
   * Run the multi-agent AI Cognition Pipeline.
   */
  async evaluateAnswer({ questionText, expectedConcepts, answerText }) {
    const inputData = { questionText, answerText, expectedConcepts };

    console.log(`🧠 [EvaluationService] Launching AI Cognition Pipeline for answer...`);

    // Step 1: Run Intent, Concepts, Communication, Confidence, and Correctness prompts in parallel
    const [intentResult, conceptsResult, commResult, confResult, correctnessResult] = await Promise.all([
      geminiService.callModule('intent', intentPrompt, inputData, this.validateIntent, fallbacks.intent),
      geminiService.callModule('conceptExtractor', conceptExtractorPrompt, inputData, this.validateConcepts, fallbacks.conceptExtractor),
      geminiService.callModule('communication', communicationPrompt, inputData, this.validateCommunication, fallbacks.communication),
      geminiService.callModule('confidence', confidencePrompt, inputData, this.validateConfidence, fallbacks.confidence),
      geminiService.callModule('evaluator', evaluatorPrompt, inputData, this.validateCorrectness, fallbacks.evaluator)
    ]);

    console.log(`🔍 [EvaluationService] Step 1 finished. Intent identified: ${intentResult.intent}. Concepts extracted: ${conceptsResult.extractedConcepts.join(', ')}`);

    // Step 2: Feed extracted concepts into Gap Detector
    const gapInput = {
      questionText,
      expectedConcepts,
      answerText,
      extractedConcepts: conceptsResult.extractedConcepts
    };

    const gapResult = await geminiService.callModule('gapDetector', gapDetectorPrompt, gapInput, this.validateGap, fallbacks.gapDetector);

    console.log(`📉 [EvaluationService] Step 2 finished. Gaps: ${gapResult.missingConcepts.join(', ')}. Misconceptions: ${gapResult.misconceptions.join(', ')}`);

    // Step 3: Determine difficulty signal adjusting dynamically
    // If correctness is incorrect, signal decrease. If correct, increase. Otherwise hold.
    let difficultySignal = 'hold';
    if (correctnessResult.correctness === 'correct') {
      difficultySignal = 'increase';
    } else if (correctnessResult.correctness === 'incorrect') {
      difficultySignal = 'decrease';
    }

    // Step 4: Assemble consolidated Recruiter Evidence payload
    return {
      correctness: correctnessResult.correctness,
      missingConcepts: gapResult.missingConcepts,
      misconceptions: gapResult.misconceptions,
      extractedConcepts: conceptsResult.extractedConcepts,
      intent: intentResult.intent,
      confidenceScore: confResult.confidenceScore,
      communicationQuality: commResult.communicationQuality,
      communicationMetrics: {
        reasoningDepth: commResult.reasoningDepth || 'medium',
        tradeOffAwareness: commResult.tradeOffAwareness || false,
        clarity: commResult.clarity || 'medium'
      },
      difficultySignal,
      reasoning: `${correctnessResult.reasoning} [Intent: ${intentResult.intent}. Confidence: ${Math.round(confResult.confidenceScore * 100)}%]`
    };
  }
}

export const evaluationService = new EvaluationService();
