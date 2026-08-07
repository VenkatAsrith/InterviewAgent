import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { 
  Loader2, AlertCircle, ArrowLeft, Award, CheckCircle, 
  AlertTriangle, ShieldCheck, Terminal, Compass, Briefcase, FileText
} from 'lucide-react';

export default function Report() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.fetchReport(sessionId)
      .then(data => {
        setReport(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching report:', err);
        setError(err.message || 'Failed to load report. Ensure assessment is completed.');
        setLoading(false);
      });
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-textPrimary flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <span className="text-textSecondary text-sm font-medium font-code">Generating structured recruiter report...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-textPrimary flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-white/5 rounded-2xl p-6 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-danger mx-auto" />
          <h3 className="font-heading font-semibold text-lg">Evaluation Report Not Available</h3>
          <p className="text-textSecondary text-sm">{error}</p>
          <div className="flex gap-2">
            <button 
              onClick={() => navigate('/candidates')}
              className="flex-1 bg-surface hover:bg-surface/80 border border-white/5 py-2 rounded-xl text-xs font-semibold transition"
            >
              Candidates List
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="flex-1 bg-primary hover:bg-primary/95 text-white py-2 rounded-xl text-xs font-semibold transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const recColors = {
    strong_hire: { bg: 'bg-success/5', border: 'border-success/15', text: 'text-success', title: 'Strong Hire', action: 'Extend immediate formal offer. Candidate demonstrated top-tier engineering maturity and trade-off awareness.' },
    hire: { bg: 'bg-primary/5', border: 'border-primary/15', text: 'text-primary', title: 'Hire', action: 'Proceed with standard hiring processes. Candidate showed stable conceptual foundations and clear technical vocabulary.' },
    hire_with_mentoring: { bg: 'bg-indigo-500/5', border: 'border-indigo-500/15', text: 'text-indigo-400', title: 'Hire with Mentoring', action: 'Approve hire conditional on mentoring. Flag knowledge gaps to the engineering lead for support during onboarding.' },
    borderline: { bg: 'bg-warning/5', border: 'border-warning/15', text: 'text-warning', title: 'Borderline', action: 'Review interview timelines manually. Assign a targeted take-home assessment on retrieval optimization to resolve doubts.' },
    no_hire: { bg: 'bg-danger/5', border: 'border-danger/15', text: 'text-danger', title: 'No Hire', action: 'Do not proceed. Share structured feedback and custom upskilling roadmaps on vector optimization and agent design.' }
  };

  const rec = report.recommendation || { label: 'borderline', overallCompetencyScore: 70, supportingStrengths: [], supportingGaps: [] };
  const color = recColors[rec.label] || recColors.borderline;

  // Access technical indicators directly from DB Report document
  const avgSkillsScore = report.skillRadar?.length > 0 
    ? Math.round(report.skillRadar.reduce((sum, item) => sum + item.score, 0) / report.skillRadar.length)
    : 50;

  const problemSolvingRating = report.problemSolving || 'moderate';
  const architectureThinking = report.systemDesign || 'moderate';
  const aiEngineering = report.aiEngineering || 'moderate';

  return (
    <div className="min-h-screen bg-background text-textPrimary py-12 px-6 relative selection:bg-primary selection:text-white font-body">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Navigation Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <button 
            onClick={() => {
              api.logout();
              navigate('/candidates');
            }}
            className="text-textSecondary hover:text-white text-xs font-semibold uppercase tracking-wider transition flex items-center gap-1"
          >
            <ArrowLeft className="h-4 w-4" /> Candidate Registry
          </button>
          
          <div className="flex items-center gap-2 text-textSecondary text-xs font-code">
            <FileText className="h-4 w-4 text-primary" />
            <span>Recruiter Document: {sessionId}</span>
          </div>
        </div>

        {/* Hiring Recommendation Banner */}
        <div className={`border rounded-3xl p-8 flex flex-col md:flex-row justify-between gap-6 ${color.bg} ${color.border}`}>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-textSecondary text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className={`h-5 w-5 ${color.text}`} />
              <span>Hiring Recommendation Rubric</span>
            </div>
            <h1 className={`text-4xl font-heading font-black tracking-tight ${color.text}`}>
              {color.title}
            </h1>
            <p className="text-textSecondary text-sm max-w-lg font-light leading-relaxed">
              Standardized recommendation based on evaluated technical knowledge limits, missing concept count, and communication clarity.
            </p>
          </div>

          {/* Evidence Card */}
          <div className="bg-background/40 border border-white/5 rounded-2xl p-5 md:min-w-[280px] space-y-3 text-xs">
            <div>
              <span className="text-textSecondary block mb-1">Supporting Strengths</span>
              <ul className="list-disc pl-4 text-white font-medium">
                {rec.supportingStrengths.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            {rec.supportingGaps?.length > 0 && (
              <>
                <div className="h-px bg-white/5"></div>
                <div>
                  <span className="text-warning font-semibold block mb-1">Identified Concerns</span>
                  <ul className="list-disc pl-4 text-warning">
                    {rec.supportingGaps.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Primary Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          
          {/* Recruiter Evaluation Narrative */}
          <div className="md:col-span-3 bg-surface border border-white/5 rounded-3xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h3 className="font-heading font-semibold text-base text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" /> Recruiter Executive Narrative
              </h3>
              <p className="text-white text-base leading-relaxed font-light italic">
                "{report.narrativeSummary}"
              </p>
            </div>

             {/* Core Competency Matrix */}
            <div className="grid grid-cols-2 gap-4 bg-background/50 border border-white/5 rounded-2xl p-4 text-xs font-code">
              <div>
                <span className="text-textSecondary block mb-1">System Design</span>
                <span className="text-white font-semibold capitalize flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${architectureThinking === 'strong' ? 'bg-success' : architectureThinking === 'moderate' ? 'bg-warning' : 'bg-danger'}`}></span>
                  {architectureThinking}
                </span>
              </div>
              <div>
                <span className="text-textSecondary block mb-1">Problem Solving</span>
                <span className="text-white font-semibold capitalize flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${problemSolvingRating === 'strong' ? 'bg-success' : problemSolvingRating === 'moderate' ? 'bg-warning' : 'bg-danger'}`}></span>
                  {problemSolvingRating}
                </span>
              </div>
              <div className="h-px bg-white/5 col-span-2 my-1"></div>
              <div>
                <span className="text-textSecondary block mb-1">Competency Score</span>
                <span className="text-white font-semibold flex items-center gap-1.5">
                  <span className="px-2 py-0.5 bg-primary/10 border border-primary/20 text-primary font-bold rounded">
                    {rec.overallCompetencyScore || 70}/100
                  </span>
                </span>
              </div>
              <div>
                <span className="text-textSecondary block mb-1">AI Engineering Rating</span>
                <span className="text-white font-semibold capitalize flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${aiEngineering === 'strong' ? 'bg-success' : aiEngineering === 'moderate' ? 'bg-warning' : 'bg-danger'}`}></span>
                  {aiEngineering} ({avgSkillsScore}/100)
                </span>
              </div>
            </div>
          </div>

          {/* Recharts Skill Radar Chart */}
          <div className="md:col-span-2 bg-surface border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center min-h-[300px]">
            <h3 className="font-heading font-semibold text-xs text-textSecondary uppercase tracking-wider mb-4">Competency Map</h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="68%" data={report.skillRadar}>
                  <PolarGrid stroke="#ffffff10" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 9 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 8 }} />
                  <Radar name="Candidate" dataKey="score" stroke="#4F7DFF" fill="#4F7DFF" fillOpacity={0.15} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Strengths & Gaps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface border border-white/5 rounded-3xl p-8 space-y-4">
            <h3 className="font-heading font-semibold text-base text-success flex items-center gap-2 border-b border-white/5 pb-2.5">
              <CheckCircle className="h-4 w-4" /> Technical Core Strengths
            </h3>
            <ul className="space-y-2.5">
              {report.technicalStrengths.map((s, idx) => (
                <li key={idx} className="text-white text-xs font-light flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-success mt-1.5 flex-shrink-0"></span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface border border-white/5 rounded-3xl p-8 space-y-4">
            <h3 className="font-heading font-semibold text-base text-warning flex items-center gap-2 border-b border-white/5 pb-2.5">
              <AlertTriangle className="h-4 w-4" /> Target Concept Gaps
            </h3>
            <ul className="space-y-2.5">
              {report.needsImprovement.map((g, idx) => (
                <li key={idx} className="text-white text-xs font-light flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-warning mt-1.5 flex-shrink-0"></span>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Next Steps / Strategic Hiring Actions */}
        <div className="bg-surface border border-white/5 rounded-3xl p-8 space-y-4">
          <h3 className="font-heading font-semibold text-base text-white flex items-center gap-2">
            <Compass className="h-5 w-5 text-primary" /> Strategic Hiring Actions & Learning Roadmap
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-background/50 border border-white/5 rounded-2xl p-5 text-xs">
            <div className="space-y-2.5 font-light leading-relaxed text-textSecondary border-r border-white/5 pr-6">
              <p className="text-white font-semibold text-xs uppercase tracking-wider">Hiring Action Guideline</p>
              <p className="italic text-white">
                "{color.action}"
              </p>
              <p>
                Please forward this document and final scoring parameters to the department manager for technical review.
              </p>
            </div>
            <div className="space-y-2.5 font-light text-textSecondary">
              <p className="text-white font-semibold text-xs uppercase tracking-wider">AI Upskilling Roadmap</p>
              {report.learningRoadmap && report.learningRoadmap.length > 0 ? (
                <ul className="space-y-1.5 list-disc pl-4 text-white">
                  {report.learningRoadmap.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="italic">No custom upskilling roadmap items compiled.</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
