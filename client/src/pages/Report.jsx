import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import {
  Loader2, AlertCircle, ArrowLeft, Award, CheckCircle,
  AlertTriangle, ShieldCheck, Compass, FileText,
  Activity, ListChecks, History, TrendingUp, Sparkles
} from 'lucide-react';
import ReplayTimeline from '../components/ReplayTimeline.jsx';

// ── Recommendation config ─────────────────────────────────────────
const REC = {
  strong_hire:       { color: '#10D48E', glow: 'rgba(16,212,142,0.12)',   border: 'rgba(16,212,142,0.2)',   label: 'Strong Hire',        action: 'Extend immediate formal offer. Candidate demonstrated top-tier engineering maturity and trade-off awareness.' },
  hire:              { color: '#3B82F6', glow: 'rgba(59,130,246,0.12)',   border: 'rgba(59,130,246,0.25)',  label: 'Hire',               action: 'Proceed with standard hiring processes. Candidate showed stable conceptual foundations and clear technical vocabulary.' },
  hire_with_mentoring:{ color:'#6366F1', glow: 'rgba(99,102,241,0.12)',   border: 'rgba(99,102,241,0.25)',  label: 'Hire with Mentoring', action: 'Approve hire conditional on mentoring. Flag knowledge gaps to the engineering lead for support during onboarding.' },
  borderline:        { color: '#F59E0B', glow: 'rgba(245,158,11,0.12)',   border: 'rgba(245,158,11,0.2)',   label: 'Borderline',         action: 'Review timelines manually. Assign a targeted take-home assessment on retrieval optimization to resolve doubts.' },
  no_hire:           { color: '#EF4444', glow: 'rgba(239,68,68,0.12)',    border: 'rgba(239,68,68,0.2)',    label: 'No Hire',            action: 'Do not proceed. Share structured feedback and custom upskilling roadmaps on vector optimization and agent design.' }
};

const RATING_COLOR = { strong: '#10D48E', moderate: '#F59E0B', weak: '#F43F5E', not_assessed: '#6B677A' };

// ── Shared card wrapper ───────────────────────────────────────────
const Card = ({ children, className = '', style = {} }) => (
  <div className={`surface-card p-7 ${className}`} style={style}>{children}</div>
);

const SectionTitle = ({ icon: Icon, title, iconColor = '#3B82F6' }) => (
  <div className="flex items-center gap-2.5 mb-5">
    <div className="h-7 w-7 rounded-lg flex items-center justify-center" style={{ background: `${iconColor}18`, border: `1px solid ${iconColor}30` }}>
      <Icon className="h-3.5 w-3.5" style={{ color: iconColor }} />
    </div>
    <h3 className="font-heading font-bold text-sm text-textPrimary tracking-tight">{title}</h3>
  </div>
);

export default function Report() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.fetchReport(sessionId)
      .then(data => { setReport(data); setLoading(false); })
      .catch(err => {
        console.error('Error fetching report:', err);
        setError(err.message || 'Failed to load report. Ensure assessment is completed.');
        setLoading(false);
      });
  }, [sessionId]);

  if (loading) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <div className="h-12 w-12 rounded-full flex items-center justify-center animate-pink-pulse"
        style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }}>
        <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#3B82F6' }} />
      </div>
      <span className="text-xs font-code tracking-wide" style={{ color: '#6B677A' }}>Generating structured recruiter report...</span>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="surface-card max-w-md w-full p-7 text-center space-y-5">
        <div className="h-12 w-12 rounded-full mx-auto flex items-center justify-center"
          style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)' }}>
          <AlertCircle className="h-5 w-5" style={{ color: '#EF4444' }} />
        </div>
        <h3 className="font-heading font-bold text-base">Report Not Available</h3>
        <p className="text-xs leading-relaxed" style={{ color: '#6B677A' }}>{error}</p>
        <div className="flex gap-3">
          <button onClick={() => navigate('/candidates')}
            className="flex-1 surface-card py-2.5 text-xs font-semibold hover:border-white/10 transition-colors rounded-pill">
            Candidates List
          </button>
          <button onClick={() => window.location.reload()}
            className="flex-1 pink-pill text-white py-2.5 text-xs font-semibold"
            style={{ boxShadow: '0 4px 20px rgba(59,130,246,0.3)' }}>
            Retry
          </button>
        </div>
      </div>
    </div>
  );

  const rec  = report.recommendation || { label: 'borderline', overallCompetencyScore: 70, supportingStrengths: [], supportingGaps: [] };
  const cfg  = REC[rec.label] || REC.borderline;
  const avgSkillsScore = report.skillRadar?.length > 0
    ? Math.round(report.skillRadar.reduce((s, i) => s + i.score, 0) / report.skillRadar.length) : 50;
  const problemSolvingRating = report.problemSolving  || 'moderate';
  const architectureThinking = report.systemDesign    || 'moderate';
  const aiEngineering        = report.aiEngineering   || 'moderate';

  return (
    <div className="min-h-screen bg-background text-textPrimary font-body"
      style={{ paddingTop: '32px', paddingBottom: '60px', paddingLeft: '24px', paddingRight: '24px' }}>

      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/3 w-[600px] h-[400px] rounded-full blur-[140px]"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[400px] rounded-full blur-[160px]"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)' }} />
      </div>

      <div className="max-w-5xl mx-auto space-y-6 relative z-10">

        {/* ── Nav bar ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-between pb-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <button onClick={() => { api.logout(); navigate('/candidates'); }}
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
            style={{ color: '#6B677A' }}
            onMouseEnter={e => e.currentTarget.style.color = '#F8FAFC'}
            onMouseLeave={e => e.currentTarget.style.color = '#6B677A'}>
            <ArrowLeft className="h-3.5 w-3.5" /> Candidate Registry
          </button>
          <div className="flex items-center gap-2 text-xs font-code" style={{ color: '#6B677A' }}>
            <FileText className="h-3.5 w-3.5" style={{ color: '#3B82F6' }} />
            <span>Recruiter Doc: {sessionId}</span>
          </div>
        </div>

        {/* ── Hiring Recommendation Banner ─────────────────────────── */}
        <div className="rounded-3xl p-8 flex flex-col md:flex-row justify-between gap-6 relative overflow-hidden"
          style={{ background: `${cfg.glow}`, border: `1px solid ${cfg.border}` }}>
          {/* Glow orb */}
          <div className="absolute top-[-40px] right-[-40px] w-[200px] h-[200px] rounded-full blur-[80px] pointer-events-none"
            style={{ background: `${cfg.color}20` }} />

          <div className="space-y-3 z-10">
            <div className="flex items-center gap-2">
              <span className="badge" style={{
                background: `${cfg.color}18`, color: cfg.color,
                border: `1px solid ${cfg.color}30`, borderRadius: '9999px'
              }}>
                <ShieldCheck className="h-2.5 w-2.5" /> Hiring Recommendation
              </span>
            </div>
            <h1 className="font-heading font-semibold text-3xl" style={{ color: cfg.color }}>
              {cfg.label}
            </h1>
            <p className="text-xs font-light leading-relaxed max-w-lg" style={{ color: '#6B677A' }}>
              Standardized recommendation based on evaluated technical knowledge limits, missing concept count, and communication clarity.
            </p>
          </div>

          {/* Evidence card */}
          <div className="rounded-2xl p-5 space-y-3 text-xs z-10 min-w-[260px]"
            style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div>
              <span className="font-semibold uppercase tracking-wider text-[9px] font-code block mb-2"
                style={{ color: '#6B677A' }}>Supporting Strengths</span>
              <ul className="space-y-1">
                {rec.supportingStrengths?.map((s, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-textPrimary font-light">
                    <span className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#10D48E' }} />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            {rec.supportingGaps?.length > 0 && (
              <>
                <div className="h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
                <div>
                  <span className="font-semibold uppercase tracking-wider text-[9px] font-code block mb-2" style={{ color: '#F59E0B' }}>Identified Concerns</span>
                  <ul className="space-y-1">
                    {rec.supportingGaps.map((g, i) => (
                      <li key={i} className="flex items-start gap-1.5 font-light" style={{ color: '#F59E0B' }}>
                        <span className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#F59E0B' }} />
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Primary 3-col grid ─────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-5">

          {/* Recruiter Narrative */}
          <Card className="md:col-span-3 flex flex-col gap-5">
            <SectionTitle icon={Award} title="Recruiter Executive Narrative" />
            <p className="text-sm leading-relaxed font-light italic flex-1"
              style={{ color: '#9B9BA8' }}>
              "{report.narrativeSummary}"
            </p>

            {/* Core metrics matrix */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl p-4 text-xs"
              style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
              {[
                { label: 'System Design',      val: architectureThinking },
                { label: 'Problem Solving',    val: problemSolvingRating },
                { label: 'Competency Score',   val: null, score: rec.overallCompetencyScore },
                { label: 'AI Engineering',     val: aiEngineering,        extra: `(${avgSkillsScore}/100)` }
              ].map(({ label, val, score, extra }) => (
                <div key={label}>
                  <span className="block mb-1 font-code text-[9px] uppercase tracking-wider" style={{ color: '#6B677A' }}>{label}</span>
                  {score !== undefined ? (
                    <span className="font-bold text-sm px-2 py-0.5 rounded-lg" style={{ background: `${cfg.color}15`, color: cfg.color }}>
                      {score}/100
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 font-semibold capitalize">
                      <span className="h-2 w-2 rounded-full" style={{ background: RATING_COLOR[val] || '#6B677A' }} />
                      <span style={{ color: RATING_COLOR[val] || '#6B677A' }}>{val} {extra}</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Radar chart */}
          <Card className="md:col-span-2 flex flex-col items-center justify-center">
            <span className="font-code text-[9px] uppercase tracking-widest mb-4" style={{ color: '#6B677A' }}>Competency Map</span>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="68%" data={report.skillRadar}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: '#6B677A', fontSize: 9 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6B677A', fontSize: 8 }} />
                  <Radar name="Candidate" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.15}
                    strokeWidth={1.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* ── Strengths & Gaps ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card>
            <SectionTitle icon={CheckCircle} title="Technical Core Strengths" iconColor="#10D48E" />
            <ul className="space-y-2.5">
              {report.technicalStrengths?.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-xs font-light" style={{ color: '#C4C2CC' }}>
                  <span className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#10D48E' }} />
                  {s}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <SectionTitle icon={AlertTriangle} title="Target Concept Gaps" iconColor="#F59E0B" />
            <ul className="space-y-2.5">
              {report.needsImprovement?.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-xs font-light" style={{ color: '#C4C2CC' }}>
                  <span className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#F59E0B' }} />
                  {g}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* ── Competency Mastery Breakdown ─────────────────────────── */}
        {rec.competencyBreakdown && Object.keys(rec.competencyBreakdown).length > 0 && (
          <Card>
            <SectionTitle icon={Activity} title="Live Competency Mastery Breakdown" iconColor="#9B5DE5" />
            <p className="text-[11px] mb-5 font-light" style={{ color: '#6B677A' }}>
              Per-topic mastery levels tracked dynamically throughout the interview, reflecting real-time knowledge progression.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(rec.competencyBreakdown).map(([topic, score]) => {
                const pct   = Math.max(0, Math.min(100, Number(score)));
                const color = pct >= 70 ? '#10D48E' : pct >= 50 ? '#F59E0B' : '#F43F5E';
                const lbl   = pct >= 70 ? 'Proficient' : pct >= 50 ? 'Developing' : 'Needs Work';
                return (
                  <div key={topic} className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-textPrimary">{topic}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-code text-[8px] font-bold uppercase tracking-wider" style={{ color }}>{lbl}</span>
                        <span className="font-bold text-xs font-code" style={{ color }}>{pct}/100</span>
                      </div>
                    </div>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}80, ${color})` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* ── Evidence Log ─────────────────────────────────────────── */}
        {rec.evidenceItems?.length > 0 && (
          <Card>
            <SectionTitle icon={ListChecks} title="Evaluation Evidence Log" iconColor="#9B5DE5" />
            <ul className="space-y-2">
              {rec.evidenceItems.map((item, i) => {
                const isPos  = item.startsWith('✓');
                const isGap  = item.startsWith('✗');
                const clr    = isPos ? '#10D48E' : isGap ? '#F43F5E' : '#F59E0B';
                return (
                  <li key={i} className="flex items-start gap-2 text-xs font-code font-light" style={{ color: clr }}>
                    <span className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: clr }} />
                    {item}
                  </li>
                );
              })}
            </ul>
          </Card>
        )}

        {/* ── Strategic Hiring Actions & Learning Roadmap ───────────── */}
        <Card>
          <SectionTitle icon={Compass} title="Strategic Hiring Actions & Learning Roadmap" iconColor="#3B82F6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-2xl p-5 text-xs"
            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="space-y-2.5 font-light leading-relaxed pr-6"
              style={{ borderRight: '1px solid rgba(255,255,255,0.05)', color: '#9B9BA8' }}>
              <p className="font-bold text-[9px] uppercase tracking-widest font-code mb-2" style={{ color: '#6B677A' }}>Hiring Action Guideline</p>
              <p className="italic text-textPrimary">"{cfg.action}"</p>
              <p style={{ color: '#6B677A' }}>Please forward this document and final scoring parameters to the department manager for technical review.</p>
            </div>
            <div className="space-y-2.5 font-light" style={{ color: '#9B9BA8' }}>
              <p className="font-bold text-[9px] uppercase tracking-widest font-code mb-2" style={{ color: '#6B677A' }}>AI Upskilling Roadmap</p>
              {(rec.learningRoadmap?.length > 0 || report.learningRoadmap?.length > 0) ? (
                <ul className="space-y-1.5">
                  {(rec.learningRoadmap?.length > 0 ? rec.learningRoadmap : report.learningRoadmap).map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#3B82F6' }} />
                      <span style={{ color: '#C4C2CC' }}>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="italic" style={{ color: '#6B677A' }}>No custom upskilling roadmap items compiled.</p>
              )}
            </div>
          </div>
        </Card>

        {/* ── AI Decision Audit Trail ───────────────────────────────── */}
        <Card>
          <div className="flex items-center justify-between pb-5 mb-1"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <SectionTitle icon={History} title="AI Decision Audit Trail" iconColor="#6366F1" />
            <span className="text-[9px] font-code uppercase tracking-wider" style={{ color: '#6B677A' }}>
              Full state-machine log · Click to expand
            </span>
          </div>
          <ReplayTimeline sessionId={sessionId} />
        </Card>

      </div>
    </div>
  );
}
