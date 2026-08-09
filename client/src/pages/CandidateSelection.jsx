import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { 
  User, CheckCircle, AlertTriangle, Play, Loader2, BookOpen, 
  Plus, Check, X, ShieldAlert, Cpu, Award, Globe, Link, Briefcase
} from 'lucide-react';

export default function CandidateSelection() {
  const [candidates, setCandidates] = useState([]);
  const [activeCandidate, setActiveCandidate] = useState(null);
  
  // Verification & Intelligence state
  const [verification, setVerification] = useState(null);
  const [intelligence, setIntelligence] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  
  // Registration form state
  const [showRegForm, setShowRegForm] = useState(false);
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    college: '',
    degree: '',
    github: '',
    linkedin: '',
    cohort: 'Q3 Cohort - Senior AI Engineers',
    completedCount: 2,
    skippedCount: 1
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Load all candidates
  const loadCandidates = async () => {
    try {
      setLoading(true);
      const data = await api.listCandidates();
      setCandidates(data);
      if (data.length > 0) {
        // Set first candidate as default active
        handleSelectCandidate(data[0]);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching candidates:', err);
      setError(err.message || 'Failed to load candidates. Verify database connection.');
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  // Fetch Verification & Intelligence for active candidate
  const handleSelectCandidate = async (candidate) => {
    setActiveCandidate(candidate);
    setDetailLoading(true);
    setVerification(null);
    setIntelligence(null);
    try {
      const verObj = await api.verifyCandidate(candidate.candidateId);
      setVerification(verObj);

      const intelObj = await api.fetchCandidateIntelligence(candidate.candidateId);
      setIntelligence(intelObj);
    } catch (err) {
      console.error('Error fetching candidate details:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  // Onboarding candidate submission
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const newCandidate = await api.registerCandidate(regForm);
      setShowRegForm(false);
      setRegForm({
        name: '',
        email: '',
        college: '',
        degree: '',
        github: '',
        linkedin: '',
        cohort: 'Q3 Cohort - Senior AI Engineers',
        completedCount: 2,
        skippedCount: 1
      });
      // Reload lists and set active candidate to newly registered one
      const data = await api.listCandidates();
      setCandidates(data);
      const registered = data.find(c => c.candidateId === newCandidate.candidateId);
      if (registered) {
        handleSelectCandidate(registered);
      }
    } catch (err) {
      alert(`Registration failed: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Launch interview strategy planning phase
  const handleStart = async (candidateId) => {
    try {
      setSubmitting(true);
      const session = await api.startInterview(candidateId);
      navigate(`/interview/${session.sessionId}`);
    } catch (err) {
      console.error('Error starting session:', err);
      alert(`Failed to start session: ${err.message}`);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-textPrimary py-12 px-6 relative">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute top-[-10%] right-[10%] w-[600px] h-[400px] rounded-full blur-[150px]"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)' }} />
      </div>

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <button 
              onClick={() => navigate('/')}
              className="text-textSecondary hover:text-white text-xs font-semibold uppercase tracking-wider transition"
            >
              &larr; Exit to Landing
            </button>
            <h1 className="text-2xl font-heading font-semibold tracking-tight text-white">Candidate Lifecycle Management</h1>
            <p className="text-textSecondary text-xs">Verify profile parameters, evaluate upskilling milestones, and configure interview matrices.</p>
          </div>

          <button
            onClick={() => setShowRegForm(true)}
            className="pink-pill text-white text-xs font-semibold px-5 py-2.5 flex items-center gap-1.5"
            style={{ boxShadow: '0 4px 20px rgba(59,130,246,0.3)' }}
          >
            <Plus className="h-3.5 w-3.5" /> Onboard Candidate
          </button>
        </div>

        {/* Modal form overlay for Onboarding Registration */}
        {showRegForm && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <div className="surface-card max-w-lg w-full p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-semibold text-base text-white">Candidate Onboarding Form</h3>
                  <p className="text-textSecondary text-xs">Register technical candidate parameters into DB</p>
                </div>
                <button 
                  onClick={() => setShowRegForm(false)}
                  className="h-8 w-8 hover:bg-white/5 rounded-xl flex items-center justify-center text-textSecondary hover:text-white transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleRegister} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-textSecondary block mb-1">Full Name *</label>
                    <input 
                      type="text" 
                      required
                      value={regForm.name}
                      onChange={(e) => setRegForm({...regForm, name: e.target.value})}
                      className="w-full bg-background border border-white/5 focus:border-primary/50 text-white p-3 rounded-xl focus:outline-none transition" 
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="text-textSecondary block mb-1">Email *</label>
                    <input 
                      type="email" 
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({...regForm, email: e.target.value})}
                      className="w-full bg-background border border-white/5 focus:border-primary/50 text-white p-3 rounded-xl focus:outline-none transition" 
                      placeholder="jane.doe@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-textSecondary block mb-1">College</label>
                    <input 
                      type="text"
                      value={regForm.college}
                      onChange={(e) => setRegForm({...regForm, college: e.target.value})}
                      className="w-full bg-background border border-white/5 focus:border-primary/50 text-white p-3 rounded-xl focus:outline-none transition" 
                      placeholder="Stanford University"
                    />
                  </div>
                  <div>
                    <label className="text-textSecondary block mb-1">Degree</label>
                    <input 
                      type="text"
                      value={regForm.degree}
                      onChange={(e) => setRegForm({...regForm, degree: e.target.value})}
                      className="w-full bg-background border border-white/5 focus:border-primary/50 text-white p-3 rounded-xl focus:outline-none transition" 
                      placeholder="B.S. in Computer Science"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-textSecondary block mb-1">GitHub Profile Link</label>
                    <input 
                      type="text"
                      value={regForm.github}
                      onChange={(e) => setRegForm({...regForm, github: e.target.value})}
                      className="w-full bg-background border border-white/5 focus:border-primary/50 text-white p-3 rounded-xl focus:outline-none transition" 
                      placeholder="https://github.com/username"
                    />
                  </div>
                  <div>
                    <label className="text-textSecondary block mb-1">LinkedIn Profile Link</label>
                    <input 
                      type="text"
                      value={regForm.linkedin}
                      onChange={(e) => setRegForm({...regForm, linkedin: e.target.value})}
                      className="w-full bg-background border border-white/5 focus:border-primary/50 text-white p-3 rounded-xl focus:outline-none transition" 
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-textSecondary block mb-1">Upskilling Cohort</label>
                  <select 
                    value={regForm.cohort}
                    onChange={(e) => setRegForm({...regForm, cohort: e.target.value})}
                    className="w-full bg-background border border-white/5 focus:border-primary/50 text-white p-3 rounded-xl focus:outline-none transition"
                  >
                    <option value="Q3 Cohort - Senior AI Engineers">Q3 Cohort - Senior AI Engineers</option>
                    <option value="Q4 Cohort - Junior Engineers">Q4 Cohort - Junior Engineers</option>
                    <option value="Internal Upskilling Batch A">Internal Upskilling Batch A</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-background/50 border border-white/5 rounded-xl p-4">
                  <div>
                    <label className="text-textSecondary block mb-1">Completed Topics (0-8)</label>
                    <input 
                      type="number" 
                      min="0" 
                      max="8"
                      value={regForm.completedCount}
                      onChange={(e) => setRegForm({...regForm, completedCount: e.target.value})}
                      className="w-full bg-background border border-white/5 text-white p-2 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-textSecondary block mb-1">Skipped Topics (0-8)</label>
                    <input 
                      type="number" 
                      min="0" 
                      max="8"
                      value={regForm.skippedCount}
                      onChange={(e) => setRegForm({...regForm, skippedCount: e.target.value})}
                      className="w-full bg-background border border-white/5 text-white p-2 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
                  <button 
                    type="button" 
                    onClick={() => setShowRegForm(false)}
                    className="bg-background hover:bg-white/5 border border-white/5 text-textSecondary hover:text-white px-5 py-2.5 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="bg-primary hover:bg-primary/95 text-white font-semibold px-6 py-2.5 rounded-xl transition flex items-center gap-1"
                  >
                    {submitting && <Loader2 className="h-3 w-3 animate-spin" />} Save Candidate
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Main Columns layout */}
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-3 bg-surface border border-white/5 rounded-3xl">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <span className="text-textSecondary text-xs">Accessing hiring pipeline...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Candidates list */}
            <div className="lg:col-span-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-textSecondary px-1">Pipeline Registry</h3>
              
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                {candidates.map(c => {
                  const isActive = activeCandidate?.candidateId === c.candidateId;
                  return (
                    <div
                      key={c.candidateId}
                      onClick={() => handleSelectCandidate(c)}
                      className={`p-4 border rounded-2xl cursor-pointer transition flex items-center justify-between group bg-surface ${
                        isActive 
                          ? 'border-primary/45 shadow-lg shadow-primary/5 bg-surface' 
                          : 'border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 text-xs">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center transition ${
                          isActive ? 'bg-primary/20 text-primary' : 'bg-background text-textSecondary'
                        }`}>
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <span className={`font-semibold block transition ${isActive ? 'text-primary' : 'text-white group-hover:text-primary'}`}>{c.name}</span>
                          <span className="text-textSecondary text-[10px] block">{c.email}</span>
                        </div>
                      </div>

                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-lg border ${
                        c.status === 'verified'
                          ? 'bg-success/5 border-success/15 text-success'
                          : 'bg-warning/5 border-warning/15 text-warning'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Profile details + verification + intelligence */}
            <div className="lg:col-span-7 space-y-6">
              {activeCandidate && (
                <div className="bg-surface border border-white/5 rounded-3xl p-8 space-y-6 relative overflow-hidden">
                  
                  {/* Loading overlay for details */}
                  {detailLoading && (
                    <div className="absolute inset-0 bg-surface/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-2">
                      <Loader2 className="h-6 w-6 text-primary animate-spin" />
                      <span className="text-textSecondary text-xs">Running security checklists & AI indexers...</span>
                    </div>
                  )}

                  {/* Candidate Profile Details */}
                  <div className="flex items-start justify-between border-b border-white/5 pb-5">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-bold font-heading text-white">{activeCandidate.name}</h2>
                      <p className="text-textSecondary text-xs font-code">{activeCandidate.cohort}</p>
                    </div>

                    <div className="flex gap-2">
                      {activeCandidate.github && (
                        <a href={activeCandidate.github} target="_blank" rel="noreferrer" className="h-7 w-7 bg-background border border-white/5 rounded-lg flex items-center justify-center text-textSecondary hover:text-white transition">
                          <Globe className="h-4 w-4" />
                        </a>
                      )}
                      {activeCandidate.linkedin && (
                        <a href={activeCandidate.linkedin} target="_blank" rel="noreferrer" className="h-7 w-7 bg-background border border-white/5 rounded-lg flex items-center justify-center text-textSecondary hover:text-white transition">
                          <Link className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Profile parameters grid */}
                  <div className="grid grid-cols-2 gap-4 text-xs bg-background/40 border border-white/5 rounded-2xl p-4">
                    <div>
                      <span className="text-textSecondary block mb-0.5">Education Institution</span>
                      <span className="text-white font-medium block truncate">{activeCandidate.college || 'Not set'}</span>
                    </div>
                    <div>
                      <span className="text-textSecondary block mb-0.5">Degree Stream</span>
                      <span className="text-white font-medium block truncate">{activeCandidate.degree || 'Not set'}</span>
                    </div>
                  </div>

                  {/* Profile Verification Stage (with GUIDELINES) */}
                  {verification && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-textSecondary">Platform Verification Check</h3>
                      
                      {verification.pass ? (
                        <div className="bg-success/5 border border-success/15 rounded-2xl p-4 flex items-start gap-3 text-xs">
                          <Check className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="text-success font-semibold block">All Verification Checks Passed</span>
                            <span className="text-textSecondary font-light mt-0.5 block">Profile parameters, curriculum mappings, and progress levels comply with enterprise operating rules. Candidate is interview-ready.</span>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-warning/5 border border-warning/15 rounded-2xl p-4 space-y-3 text-xs">
                          <div className="flex items-start gap-3">
                            <ShieldAlert className="h-5 w-5 text-warning mt-0.5 flex-shrink-0" />
                            <div>
                              <span className="text-warning font-semibold block">Verification Alerts & Guidance</span>
                              <span className="text-textSecondary font-light mt-0.5 block">We detected some profile warnings. Review the guidelines below to proceed.</span>
                            </div>
                          </div>

                          <div className="pl-8 space-y-1.5 text-textSecondary font-light list-disc">
                            {verification.warnings.map((w, index) => (
                              <div key={index} className="flex gap-2 items-start text-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-warning mt-1.5 flex-shrink-0"></span>
                                <span>{w}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Candidate Intelligence Summary */}
                  {intelligence && (
                    <div className="space-y-4 border-t border-white/5 pt-5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-textSecondary flex items-center gap-1.5">
                        <Cpu className="h-4 w-4" /> AI Candidate Intelligence Summary
                      </h3>

                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="bg-background/30 border border-white/5 rounded-xl p-3">
                          <span className="text-textSecondary block mb-1">Learning Confidence</span>
                          <span className="text-white font-semibold text-sm flex items-center gap-1">
                            <Award className="h-4 w-4 text-primary" /> {Math.round(intelligence.learningConfidence * 100)}% accuracy
                          </span>
                        </div>
                        <div className="bg-background/30 border border-white/5 rounded-xl p-3">
                          <span className="text-textSecondary block mb-1">Recommended Starting Difficulty</span>
                          <span className="text-white font-semibold capitalize text-sm">{intelligence.recommendedDifficulty}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-textSecondary font-semibold block mb-1">Completed Topics ({intelligence.completedTopicsCount})</span>
                          <div className="flex flex-wrap gap-1">
                            {intelligence.completedTopics.slice(0, 3).map((ct, i) => (
                              <span key={i} className="bg-success/5 border border-success/15 text-success px-2 py-0.5 rounded text-[9px]">
                                {ct}
                              </span>
                            ))}
                            {intelligence.completedTopicsCount > 3 && <span className="text-textSecondary text-[9px] mt-0.5">+{intelligence.completedTopicsCount - 3} more</span>}
                          </div>
                        </div>
                        <div>
                          <span className="text-textSecondary font-semibold block mb-1">Skipped / Gaps ({intelligence.skippedTopicsCount})</span>
                          <div className="flex flex-wrap gap-1">
                            {intelligence.skippedTopics.slice(0, 3).map((st, i) => (
                              <span key={i} className="bg-warning/5 border border-warning/15 text-warning px-2 py-0.5 rounded text-[9px]">
                                {st}
                              </span>
                            ))}
                            {intelligence.skippedTopicsCount > 3 && <span className="text-textSecondary text-[9px] mt-0.5">+{intelligence.skippedTopicsCount - 3} more</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions footer */}
                  <div className="pt-6 border-t border-white/5 flex gap-4">
                    <button
                      onClick={() => handleStart(activeCandidate.candidateId)}
                      disabled={submitting}
                      className="flex-1 bg-primary hover:bg-primary/95 text-white font-semibold text-xs py-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-lg shadow-primary/20 border border-primary/20"
                    >
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                      Proceed to Interview Plan
                    </button>
                  </div>

                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
