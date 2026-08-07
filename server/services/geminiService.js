import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config/index.js';

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(config.geminiApiKey);

// Fallback objects for each module in case of failure
export const fallbacks = {
  planner: {
    topicOrder: ["Prompt Engineering", "Embeddings & Similarity", "Vector Databases", "RAG Architectures"],
    startingDifficulty: "medium",
    perTopicDifficulty: [
      { topic: "Prompt Engineering", difficulty: "medium" },
      { topic: "Embeddings & Similarity", difficulty: "medium" },
      { topic: "Vector Databases", difficulty: "medium" },
      { topic: "RAG Architectures", difficulty: "medium" }
    ],
    prerequisiteNotes: ["Degraded mode fallback: loaded static plan due to AI failure."]
  },
  questionGenerator: {
    questionText: "Can you explain the core concepts of this topic and some of the key trade-offs involved?",
    expectedConcepts: ["architecture", "performance", "trade-offs"]
  },
  evaluator: {
    correctness: "partially_correct",
    missingConcepts: [],
    communicationQuality: "moderate",
    difficultySignal: "hold",
    reasoning: "Degraded mode fallback: evaluation could not be processed, assumed neutral score."
  },
  followUp: {
    shouldFollowUp: false,
    followUpQuestion: null
  },
  intent: {
    intent: "correct_attempt",
    reasoning: "Degraded mode fallback: intent analyzer failed."
  },
  conceptExtractor: {
    extractedConcepts: []
  },
  gapDetector: {
    missingConcepts: [],
    misconceptions: []
  },
  communication: {
    communicationQuality: "moderate",
    reasoningDepth: "medium",
    tradeOffAwareness: false,
    clarity: "medium"
  },
  confidence: {
    confidenceScore: 0.5
  },
  report: {
    technicalStrengths: ["General AI Concept Knowledge"],
    needsImprovement: ["Specific Implementation Details"],
    communication: "moderate",
    systemDesign: "moderate",
    narrativeSummary: "The candidate completed the interview. Detailed evaluation is limited due to service fallback.",
    skillRadar: [
      { skill: "Prompt Engineering", score: 60 },
      { skill: "Embeddings & Similarity", score: 60 },
      { skill: "Vector Databases", score: 60 },
      { skill: "RAG Architectures", score: 60 }
    ]
  }
};

/**
 * Standard safety prompt appended to every module
 */
const SAFETY_GUARDRAIL = `
SYSTEM (appended to every module prompt):
Respond with strictly valid JSON matching the schema given. No markdown code fences, no explanatory prose before or after the JSON, no trailing commas.
If you cannot confidently produce a field, use a reasonable empty value (empty array/string) rather than omitting the field. Do not include any content unrelated to a professional technical interview.
`;

/**
 * Clean model output from potential markdown code block formatting
 */
function cleanJSONString(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

/**
 * Service to handle all interactions with the Gemini API with built-in resilience.
 */
class GeminiService {
  constructor() {
    this.modelName = 'gemini-flash-latest';
  }

  /**
   * Calls the Gemini API and parses the response as JSON with schema validation and retry logic.
   */
  async callModule(moduleName, systemPrompt, inputData, validatorFn, fallbackObj) {
    const startTime = Date.now();
    const model = genAI.getGenerativeModel({
      model: this.modelName,
      systemInstruction: systemPrompt + "\n" + SAFETY_GUARDRAIL
    });

    const userPrompt = JSON.stringify(inputData);
    let attempt = 1;
    let responseText = '';

    try {
      // First attempt
      const result = await model.generateContent(userPrompt);
      responseText = cleanJSONString(result.response.text());
      let parsedData = JSON.parse(responseText);

      // Validate schema
      if (validatorFn(parsedData)) {
        this.logInvocation(moduleName, startTime, true, false);
        return parsedData;
      }
      
      console.warn("⚠️ [GeminiService] Response failed validation. Raw text:", responseText);
      throw new Error("Schema validation failed on first attempt");

    } catch (firstError) {
      console.warn(`⚠️ [GeminiService] Attempt 1 failed for module ${moduleName}: ${firstError.message}. Retrying...`);
      attempt = 2;

      try {
        // Second attempt with corrective prompt
        const correctivePrompt = `${userPrompt}\n\nERROR: Your previous response was invalid: "${responseText}". Ensure your output matches the schema exactly and is valid JSON.`;
        const result = await model.generateContent(correctivePrompt);
        responseText = cleanJSONString(result.response.text());
        let parsedData = JSON.parse(responseText);

        if (validatorFn(parsedData)) {
          this.logInvocation(moduleName, startTime, true, true);
          return parsedData;
        }

        console.warn("⚠️ [GeminiService] Response failed validation on retry. Raw text:", responseText);
        throw new Error("Schema validation failed on second attempt");

      } catch (secondError) {
        console.error(`🚨 [GeminiService] Degraded Mode triggered for ${moduleName}: ${secondError.message}`);
        this.logInvocation(moduleName, startTime, false, true);
        return fallbackObj;
      }
    }
  }

  /**
   * Log standard structured info
   */
  logInvocation(module, startTime, success, retried) {
    const latencyMs = Date.now() - startTime;
    console.log(JSON.stringify({
      event: 'gemini_invocation',
      module,
      latencyMs,
      success,
      retried,
      timestamp: new Date().toISOString()
    }));
  }
}

export const geminiService = new GeminiService();
