import fs from 'fs';
import path from 'path';
import { geminiService } from './geminiService.js';
import { questionGeneratorPrompt } from '../prompts/questionGenerator.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const knowledgeBasePath = path.resolve(__dirname, '../data/knowledgeBase.json');
const knowledgeBase = JSON.parse(fs.readFileSync(knowledgeBasePath, 'utf8'));

class QuestionService {
  /**
   * Validates the generated question matches the schema structure.
   */
  validateQuestion(data) {
    if (!data) return false;
    return typeof data.questionText === 'string' && 
      data.questionText.trim() !== '' &&
      Array.isArray(data.expectedConcepts) && 
      data.expectedConcepts.every(c => typeof c === 'string');
  }

  /**
   * Deterministic template generator for E2E rate-limit degraded fallback mode.
   */
  compileFallbackQuestion(metadata, difficulty, style) {
    const scenario = metadata.realWorldApplications?.[0] || metadata.realWorldScenarios?.[0]
      || `working on a complex enterprise systems pipeline involving ${metadata.competencyName || metadata.topic}.`;
    const trade = metadata.tradeOffDiscussions?.[0] || metadata.tradeOffs?.[0] || `balancing latency overhead vs resource cost constraints`;
    const arch = metadata.architectureConsiderations?.[0] || `isolated layer encapsulation`;
    const scaling = metadata.scalingConsiderations?.[0] || `horizontal partition sharding`;
    const security = metadata.securityConsiderations?.[0] || `preventing credential leaks`;
    const skills = (metadata.expectedTechnicalSkills || metadata.expectedConcepts || []).slice(0, 3).join(', ');

    let questionText = `[Style: ${style}] ${scenario} Under ${difficulty} criteria, describe how you would design this system using ${skills}. Analyze the trade-offs regarding ${trade}.`;

    if (style === 'Debugging') {
      const bug = metadata.debuggingScenarios?.[0] || `unexpected memory leaks under concurrent workloads`;
      questionText = `[Style: Debugging] ${scenario} Suppose you hit a production failure state where "${bug}". How would you isolate and resolve this issue?`;
    } else if (style === 'System Design' || style === 'Architecture Review') {
      questionText = `[Style: Architecture] ${scenario} Describe the architecture you would establish. Detail how you would handle ${arch} and ${scaling} using skills: ${skills}.`;
    } else if (style === 'Performance Optimization') {
      const perf = metadata.performanceConsiderations?.[0] || `minimizing latency overhead`;
      questionText = `[Style: Optimization] ${scenario} Detail how you would optimize throughput. Specifically, explain how you would evaluate ${perf} while maintaining ${skills}.`;
    } else if (style === 'Failure Analysis') {
      const bug = metadata.debuggingScenarios?.[0] || `intermittent API connection resets`;
      questionText = `[Style: Failure Analysis] ${scenario} Review a potential breakdown where "${bug}". What architectural safeguards would you build to guarantee graceful degradation?`;
    }

    return {
      questionText,
      expectedConcepts: metadata.expectedTechnicalSkills || metadata.expectedConcepts || []
    };
  }

  /**
   * Generates or retrieves the next question for the session.
   */
  async generateQuestion({ topic, difficulty, interviewStyle, previousAnswer }) {
    // 1. Fetch competency metadata from knowledgeBase
    const topicMetadata = knowledgeBase.find(kb => 
      kb.topic.toLowerCase() === topic.toLowerCase() || 
      kb.competencyName.toLowerCase() === topic.toLowerCase()
    );
    if (!topicMetadata) {
      throw new Error(`Competency "${topic}" not found in knowledge base.`);
    }

    const style = interviewStyle || "Conceptual";

    // 2. Setup input for Gemini
    const inputData = {
      topicMetadata: {
        competencyName: topicMetadata.competencyName || topicMetadata.topic,
        learningObjectives: topicMetadata.learningObjectives,
        expectedConcepts: topicMetadata.expectedTechnicalSkills || topicMetadata.expectedConcepts || [],
        commonMisconceptions: topicMetadata.commonMisconceptions || [],
        realWorldScenarios: topicMetadata.realWorldApplications || topicMetadata.realWorldScenarios || [],
        architectureConsiderations: topicMetadata.architectureConsiderations || [],
        performanceConsiderations: topicMetadata.performanceConsiderations || [],
        scalingConsiderations: topicMetadata.scalingConsiderations || [],
        securityConsiderations: topicMetadata.securityConsiderations || [],
        tradeOffs: topicMetadata.tradeOffDiscussions || topicMetadata.tradeOffs || [],
        debuggingScenarios: topicMetadata.debuggingScenarios || []
      },
      difficulty,
      interviewStyle: style,
      previousAnswer: previousAnswer || null
    };

    // 3. Setup fallback generator
    const fallbackObj = this.compileFallbackQuestion(topicMetadata, difficulty, style);

    // 4. Call modules
    return await geminiService.callModule(
      'questionGenerator',
      questionGeneratorPrompt,
      inputData,
      this.validateQuestion,
      fallbackObj
    );
  }
}

export const questionService = new QuestionService();
