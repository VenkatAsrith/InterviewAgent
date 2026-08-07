import mongoose from 'mongoose';

const communicationMetricsSchema = new mongoose.Schema({
  reasoningDepth: { type: String, enum: ["high", "medium", "low"], default: "medium" },
  tradeOffAwareness: { type: Boolean, default: false },
  clarity: { type: String, enum: ["high", "medium", "low"], default: "medium" }
}, { _id: false });

const evaluationSchema = new mongoose.Schema({
  correctness: { 
    type: String, 
    enum: ["correct", "partially_correct", "incorrect"], 
    required: true 
  },
  missingConcepts: [String],
  misconceptions: [String],
  extractedConcepts: [String],
  intent: { type: String },
  confidenceScore: { type: Number },
  communicationQuality: { 
    type: String, 
    enum: ["strong", "moderate", "weak"], 
    required: true 
  },
  communicationMetrics: communicationMetricsSchema,
  difficultySignal: { 
    type: String, 
    enum: ["increase", "hold", "decrease"], 
    required: true 
  },
  reasoning: { type: String, required: true }
}, { _id: false });

const interviewHistorySchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  turnIndex: { type: Number, required: true },
  topic: { type: String, required: true },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
  questionId: { type: String, required: true },
  questionText: { type: String, required: true },
  expectedConcepts: [String],
  answerText: { type: String },
  isFollowUp: { type: Boolean, required: true, default: false },
  evaluation: evaluationSchema
}, { timestamps: { createdAt: true, updatedAt: false } });

// Indexes: { sessionId: 1, turnIndex: 1 }
interviewHistorySchema.index({ sessionId: 1, turnIndex: 1 });

const InterviewHistory = mongoose.model('InterviewHistory', interviewHistorySchema);
export default InterviewHistory;
