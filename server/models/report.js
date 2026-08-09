import mongoose from 'mongoose';

const skillRadarSchema = new mongoose.Schema({
  skill: { type: String, required: true },
  score: { type: Number, required: true, min: 0, max: 100 }
}, { _id: false });

const recommendationSchema = new mongoose.Schema({
  label: { 
    type: String, 
    enum: ["strong_hire", "hire", "hire_with_mentoring", "borderline", "no_hire"], 
    required: true 
  },
  overallCompetencyScore: { type: Number, required: true, default: 70 },
  supportingStrengths: [String],
  supportingGaps: [String],
  // Phase 3: per-topic competency breakdown, dynamic roadmap, and evidence
  competencyBreakdown: { type: Map, of: Number, default: {} },
  learningRoadmap: [String],
  evidenceItems: [String]
}, { _id: false });

const reportSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  candidateId: { type: String, required: true, index: true },
  technicalStrengths: [String],
  needsImprovement: [String],
  communication: { type: String, enum: ["strong", "moderate", "weak"], required: true },
  systemDesign: { 
    type: String, 
    enum: ["strong", "moderate", "weak", "not_assessed"], 
    required: true,
    default: "not_assessed" 
  },
  problemSolving: { type: String, enum: ["strong", "moderate", "weak"], default: "moderate" },
  aiEngineering: { type: String, enum: ["strong", "moderate", "weak"], default: "moderate" },
  learningRoadmap: [String],
  narrativeSummary: { type: String, required: true },
  recommendation: recommendationSchema,
  skillRadar: [skillRadarSchema]
}, { timestamps: true });

const Report = mongoose.model('Report', reportSchema);
export default Report;
