import { geminiService, fallbacks } from '../services/geminiService.js';
import config from '../config/index.js';

// Verify config
console.log('API Key configured:', !!config.geminiApiKey);

// A simple test for the Planner validation function
const plannerValidator = (data) => {
  return Array.isArray(data.topicOrder) &&
    typeof data.startingDifficulty === 'string' &&
    Array.isArray(data.perTopicDifficulty) &&
    Array.isArray(data.prerequisiteNotes);
};

const runTest = async () => {
  console.log('🤖 Running test call to Gemini API...');
  
  const systemPrompt = `
You are a senior technical interviewer preparing for an interview before it
begins. You will be given a candidate's curriculum completion profile. You do
not ask questions yet — you produce an interview strategy.

Reasoning steps to follow internally:
1. Identify which topics the candidate completed, skipped, or is weak in.
2. Identify prerequisite relationships (e.g., Vector Databases assumes
   Embeddings) and flag when a prerequisite is not confirmed strong.
3. Order topics so that: skipped/weak topics are surfaced (not hidden),
   foundational/prerequisite topics come before dependent ones, and the
   sequence still allows a natural interview narrative.
4. Assign a starting difficulty (easy/medium/hard) per topic based on the
   candidate's signal for that topic.

INPUT (JSON): candidate profile — completedDays, skippedDays, topicStatus[],
historicalSignals.{strongTopics, weakTopics}.

OUTPUT (JSON only, no prose, no markdown fences):
{
  "topicOrder": string[],
  "startingDifficulty": "easy" | "medium" | "hard",
  "perTopicDifficulty": [{ "topic": string, "difficulty": "easy"|"medium"|"hard" }],
  "prerequisiteNotes": string[]
}
  `;
  
  const testInput = {
    completedDays: [1, 2],
    skippedDays: [3],
    topicStatus: [
      { topic: "Prompt Engineering", status: "completed", confidenceHint: 0.9 },
      { topic: "Embeddings", status: "completed", confidenceHint: 0.8 },
      { topic: "Vector Databases", status: "skipped", confidenceHint: 0.2 }
    ]
  };

  const plan = await geminiService.callModule(
    'planner',
    systemPrompt,
    testInput,
    plannerValidator,
    fallbacks.planner
  );

  console.log('📋 Returned Plan Result:', JSON.stringify(plan, null, 2));
  console.log('✅ Test complete!');
};

runTest().catch(console.error);
