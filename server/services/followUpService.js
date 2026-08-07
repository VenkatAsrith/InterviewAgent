import { geminiService, fallbacks } from './geminiService.js';
import { followUpPrompt } from '../prompts/followUp.js';

class FollowUpService {
  /**
   * Validates follow up output schema
   */
  validateFollowUp(data) {
    if (!data) return false;
    const hasShouldFollowUp = typeof data.shouldFollowUp === 'boolean';
    const hasFollowUpQuestion = data.followUpQuestion === null || typeof data.followUpQuestion === 'string';
    return hasShouldFollowUp && hasFollowUpQuestion;
  }

  /**
   * Checks whether to generate a follow-up and returns the question if so.
   */
  async generateFollowUp({ questionText, answerText, missingConcepts, currentFollowUpDepth, maxFollowUpDepth = 2 }) {
    // Safety check: if depth exceeded, immediately skip without LLM call
    if (currentFollowUpDepth >= maxFollowUpDepth) {
      return { shouldFollowUp: false, followUpQuestion: null };
    }

    // If there are no missing concepts, no need to follow up
    if (!missingConcepts || missingConcepts.length === 0) {
      return { shouldFollowUp: false, followUpQuestion: null };
    }

    const inputData = {
      questionText,
      answerText,
      missingConcepts,
      currentFollowUpDepth,
      maxFollowUpDepth
    };

    return await geminiService.callModule(
      'followUp',
      followUpPrompt,
      inputData,
      this.validateFollowUp,
      fallbacks.followUp
    );
  }
}

export const followUpService = new FollowUpService();
