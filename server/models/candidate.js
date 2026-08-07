import mongoose from 'mongoose';

const topicStatusSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  status: { 
    type: String, 
    enum: ["completed", "skipped", "in_progress", "not_started"], 
    required: true 
  },
  confidenceHint: { type: Number, min: 0, max: 1 }
}, { _id: false });

const candidateSchema = new mongoose.Schema({
  candidateId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  college: { type: String },
  degree: { type: String },
  github: { type: String },
  linkedin: { type: String },
  cohort: { type: String },
  status: { type: String, enum: ["registered", "verified"], default: "registered" },
  curriculumProgress: {
    completedDays: [Number],
    skippedDays: [Number],
    topicStatus: [topicStatusSchema]
  },
  historicalSignals: {
    strongTopics: [String],
    weakTopics: [String]
  }
}, { timestamps: true });

const Candidate = mongoose.model('Candidate', candidateSchema);
export default Candidate;
