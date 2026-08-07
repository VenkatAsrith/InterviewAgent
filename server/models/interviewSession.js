import mongoose from 'mongoose';

const perTopicDifficultySchema = new mongoose.Schema({
  topic: { type: String, required: true },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true }
}, { _id: false });

const timelineEventSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  eventType: { 
    type: String, 
    enum: ["question", "answer", "follow_up", "evaluation", "topic_change"], 
    required: true 
  },
  summary: { type: String, required: true }
}, { _id: false });

const interviewSessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  candidateId: { type: String, required: true, index: true },
  status: { 
    type: String, 
    enum: ["planned", "in_progress", "completed", "abandoned"], 
    default: "planned",
    index: true
  },
  plan: {
    topicOrder: [String],
    startingDifficulty: { type: String, enum: ["easy", "medium", "hard"] },
    perTopicDifficulty: [perTopicDifficultySchema],
    prerequisiteNotes: [String]
  },
  currentState: {
    state: { 
      type: String, 
      enum: ["INITIALIZING", "PLANNING", "QUESTIONING", "WAITING_FOR_RESPONSE", "ANALYZING", "EVALUATING", "GENERATING_FOLLOWUP", "UPDATING_MEMORY", "DECISION", "NEXT_TOPIC", "GENERATING_REPORT", "COMPLETED"], 
      default: "INITIALIZING" 
    },
    currentTopicIndex: { type: Number, default: 0 },
    currentDifficulty: { type: String, enum: ["easy", "medium", "hard"] },
    followUpDepth: { type: Number, default: 0 },
    askedQuestionIds: [String],
    competencyMastery: { type: Map, of: Number, default: {} }
  },
  memory: {
    topicsCovered: [String],
    mistakes: [String],
    strongAreas: [String],
    weakAreas: [String],
    confidenceHistory: [Number],
    communicationSignals: [String],
    skippedConcepts: [String]
  },
  timeline: [timelineEventSchema],
  estimatedRemainingMinutes: { type: Number, default: 15 }
}, { timestamps: true });

// Compound index as defined in requirements
interviewSessionSchema.index({ candidateId: 1, status: 1 });

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;
