import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Brain, BarChart3, ChevronRight, Activity, Terminal, Database, Cpu, Sparkles } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-textPrimary flex flex-col relative overflow-hidden font-body">

      {/* ── Background ambient glows ──────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-15%] left-[-8%] w-[700px] h-[700px] rounded-full blur-[160px]"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[180px]"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)' }} />
      </div>

      {/* ── Status banner ─────────────────────────────────────────── */}
      <div className="w-full py-2.5 text-center z-20 border-b"
        style={{ borderColor: 'rgba(59,130,246,0.15)', background: 'rgba(59,130,246,0.06)' }}>
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wide"
          style={{ color: '#3B82F6' }}>
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pink-pulse inline-block" />
          Standardized AI Hiring Infrastructure — Version 2.4 Production Ready
        </span>
      </div>

      {/* ── Header ────────────────────────────────────────────────── */}
      <header className="max-w-7xl mx-auto w-full px-8 py-5 flex items-center justify-between z-10"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl flex items-center justify-center font-semibold text-base"
            style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)', color: '#fff', boxShadow: '0 4px 16px rgba(59,130,246,0.3)' }}>
            Ω
          </div>
          <div>
            <span className="font-heading font-semibold text-sm tracking-tight block text-textPrimary">InterviewOS</span>
            <span className="text-[9px] uppercase tracking-[0.15em] font-code" style={{ color: '#6B677A' }}>Enterprise Operating System</span>
          </div>
        </div>

        <nav className="flex items-center gap-6">
          <button onClick={() => navigate('/cohort-dashboard')}
            className="text-xs font-medium tracking-wide transition-colors hover:text-textPrimary"
            style={{ color: '#6B677A' }}>
            Cohort Analytics
          </button>
          <button onClick={() => navigate('/candidates')}
            className="pink-pill text-white text-xs font-semibold px-5 py-2.5 flex items-center gap-1.5"
            style={{ boxShadow: '0 4px 20px rgba(59,130,246,0.3)' }}>
            Manage Candidates <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-8 flex flex-col justify-center py-24 z-10 animate-fade-up">
        <div className="text-center space-y-8 max-w-4xl mx-auto">

          {/* Pill tag */}
          <div className="inline-flex">
            <span className="badge badge-pink">
              <Sparkles className="h-2.5 w-2.5" /> AI-Powered Hiring Intelligence
            </span>
          </div>

          <h1 className="font-heading font-semibold leading-none tracking-tight"
            style={{ fontSize: 'clamp(2.8rem, 7vw, 5.5rem)' }}>
            Enterprise AI Interview
            <br />
            <span className="text-shimmer">Operating System</span>
          </h1>

          <p className="text-base font-light leading-relaxed max-w-2xl mx-auto"
            style={{ color: '#6B677A' }}>
            Move beyond simplistic chat widgets. Deploy an integrated, curriculum-aware
            candidate pipeline powered by modular AI reasoning engines and real-time
            competency tracking.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button onClick={() => navigate('/candidates')}
              className="pink-pill text-white font-semibold text-sm px-8 py-3.5 flex items-center gap-2 w-full sm:w-auto justify-center"
              style={{ boxShadow: '0 6px 32px rgba(59,130,246,0.35)' }}>
              Candidate Portal <ChevronRight className="h-4 w-4" />
            </button>
            <button onClick={() => navigate('/cohort-dashboard')}
              className="surface-card text-white font-semibold text-sm px-8 py-3.5 flex items-center gap-2 w-full sm:w-auto justify-center hover:border-primary/20 transition-colors"
              style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              Recruiter Cockpit
            </button>
          </div>
        </div>

        {/* ── Feature grid ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-20 text-left">
          {[
            {
              icon: Terminal,
              iconColor: '#3B82F6',
              iconBg: 'rgba(59,130,246,0.1)',
              title: 'Lifecycle Plumbing',
              desc: 'Onboard candidates, run profile verifications, log historical performance, and analyze aggregate metrics.'
            },
            {
              icon: Brain,
              iconColor: '#6366F1',
              iconBg: 'rgba(99,102,241,0.1)',
              title: 'Planning & Strategy',
              desc: 'AI reviews learning patterns to outline structured interview plans detailing topic orders and starting difficulties.'
            },
            {
              icon: Cpu,
              iconColor: '#10D48E',
              iconBg: 'rgba(16,212,142,0.1)',
              title: 'Workspace Cockpit',
              desc: 'Assess candidates inside a live workspace. Monitor timelines, difficulty shifts, and AI decision transparency.'
            },
            {
              icon: BarChart3,
              iconColor: '#F59E0B',
              iconBg: 'rgba(245,158,11,0.1)',
              title: 'Hiring Intelligence',
              desc: 'Generate structured summaries mapping competencies, communication signals, system design skills, and next steps.'
            },
          ].map(({ icon: Icon, iconColor, iconBg, title, desc }) => (
            <div key={title}
              className="surface-card p-6 group hover:scale-[1.02] transition-all duration-300 cursor-default"
              style={{ boxShadow: '0 2px 20px rgba(0,0,0,0.3)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(59,130,246,0.2)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}>
              <div className="h-10 w-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: iconBg, border: `1px solid ${iconColor}22` }}>
                <Icon className="h-5 w-5" style={{ color: iconColor }} />
              </div>
              <h3 className="font-heading font-bold text-xs text-textPrimary uppercase tracking-wider mb-2">{title}</h3>
              <p className="text-xs leading-relaxed font-light" style={{ color: '#6B677A' }}>{desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="max-w-7xl mx-auto w-full px-8 py-6 flex flex-col sm:flex-row justify-between gap-3 z-10"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <span className="text-[10px] font-code" style={{ color: '#3D3A4A' }}>
          © {new Date().getFullYear()} InterviewOS Inc. All Rights Reserved.
        </span>
        <span className="text-[10px] font-code" style={{ color: '#3D3A4A' }}>
          Standardized Infrastructure for Technical AI Assessments
        </span>
      </footer>
    </div>
  );
}
