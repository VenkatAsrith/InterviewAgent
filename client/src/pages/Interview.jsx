import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { 
  Loader2, ArrowRight, Award, Zap, AlertCircle, HelpCircle, 
  Terminal, ShieldAlert, Cpu, CheckCircle2, ChevronRight, Activity, Clock
} from 'lucide-react';

export default function Interview() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answerText, setAnswerText] = useState('');
  
  // Phase state: 'loading' | 'strategy' | 'live'
  const [phase, setPhase] = useState('loading');
  const [planningStep, setPlanningStep] = useState(0);
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState(null);

  const planningSteps = [
    "Initializing assessment pipeline...",
    "Querying candidate upskilling registry...",
    "Extracting historical knowledge checkpoints...",
    "Mapping vector indexes and curriculum dependencies...",
    "Compiling adaptive question parameters...",
    "Operating system strategy compiled successfully!"
  ];

  // 1. Load Session on mount
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const sessionState = await api.fetchSessionState(sessionId);
        setSession(sessionState);

        if (sessionState.status === 'completed') {
          navigate(`/report/${sessionId}`);
          return;
        }

        // Animate planning steps sequentially
        let step = 0;
        const interval = setInterval(() => {
          if (step < planningSteps.length - 1) {
            step++;
            setPlanningStep(step);
          } else {
            clearInterval(interval);
            setPhase('strategy'); // Transition to Strategy Review
          }
        }, 1000);

        // Fetch question in background
        const activeQuestion = await api.fetchQuestion(sessionId);
        setQuestion(activeQuestion);

        return () => clearInterval(interval);
      } catch (err) {
        console.error('Error fetching session:', err);
        setError(err.message || 'Failed to initialize session.');
      }
    };

    fetchSession();
  }, [sessionId, navigate]);

  // Answer submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answerText.trim() || submitting) return;

    try {
      setSubmitting(true);
      setError(null);

      // Submit and evaluate
      const result = await api.submitAnswer(sessionId, question.questionId, answerText);
      setLastEvaluation(result.evaluation);
      setAnswerText('');

      // Reload session timeline and stats
      const updatedSession = await api.fetchSessionState(sessionId);
      setSession(updatedSession);

      // Show evaluator feedback screen
      setShowFeedback(true);

      setTimeout(() => {
        setShowFeedback(false);
        if (result.next.type === 'complete') {
          navigate(`/report/${sessionId}`);
        } else {
          setQuestion({
            questionId: result.next.questionId,
            questionText: result.next.questionText,
            topic: result.next.type === 'follow_up' ? question.topic : result.next.topic,
            difficulty: result.next.difficulty || session.currentState?.currentDifficulty || 'medium',
            isFollowUp: result.next.type === 'follow_up'
          });
        }
        setSubmitting(false);
      }, 3500); // 3.5 seconds feedback popup

    } catch (err) {
      console.error('Error submitting answer:', err);
      setError(err.message || 'Failed to score response.');
      setSubmitting(false);
    }
  };

  if (error && !session) {
    return (
      <div className="min-h-screen bg-background text-textPrimary flex items-center justify-center p-6">
        <div className="surface-card max-w-md w-full p-7 text-center space-y-5">
          <div className="h-12 w-12 rounded-full mx-auto flex items-center justify-center" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)' }}>
            <AlertCircle className="h-5 w-5" style={{ color: '#F43F5E' }} />
          </div>
          <h3 className="font-heading font-bold text-base">Platform Error</h3>
          <p className="text-xs" style={{ color: '#6B677A' }}>{error}</p>
          <button onClick={() => window.location.reload()} className="pink-pill text-white py-2.5 text-xs font-semibold w-full"
            style={{ boxShadow: '0 4px 20px rgba(59,130,246,0.3)' }}>Retry</button>
        </div>
      </div>
    );
  }

  // 2. PLANNING PHASE: Steps animation loader
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-background text-textPrimary flex items-center justify-center p-6 font-body">
        <div className="surface-card max-w-md w-full p-8 space-y-7">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl flex items-center justify-center animate-pink-pulse"
              style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }}>
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: '#3B82F6' }} />
            </div>
            <span className="text-[10px] font-code uppercase tracking-widest" style={{ color: '#6B677A' }}>AI Compiler active</span>
          </div>

          <div className="space-y-1">
            <h2 className="font-heading font-semibold text-xl tracking-tight">Planning Interview</h2>
            <p className="text-xs font-light" style={{ color: '#6B677A' }}>Analyzing candidate profile parameters to compile adaptive heuristics...</p>
          </div>

          <div className="space-y-3 font-code text-xs">
            {planningSteps.map((step, index) => {
              const isActive    = index === planningStep;
              const isCompleted = index < planningStep;
              return (
                <div key={index} className="flex items-start gap-2.5 transition duration-300"
                  style={{ color: isActive ? '#3B82F6' : isCompleted ? '#10D48E' : '#3D3A4A' }}>
                  <span className="mt-0.5">{isCompleted ? '✓' : isActive ? '▶' : '○'}</span>
                  <span>{step}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 3. STRATEGY REVIEW PANEL
  if (phase === 'strategy') {
    const totalTopics = session?.plan?.topicOrder?.length || 0;
    return (
      <div className="min-h-screen bg-background text-textPrimary flex items-center justify-center p-6 font-body relative overflow-hidden">
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute top-[-10%] left-[20%] w-[500px] h-[400px] rounded-full blur-[140px]"
            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)' }} />
        </div>

        <div className="surface-card max-w-2xl w-full p-8 space-y-6 relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }}>
              <Cpu className="h-5 w-5" style={{ color: '#3B82F6' }} />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-xl tracking-tight">Interview Plan Compiled</h2>
              <p className="text-[10px] font-code uppercase tracking-wider" style={{ color: '#6B677A' }}>AI Hiring Strategy Overview</p>
            </div>
          </div>

          <div className="space-y-4 text-xs rounded-2xl p-5" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div>
              <span className="block mb-1" style={{ color: '#6B677A' }}>Starting Difficulty Parameters</span>
              <span className="font-semibold text-textPrimary capitalize flex items-center gap-1">
                <Zap className="h-3.5 w-3.5" style={{ color: '#3B82F6' }} /> {session.plan.startingDifficulty} Difficulty
              </span>
            </div>
            <div className="h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
            <div>
              <span className="block mb-2" style={{ color: '#6B677A' }}>Assigned Assessable Topics ({totalTopics})</span>
              <div className="flex flex-wrap gap-1.5">
                {session.plan.topicOrder.map((t, i) => (
                  <span key={i} className="badge badge-pink">{t}</span>
                ))}
              </div>
            </div>
            {session.plan.prerequisiteNotes?.length > 0 && (
              <>
                <div className="h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
                <div>
                  <span className="font-semibold flex items-center gap-1 mb-1.5" style={{ color: '#F59E0B' }}>
                    <ShieldAlert className="h-3.5 w-3.5" /> Strategy Warnings
                  </span>
                  <div className="space-y-1.5 pl-3">
                    {session.plan.prerequisiteNotes.map((note, i) => (
                      <div key={i} className="flex gap-2 items-start text-xs" style={{ color: '#9B9BA8' }}>
                        <span className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#F59E0B' }} />
                        {note}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 text-xs">
            <button onClick={() => navigate('/candidates')}
              className="surface-card px-5 py-3 text-xs font-semibold transition-colors hover:border-white/10"
              style={{ color: '#6B677A' }}>
              Abort Session
            </button>
            <button onClick={() => setPhase('live')}
              className="flex-1 pink-pill text-white font-semibold py-3 flex items-center justify-center gap-1"
              style={{ boxShadow: '0 6px 28px rgba(59,130,246,0.35)' }}>
              Initiate Adaptive Workspace <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. LIVE INTERVIEW WORKSPACE
  const totalTopics = session?.plan?.topicOrder?.length || 0;
  const currentIdx = session?.currentState?.currentTopicIndex || 0;
  const coveragePercent = totalTopics > 0 ? Math.round((currentIdx / totalTopics) * 100) : 0;
  const currentDifficulty = session?.currentState?.currentDifficulty || 'medium';
  const confidenceHistory = session?.memory?.confidenceHistory || [];
  const avgConfidence = confidenceHistory.length > 0 
    ? (confidenceHistory.reduce((s, c) => s + c, 0) / confidenceHistory.length * 100).toFixed(0)
    : '50';

  const diffColor = currentDifficulty === 'hard' ? '#F43F5E' : currentDifficulty === 'medium' ? '#F59E0B' : '#10D48E';

  return (
    <div className="min-h-screen bg-background text-textPrimary grid grid-cols-1 lg:grid-cols-12 font-body relative overflow-hidden">

      {/* Sidebar Control Panel */}
      <aside className="lg:col-span-3 hidden lg:flex flex-col justify-between select-none z-10 p-6 overflow-y-auto"
        style={{ borderRight: '1px solid rgba(255,255,255,0.05)', background: 'rgba(13,20,35,0.65)' }}>
        <div className="space-y-7">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl flex items-center justify-center font-semibold text-sm"
              style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)', color: '#fff' }}>Ω</div>
            <div>
              <span className="font-heading font-semibold text-xs block text-textPrimary">InterviewOS</span>
              <span className="text-[8px] font-code uppercase tracking-widest block mt-0.5" style={{ color: '#6B677A' }}>Workspace monitor</span>
            </div>
          </div>

          {/* Session heuristics */}
          <div className="space-y-3">
            <h3 className="font-code text-[9px] uppercase tracking-widest font-bold" style={{ color: '#6B677A' }}>Active Heuristics</h3>
            <div className="space-y-3 text-xs rounded-2xl p-4" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
              {[
                { label: 'Session ID', val: <span className="font-code truncate text-[10px] text-textPrimary">{sessionId}</span> },
                { label: 'Difficulty',  val: <span className="font-semibold capitalize flex items-center gap-1.5" style={{ color: diffColor }}><Zap className="h-3 w-3" />{currentDifficulty}</span> },
                { label: 'Topics',      val: <span className="font-semibold text-textPrimary">{currentIdx} of {totalTopics}</span> },
                { label: 'AI State',    val: <span className="badge badge-pink animate-pulse">{session.currentState?.state || 'INIT'}</span> }
              ].map(({ label, val }) => (
                <div key={label}>
                  <span className="font-code text-[9px] uppercase tracking-wider block mb-0.5" style={{ color: '#6B677A' }}>{label}</span>
                  {val}
                  <div className="h-px mt-2" style={{ background: 'rgba(255,255,255,0.04)' }} />
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum sequence */}
          <div className="space-y-3">
            <h3 className="font-code text-[9px] uppercase tracking-widest font-bold" style={{ color: '#6B677A' }}>Curriculum Sequence</h3>
            <div className="space-y-1">
              {session.plan.topicOrder.map((topic, index) => {
                const isCurrent   = index === currentIdx;
                const isCompleted = index < currentIdx;
                return (
                  <div key={index} className="flex items-center gap-2.5 text-xs px-3 py-2 rounded-xl transition-all duration-200"
                    style={{
                      background: isCurrent ? 'rgba(59,130,246,0.1)' : 'transparent',
                      border: isCurrent ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                      color: isCompleted ? '#10D48E' : isCurrent ? '#F8FAFC' : '#6B677A'
                    }}>
                    <div className="h-2 w-2 rounded-full flex-shrink-0 flex items-center justify-center"
                      style={{ background: isCompleted ? '#10D48E' : isCurrent ? '#3B82F6' : 'rgba(255,255,255,0.1)' }}>
                      {isCompleted && <span className="text-[5px] text-white">✓</span>}
                    </div>
                    <span className="truncate text-[11px] font-medium">{topic}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="font-code text-[9px] pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#3D3A4A' }}>
          Assessment Session active
        </div>
      </aside>

      {/* Center Q&A Workspace */}
      <main className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 relative min-h-screen z-10">

        {/* Top metrics bar */}
        <div className="flex items-center justify-between pb-4 text-xs font-code"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex items-center gap-6">
            {[{ label: 'Coverage', val: `${coveragePercent}%` }, { label: 'Accuracy', val: `${avgConfidence}%` }, { label: 'Remaining', val: `${session.estimatedRemainingMinutes || 0} min` }].map(({ label, val }) => (
              <div key={label}>
                <span className="text-[9px] uppercase tracking-wider block" style={{ color: '#6B677A' }}>{label}</span>
                <span className="font-bold text-textPrimary">{val}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full animate-pink-pulse" style={{ background: '#10D48E' }} />
            <span className="h-2 w-2 rounded-full animate-blue-pulse" style={{ background: '#3B82F6' }} />
            <span className="text-[9px]" style={{ color: '#6B677A' }}>Secure Mode</span>
          </div>
        </div>

        {/* Live Feedback overlay popup */}
        {showFeedback && lastEvaluation && (
          <div className="absolute inset-0 backdrop-blur-md z-50 flex items-center justify-center p-6"
            style={{ background: 'rgba(6,8,19,0.95)' }}>
            <div className="surface-card max-w-md w-full p-7 space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }}>
                  <Award className="h-5 w-5" style={{ color: '#3B82F6' }} />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-textPrimary">Answer Registered</h3>
                  <p className="text-[10px] font-code" style={{ color: '#6B677A' }}>AI Evaluator diagnostics compiled</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl p-4 text-xs"
                style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <span className="font-code text-[9px] uppercase tracking-wider block mb-1" style={{ color: '#6B677A' }}>Correctness</span>
                  <span className={`badge ${
                    lastEvaluation.correctness === 'correct' ? 'badge-success'
                    : lastEvaluation.correctness === 'partially_correct' ? 'badge-warning'
                    : 'badge-danger'
                  }`}>{lastEvaluation.correctness.replace('_', ' ')}</span>
                </div>
                <div>
                  <span className="font-code text-[9px] uppercase tracking-wider block mb-1" style={{ color: '#6B677A' }}>Communication</span>
                  <span className="font-semibold text-textPrimary capitalize">{lastEvaluation.communicationQuality}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-code text-[9px] uppercase tracking-wider block" style={{ color: '#6B677A' }}>AI Evaluator Rationale</span>
                <p className="text-xs leading-relaxed font-light italic" style={{ color: '#C4C2CC' }}>"{lastEvaluation.reasoning}"</p>
              </div>

              <div className="h-0.5 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="h-full rounded-full" style={{ width: '100%', background: 'linear-gradient(90deg, #D946A8, #9B5DE5)' }} />
              </div>
            </div>
          </div>
        )}

        {/* Q&A workspace */}
        <div className="my-auto max-w-2xl w-full mx-auto space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-pink">{question.topic}</span>
            {question.isFollowUp ? (
              <span className="badge badge-warning"><Zap className="h-2.5 w-2.5" /> Probing Gap</span>
            ) : (
              <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: '#6B677A', border: '1px solid rgba(255,255,255,0.08)' }}>Primary Question</span>
            )}
            {question.interviewStyle && (
              <span className={`badge ${
                ['System Design','Architecture Review'].includes(question.interviewStyle) ? 'badge-danger'
                : ['Debugging Discussion','Performance Optimization','Trade-off Analysis','Edge Case Exploration'].includes(question.interviewStyle) ? 'badge-warning'
                : 'badge-success'
              }`}>Style: {question.interviewStyle}</span>
            )}
            {question.expectedConcepts?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="font-code text-[9px]" style={{ color: '#6B677A' }}>Assessing:</span>
                {question.expectedConcepts.map((c, i) => (
                  <span key={i} className="font-code text-[9px] px-2 py-0.5 rounded-md"
                    style={{ background: 'rgba(255,255,255,0.04)', color: '#6B677A', border: '1px solid rgba(255,255,255,0.07)' }}>{c}</span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="font-heading font-semibold text-xl sm:text-2xl leading-snug text-textPrimary tracking-tight">
              {question.questionText}
            </h2>
            <p className="text-xs font-light italic" style={{ color: '#6B677A' }}>
              Formulate a structured response. AI Evaluator targets design decisions, architectural tradeoffs, and concept gaps.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <textarea
                value={answerText}
                onChange={e => setAnswerText(e.target.value)}
                placeholder="Type your explanation here..."
                required disabled={submitting}
                className="w-full h-44 rounded-2xl p-5 text-sm font-light leading-relaxed resize-none disabled:opacity-50 transition-all duration-200"
                style={{ background: 'rgba(13,20,35,0.65)', border: '1px solid rgba(255,255,255,0.08)', color: '#F8FAFC' }}
                onFocus={e => { e.currentTarget.style.borderColor = 'rgba(59,130,246,0.4)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)'; }}
                onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {submitting && (
                <div className="absolute inset-0 rounded-2xl flex items-center justify-center gap-2"
                  style={{ background: 'rgba(13,20,35,0.9)' }}>
                  <Loader2 className="h-4 w-4 animate-spin" style={{ color: '#3B82F6' }} />
                  <span className="text-xs font-code" style={{ color: '#6B677A' }}>Evaluator compiling scores...</span>
                </div>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: '#F43F5E' }}>
                <AlertCircle className="h-3.5 w-3.5" /> {error}
              </div>
            )}

            <div className="flex justify-end">
              <button type="submit" disabled={!answerText.trim() || submitting}
                className="pink-pill text-white font-semibold text-xs px-7 py-3 flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ boxShadow: '0 4px 24px rgba(59,130,246,0.3)' }}>
                Submit Response <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>

        <div className="max-w-2xl w-full mx-auto pt-4 text-center font-code text-[9px]" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#3D3A4A' }}>
          InterviewOS Secure Assess Portal — Session timeline auditing active
        </div>
      </main>

      {/* Right Column: AI Decision Center */}
      <aside className="lg:col-span-3 hidden lg:flex flex-col justify-between select-none z-10 p-6 overflow-y-auto max-h-screen"
        style={{ borderLeft: '1px solid rgba(255,255,255,0.05)', background: 'rgba(13,20,35,0.65)' }}>
        <div className="space-y-5">
          <div className="flex items-center gap-2 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <Terminal className="h-3.5 w-3.5" style={{ color: '#3B82F6' }} />
            <h3 className="font-heading font-semibold text-xs text-textPrimary">AI Decision Center</h3>
          </div>

          {question && (
            <div className="space-y-2 rounded-2xl p-4 text-xs"
              style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="font-code text-[9px] uppercase tracking-widest font-bold block" style={{ color: '#6B677A' }}>AI Topic Rationale</span>
              <p className="leading-relaxed font-light italic" style={{ color: '#9B9BA8' }}>
                "{session.plan?.topicReasonings?.find(r => r.topic === question.topic)?.reasoning || 'Diagnostic checkpoint to evaluate foundational competence.'}"
              </p>
            </div>
          )}

          {(() => {
            const completedHistory = session.history?.filter(h => h.answerText && h.evaluation) || [];
            const masteredConcepts = Array.from(new Set(completedHistory.flatMap(h => h.evaluation.extractedConcepts || [])));
            const missingConcepts  = Array.from(new Set(completedHistory.flatMap(h => h.evaluation.missingConcepts  || [])));
            return (
              <div className="space-y-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <span className="font-code text-[9px] uppercase tracking-widest font-bold block mb-2" style={{ color: '#10D48E' }}>Mastered ({masteredConcepts.length})</span>
                  {masteredConcepts.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {masteredConcepts.map((c, i) => <span key={i} className="badge badge-success">{c}</span>)}
                    </div>
                  ) : <span className="text-[10px] italic" style={{ color: '#6B677A' }}>Awaiting technical answers</span>}
                </div>
                <div>
                  <span className="font-code text-[9px] uppercase tracking-widest font-bold block mb-2" style={{ color: '#F59E0B' }}>Gaps ({missingConcepts.length})</span>
                  {missingConcepts.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {missingConcepts.map((c, i) => <span key={i} className="badge badge-warning">{c}</span>)}
                    </div>
                  ) : <span className="text-[10px] italic" style={{ color: '#6B677A' }}>None flagged yet</span>}
                </div>
              </div>
            );
          })()}

          <div className="space-y-3 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <span className="font-code text-[9px] uppercase tracking-widest font-bold block" style={{ color: '#6B677A' }}>AI Transparency Timeline</span>
            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {session.timeline?.length > 0 ? session.timeline.map((event, i) => {
                const evtColor = event.eventType === 'evaluation' ? '#10D48E'
                  : event.eventType === 'follow_up' ? '#F59E0B'
                  : event.eventType === 'topic_change' ? '#3B82F6'
                  : '#6B677A';
                return (
                  <div key={i} className="space-y-1 pb-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div className="flex items-center justify-between">
                      <span className="font-code text-[7px] font-bold uppercase px-2 py-0.5 rounded-md"
                        style={{ color: evtColor, background: `${evtColor}15`, border: `1px solid ${evtColor}25` }}>
                        {event.eventType}
                      </span>
                      <span className="font-code text-[7px] flex items-center gap-0.5" style={{ color: '#3D3A4A' }}>
                        <Clock className="h-1.5 w-1.5" />
                        {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[10px] leading-normal font-light" style={{ color: '#9B9BA8' }}>{event.summary}</p>
                  </div>
                );
              }) : (
                <div className="text-center text-xs italic py-4" style={{ color: '#6B677A' }}>Timeline is currently empty.</div>
              )}
            </div>
          </div>
        </div>

        <div className="font-code text-[9px] pt-4 mt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', color: '#3D3A4A' }}>
          All decisions explained & logged in DB
        </div>
      </aside>

    </div>
  );
}
