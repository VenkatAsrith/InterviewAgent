import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Brain, BarChart3, ChevronRight, Activity, Terminal, Database, Cpu } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-textPrimary flex flex-col justify-between selection:bg-primary selection:text-white relative overflow-hidden font-body">
      {/* Background glow meshes */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[700px] h-[700px] bg-indigo-500/5 rounded-full blur-[180px] pointer-events-none"></div>
      <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[300px] bg-primary/5 rounded-full blur-[120px] pointer-events-none transform rotate-12"></div>

      {/* Top Banner */}
      <div className="w-full bg-primary/10 border-b border-primary/10 py-2.5 text-center text-xs font-semibold text-primary z-20 flex items-center justify-center gap-2">
        <Activity className="h-3 w-3 animate-pulse" /> 
        <span>Standardized AI Hiring Infrastructure — Version 2.4-Production Ready</span>
      </div>

      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-white/5 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center text-primary font-bold text-lg shadow-inner">
            Ω
          </div>
          <div>
            <span className="font-heading text-base font-extrabold tracking-tight block">InterviewOS</span>
            <span className="text-[10px] text-textSecondary uppercase tracking-widest block font-code">Enterprise operating system</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/cohort-dashboard')}
            className="text-textSecondary hover:text-white text-xs font-semibold uppercase tracking-wider transition"
          >
            Cohort Analytics
          </button>
          <button 
            onClick={() => navigate('/candidates')}
            className="bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-lg shadow-primary/20 flex items-center gap-1 border border-primary/30"
          >
            Manage Candidates <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto w-full px-6 py-20 text-center space-y-12 z-10 my-auto">
        <div className="space-y-6 max-w-4xl mx-auto">
          <h1 className="text-5xl sm:text-7xl font-heading font-black tracking-tight leading-none text-white">
            Enterprise AI Interview <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-indigo-400 to-indigo-500">
              Operating System
            </span>
          </h1>
          <p className="text-textSecondary text-base sm:text-lg max-w-2xl mx-auto font-light leading-relaxed">
            Move beyond simplistic chat widgets. Deploy an integrated, curriculum-aware candidate pipeline powered by modular AI reasoning engines.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 max-w-md mx-auto">
          <button
            onClick={() => navigate('/candidates')}
            className="w-full bg-primary hover:bg-primary/95 text-white font-semibold text-xs px-8 py-4 rounded-xl transition shadow-xl shadow-primary/25 flex items-center justify-center gap-2 border border-primary/20"
          >
            Candidate Portal <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate('/cohort-dashboard')}
            className="w-full bg-surface hover:bg-surface/85 border border-white/5 hover:border-white/10 text-white font-semibold text-xs px-8 py-4 rounded-xl transition flex items-center justify-center gap-2"
          >
            Recruiter Cockpit
          </button>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-16 text-left">
          <div className="bg-surface/50 border border-white/5 hover:border-primary/20 rounded-2xl p-6 transition duration-300 backdrop-blur-sm">
            <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-4 border border-primary/10">
              <Terminal className="h-5 w-5" />
            </div>
            <h3 className="font-heading font-semibold text-sm text-white uppercase tracking-wider mb-2">Lifecycle Plumbing</h3>
            <p className="text-textSecondary text-xs leading-relaxed font-light">
              Onboard candidates, run profile verifications, log historical performance, and analyze aggregate metrics.
            </p>
          </div>

          <div className="bg-surface/50 border border-white/5 hover:border-primary/20 rounded-2xl p-6 transition duration-300 backdrop-blur-sm">
            <div className="h-10 w-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 mb-4 border border-indigo-500/10">
              <Brain className="h-5 w-5" />
            </div>
            <h3 className="font-heading font-semibold text-sm text-white uppercase tracking-wider mb-2">Planning & Strategy</h3>
            <p className="text-textSecondary text-xs leading-relaxed font-light">
              AI reviews learning patterns to outline structured interview plans detailing topic orders and starting difficulties.
            </p>
          </div>

          <div className="bg-surface/50 border border-white/5 hover:border-primary/20 rounded-2xl p-6 transition duration-300 backdrop-blur-sm">
            <div className="h-10 w-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 mb-4 border border-emerald-500/10">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="font-heading font-semibold text-sm text-white uppercase tracking-wider mb-2">Workspace Cockpit</h3>
            <p className="text-textSecondary text-xs leading-relaxed font-light">
              Assess candidates inside a live workspace. Monitor timelines, difficulty shifts, and AI decision transparency.
            </p>
          </div>

          <div className="bg-surface/50 border border-white/5 hover:border-primary/20 rounded-2xl p-6 transition duration-300 backdrop-blur-sm">
            <div className="h-10 w-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400 mb-4 border border-amber-500/10">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="font-heading font-semibold text-sm text-white uppercase tracking-wider mb-2">Hiring Intelligence</h3>
            <p className="text-textSecondary text-xs leading-relaxed font-light">
              Generate PDF-ready summaries mapping competencies, communication signals, system design skills, and next steps.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full px-6 py-8 border-t border-white/5 text-center text-[10px] text-textSecondary z-10 flex flex-col sm:flex-row justify-between gap-4 font-code">
        <span>&copy; {new Date().getFullYear()} InterviewOS Inc. All Rights Reserved.</span>
        <span>Standardized Infrastructure for Technical AI Assessments</span>
      </footer>
    </div>
  );
}
