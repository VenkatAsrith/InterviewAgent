import { geminiService, fallbacks } from './geminiService.js';
import { plannerPrompt } from '../prompts/planner.js';

class PlannerService {
  /**
   * Validates that the planner response matches the expected plan schema.
   */
  validatePlan(data) {
    if (!data) return false;
    
    const hasTopicOrder = Array.isArray(data.topicOrder) && data.topicOrder.every(t => typeof t === 'string');
    const hasStartingDifficulty = ['easy', 'medium', 'hard'].includes(data.startingDifficulty);
    const hasPerTopicDifficulty = Array.isArray(data.perTopicDifficulty) && 
      data.perTopicDifficulty.every(item => typeof item.topic === 'string' && ['easy', 'medium', 'hard'].includes(item.difficulty));
    const hasPrerequisiteNotes = Array.isArray(data.prerequisiteNotes) && data.prerequisiteNotes.every(n => typeof n === 'string');
    const hasTopicReasonings = Array.isArray(data.topicReasonings) && 
      data.topicReasonings.every(item => typeof item.topic === 'string' && typeof item.reasoning === 'string');
    const hasPerTopicStyle = Array.isArray(data.perTopicStyle) &&
      data.perTopicStyle.every(item => typeof item.topic === 'string' && typeof item.style === 'string');

    return hasTopicOrder && hasStartingDifficulty && hasPerTopicDifficulty && hasPrerequisiteNotes && hasTopicReasonings && hasPerTopicStyle;
  }

  /**
   * Generates an interview plan based on the candidate's curriculum profile.
   */
  async generatePlan(candidateProfile) {
    const inputData = {
      completedDays: candidateProfile.curriculumProgress?.completedDays || [],
      skippedDays: candidateProfile.curriculumProgress?.skippedDays || [],
      topicStatus: candidateProfile.curriculumProgress?.topicStatus || [],
      historicalSignals: candidateProfile.historicalSignals || { strongTopics: [], weakTopics: [] }
    };

    // Enrich fallback to have empty array for topicReasonings and styles
    const plannerFallback = {
      ...fallbacks.planner,
      topicReasonings: fallbacks.planner.topicOrder.map(topic => ({
        topic,
        reasoning: "Degraded mode fallback: loaded standard planning explanation."
      })),
      perTopicStyle: fallbacks.planner.topicOrder.map((topic, idx) => {
        const styles = [
          "Foundational Concept",
          "Practical Application",
          "Industry Scenario",
          "System Design"
        ];
        return {
          topic,
          style: styles[idx % styles.length]
        };
      })
    };

    return await geminiService.callModule(
      'planner',
      plannerPrompt,
      inputData,
      this.validatePlan,
      plannerFallback
    );
  }
}

export const plannerService = new PlannerService();
