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
        <div className="max-w-md w-full bg-surface border border-white/5 rounded-2xl p-6 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-danger mx-auto" />
          <h3 className="font-heading font-semibold text-lg">Platform Error</h3>
          <p className="text-textSecondary text-sm">{error}</p>
          <button onClick={() => window.location.reload()} className="w-full bg-primary hover:bg-primary/90 py-2 rounded-xl text-xs font-semibold transition">Retry</button>
        </div>
      </div>
    );
  }

  // 2. PLANNING PHASE: Steps animation loader
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-background text-textPrimary flex items-center justify-center p-6 font-body selection:bg-primary">
        <div className="max-w-md w-full bg-surface border border-white/5 rounded-3xl p-8 space-y-8 shadow-2xl relative">
          <div className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
            <span className="text-[10px] text-textSecondary uppercase tracking-widest font-code">AI Compiler active</span>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold font-heading">Planning Interview</h2>
            <p className="text-textSecondary text-xs">Analyzing candidate profile parameters to compile adaptive heuristics...</p>
          </div>

          <div className="space-y-3 font-code text-xs pt-4">
            {planningSteps.map((step, index) => {
              const isActive = index === planningStep;
              const isCompleted = index < planningStep;
              return (
                <div 
                  key={index} 
                  className={`flex items-start gap-2.5 transition duration-300 ${
                    isActive ? 'text-primary' : isCompleted ? 'text-success' : 'text-textSecondary/40'
                  }`}
                >
                  <span className="mt-0.5">
                    {isCompleted ? '✓' : isActive ? '▶' : '○'}
                  </span>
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
        <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-2xl w-full bg-surface border border-white/5 rounded-3xl p-8 shadow-2xl space-y-6 relative z-10">
          
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center text-primary">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-xl">Interview Plan Compiled</h2>
              <p className="text-textSecondary text-[10px] font-code uppercase tracking-wider">AI Hiring Strategy Overview</p>
            </div>
          </div>

          {/* Strategy Details */}
          <div className="space-y-4 text-xs bg-background/50 border border-white/5 rounded-2xl p-5">
            <div>
              <span className="text-textSecondary block mb-1">Starting Difficulty Parameters</span>
              <span className="font-semibold text-white capitalize flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-primary fill-current" /> {session.plan.startingDifficulty} Difficulty
              </span>
            </div>

            <div className="h-px bg-white/5"></div>

            <div>
              <span className="text-textSecondary block mb-1">Assigned Assessable Topics ({totalTopics})</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {session.plan.topicOrder.map((t, i) => (
                  <span key={i} className="bg-primary/5 border border-primary/10 text-primary px-2.5 py-0.5 rounded text-[10px]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {session.plan.prerequisiteNotes?.length > 0 && (
              <>
                <div className="h-px bg-white/5"></div>
                <div>
                  <span className="text-warning font-semibold flex items-center gap-1 mb-1.5">
                    <ShieldAlert className="h-4 w-4" /> Strategy Warnings / Notes
                  </span>
                  <div className="space-y-1 pl-5 list-disc text-textSecondary font-light">
                    {session.plan.prerequisiteNotes.map((note, index) => (
                      <div key={index} className="flex gap-2 items-start">
                        <span className="h-1.5 w-1.5 rounded-full bg-warning mt-1.5 flex-shrink-0"></span>
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 pt-2 text-xs">
            <button
              onClick={() => navigate('/candidates')}
              className="bg-background hover:bg-white/5 border border-white/5 text-textSecondary hover:text-white px-5 py-3 rounded-xl transition"
            >
              Abort Session
            </button>
            <button
              onClick={() => setPhase('live')}
              className="flex-1 bg-primary hover:bg-primary/95 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-1 border border-primary/20 shadow-lg shadow-primary/20"
            >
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

  return (
    <div className="min-h-screen bg-background text-textPrimary grid grid-cols-1 lg:grid-cols-12 selection:bg-primary selection:text-white font-body relative overflow-hidden">
      
      {/* Sidebar Control Panel (Telemetry & Metrics) */}
      <aside className="lg:col-span-3 border-r border-white/5 bg-surface/40 p-6 flex flex-col justify-between hidden lg:flex select-none z-10">
        <div className="space-y-8">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center text-primary font-bold text-sm">
              Ω
            </div>
            <div>
              <span className="font-heading font-bold text-xs block leading-none">InterviewOS</span>
              <span className="text-[8px] text-textSecondary uppercase tracking-widest block font-code mt-0.5">Workspace monitor</span>
            </div>
          </div>

          {/* Session details */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-textSecondary">Active Heuristics</h3>
            
            <div className="space-y-3.5 text-xs bg-background/50 border border-white/5 rounded-2xl p-4">
              <div>
                <span className="text-textSecondary text-[10px] block mb-0.5">Session ID</span>
                <span className="font-code text-white block truncate text-[11px]">{sessionId}</span>
              </div>
              <div className="h-px bg-white/5"></div>
              <div>
                <span className="text-textSecondary text-[10px] block mb-0.5">Current Difficulty</span>
                <span className={`font-semibold capitalize flex items-center gap-1.5 ${
                  currentDifficulty === 'hard' ? 'text-danger' : currentDifficulty === 'medium' ? 'text-warning' : 'text-success'
                }`}>
                  <Zap className="h-3.5 w-3.5 fill-current" /> {currentDifficulty}
                </span>
              </div>
              <div className="h-px bg-white/5"></div>
              <div>
                <span className="text-textSecondary text-[10px] block mb-0.5">Assessable Topics</span>
                <span className="text-white font-semibold text-xs block">{currentIdx} of {totalTopics} topics</span>
              </div>
              <div className="h-px bg-white/5"></div>
              <div>
                <span className="text-textSecondary text-[10px] block mb-0.5">AI Engine State</span>
                <span className="px-2.5 py-1 bg-primary/10 border border-primary/20 text-primary text-[9px] font-code font-bold uppercase rounded-md inline-block mt-0.5 animate-pulse">
                  {session.currentState?.state || 'INITIALIZING'}
                </span>
              </div>
            </div>
          </div>

          {/* Topics timeline list */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-textSecondary">Curriculum Sequence</h3>
            <div className="space-y-1.5">
              {session.plan.topicOrder.map((topic, index) => {
                const isCurrent = index === currentIdx;
                const isCompleted = index < currentIdx;
                return (
                  <div 
                    key={index} 
                    className={`flex items-center gap-2.5 text-xs p-2 rounded-xl transition duration-200 ${
                      isCurrent ? 'bg-primary/10 border border-primary/20 text-white font-semibold' : 'text-textSecondary'
                    }`}
                  >
                    <div className={`h-2.5 w-2.5 rounded-full flex items-center justify-center border ${
                      isCompleted ? 'bg-success border-success' : isCurrent ? 'bg-primary border-primary' : 'bg-transparent border-white/20'
                    }`}>
                      {isCompleted && <span className="text-[6px] text-white">✓</span>}
                    </div>
                    <span className="truncate text-[11px]">{topic}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="text-[9px] text-textSecondary font-code border-t border-white/5 pt-4">
          Assessment Session active
        </div>
      </aside>

      {/* Center Q&A Workspace */}
      <main className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-12 relative min-h-screen z-10">
        
        {/* Top metrics dashboard */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4 text-xs font-code">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-textSecondary text-[10px] block">Coverage</span>
              <span className="font-semibold text-white">{coveragePercent}%</span>
            </div>
            <div>
              <span className="text-textSecondary text-[10px] block">Accuracy</span>
              <span className="font-semibold text-white">{avgConfidence}%</span>
            </div>
            <div>
              <span className="text-textSecondary text-[10px] block">Est Remaining</span>
              <span className="font-semibold text-white">{session.estimatedRemainingMinutes || 0} min</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse"></span>
            <span className="text-textSecondary text-[10px]">Secure Assess Mode</span>
          </div>
        </div>

        {/* Live Feedback overlay popup */}
        {showFeedback && lastEvaluation && (
          <div className="absolute inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-surface border border-white/5 rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center text-primary">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base text-white">Answer Registered</h3>
                  <p className="text-textSecondary text-[10px]">AI Evaluator diagnostics compiled</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-background/50 border border-white/5 rounded-xl p-3 text-xs">
                <div>
                  <span className="text-textSecondary text-[10px] block mb-0.5">Correctness Rating</span>
                  <span className={`font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded inline-block border ${
                    lastEvaluation.correctness === 'correct' 
                      ? 'bg-success/5 border-success/15 text-success' 
                      : lastEvaluation.correctness === 'partially_correct' 
                        ? 'bg-warning/5 border-warning/15 text-warning' 
                        : 'bg-danger/5 border-danger/15 text-danger'
                  }`}>
                    {lastEvaluation.correctness.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-textSecondary text-[10px] block mb-0.5">Communication</span>
                  <span className="font-semibold text-white capitalize">{lastEvaluation.communicationQuality}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-textSecondary text-[10px] font-semibold block">AI Evaluator Rationale</span>
                <p className="text-white text-xs leading-relaxed font-light italic">
                  "{lastEvaluation.reasoning}"
                </p>
              </div>

              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-loading-bar rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Q&A workspace content */}
        <div className="my-auto max-w-2xl w-full mx-auto space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-primary/10 border border-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              {question.topic}
            </span>
            
            {question.isFollowUp ? (
              <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Zap className="h-3 w-3 fill-current" /> Probing Gap
              </span>
            ) : (
              <span className="bg-white/5 border border-white/5 text-textSecondary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Primary Question
              </span>
            )}

            {question.interviewStyle && (
              <span className={`text-[10px] font-code font-bold uppercase px-2.5 py-1 rounded-full border ${
                ["System Design", "Architecture Review"].includes(question.interviewStyle)
                  ? "bg-danger/5 border-danger/15 text-danger"
                  : ["Debugging Discussion", "Performance Optimization", "Trade-off Analysis", "Edge Case Exploration"].includes(question.interviewStyle)
                    ? "bg-warning/5 border-warning/15 text-warning"
                    : "bg-success/5 border-success/15 text-success"
              }`}>
                Style: {question.interviewStyle}
              </span>
            )}

            {question.expectedConcepts && question.expectedConcepts.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 ml-2 mt-1 sm:mt-0">
                <span className="text-textSecondary text-[10px] font-code">Assessing:</span>
                {question.expectedConcepts.map((concept, i) => (
                  <span key={i} className="bg-white/5 border border-white/10 text-textSecondary text-[9px] font-code px-2 py-0.5 rounded">
                    {concept}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-white leading-snug">
              {question.questionText}
            </h2>
            <p className="text-textSecondary text-xs font-light italic">
              Formulate a structured response. AI Evaluator targets design decisions, architectural tradeoffs, and concept gaps.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your explanation here..."
                required
                disabled={submitting}
                className="w-full h-40 bg-surface border border-white/5 focus:border-primary/50 text-white rounded-2xl p-5 text-sm placeholder:text-textSecondary/40 focus:outline-none focus:ring-1 focus:ring-primary/50 transition duration-300 resize-none font-light leading-relaxed disabled:opacity-50"
              />
              {submitting && (
                <div className="absolute inset-0 bg-surface/80 rounded-2xl flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 text-primary animate-spin" />
                  <span className="text-textSecondary text-xs">Evaluator compiling scores...</span>
                </div>
              )}
            </div>

            {error && (
              <div className="text-danger text-xs font-semibold flex items-center gap-1">
                <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!answerText.trim() || submitting}
                className="bg-primary hover:bg-primary/95 text-white font-semibold text-xs px-6 py-3 rounded-xl transition shadow-lg shadow-primary/20 flex items-center gap-1.5"
              >
                Submit Response <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>

        <div className="max-w-2xl w-full mx-auto border-t border-white/5 pt-4 text-center text-textSecondary text-[9px] font-code">
          InterviewOS Secure Assess Portal — Session timeline auditing active
        </div>
      </main>

      {/* Right Column: AI Decision Center */}
      <aside className="lg:col-span-3 border-l border-white/5 bg-surface/40 p-6 flex flex-col justify-between hidden lg:flex select-none z-10 overflow-y-auto max-h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-2 border-b border-white/5 pb-4">
            <Terminal className="h-4 w-4 text-primary" />
            <h3 className="font-heading font-bold text-xs">AI Decision Center</h3>
          </div>

          {/* AI Topic Planner Rationale */}
          {question && (
            <div className="space-y-2 bg-background/50 border border-white/5 rounded-2xl p-4 text-xs">
              <span className="text-textSecondary text-[10px] uppercase font-bold block">AI Topic Rationale</span>
              <p className="text-white leading-relaxed font-light italic">
                "{session.plan?.topicReasonings?.find(r => r.topic === question.topic)?.reasoning || 'Diagnostic checkpoint to evaluate foundational competence.'}"
              </p>
            </div>
          )}

          {/* AI Concept Evidence Tracker */}
          {(() => {
            const completedHistory = session.history?.filter(h => h.answerText && h.evaluation) || [];
            const masteredConcepts = Array.from(new Set(completedHistory.flatMap(h => h.evaluation.extractedConcepts || [])));
            const missingConcepts = Array.from(new Set(completedHistory.flatMap(h => h.evaluation.missingConcepts || [])));

            return (
              <div className="space-y-4 border-t border-white/5 pt-4">
                <div>
                  <span className="text-success text-[10px] uppercase font-bold block mb-1.5">Mastered Concepts ({masteredConcepts.length})</span>
                  {masteredConcepts.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {masteredConcepts.map((c, i) => (
                        <span key={i} className="bg-success/5 border border-success/15 text-success px-2 py-0.5 rounded text-[9px] font-code">
                          {c}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-textSecondary text-[10px] italic">Awaiting technical answers</span>
                  )}
                </div>

                <div>
                  <span className="text-warning text-[10px] uppercase font-bold block mb-1.5 font-code">Identified Gaps ({missingConcepts.length})</span>
                  {missingConcepts.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {missingConcepts.map((c, i) => (
                        <span key={i} className="bg-warning/5 border border-warning/15 text-warning px-2 py-0.5 rounded text-[9px] font-code">
                          {c}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-textSecondary text-[10px] italic">None flagged yet</span>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Timeline Feed directly from session */}
          <div className="space-y-4 border-t border-white/5 pt-4">
            <span className="text-textSecondary text-[10px] uppercase font-bold block">AI Transparency Timeline</span>
            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
              {session.timeline && session.timeline.length > 0 ? (
                session.timeline.map((event, index) => {
                  let badgeColor = 'bg-white/5 text-textSecondary border-white/5';
                  if (event.eventType === 'evaluation') badgeColor = 'bg-success/5 text-success border-success/15';
                  if (event.eventType === 'follow_up') badgeColor = 'bg-indigo-500/5 text-indigo-400 border-indigo-500/15';
                  if (event.eventType === 'topic_change') badgeColor = 'bg-primary/5 text-primary border-primary/15';

                  return (
                    <div key={index} className="space-y-1 border-b border-white/5 pb-2.5">
                      <div className="flex items-center justify-between">
                        <span className={`text-[7px] font-code font-bold uppercase px-2 py-0.5 rounded border ${badgeColor}`}>
                          {event.eventType}
                        </span>
                        <span className="text-[7px] text-textSecondary flex items-center gap-0.5 font-code">
                          <Clock className="h-1.5 w-1.5" /> {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[10px] text-white leading-normal font-light">
                        {event.summary}
                      </p>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-textSecondary text-xs italic py-4">
                  Timeline is currently empty.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="text-[9px] text-textSecondary font-code border-t border-white/5 pt-4 mt-4">
          All decisions explained & logged in DB
        </div>
      </aside>

    </div>
  );
}
