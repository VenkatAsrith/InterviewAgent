import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Loader2, ArrowLeft, Users, CheckCircle, BarChart3, AlertCircle, RefreshCw, Cpu, Award, Zap, Compass, Activity } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const cohortData = await api.fetchCohortAnalytics();
      setAnalytics(cohortData);

      const candidateList = await api.listCandidates();
      setCandidates(candidateList);

      setLoading(false);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to load cohort analytics.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-textPrimary flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <span className="text-textSecondary text-sm font-medium font-code">Aggregating enterprise pipeline telemetry...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-textPrimary flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-white/5 rounded-2xl p-6 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-danger mx-auto" />
          <h3 className="font-heading font-semibold text-lg">Analytics Loading Failed</h3>
          <p className="text-textSecondary text-sm">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="w-full bg-primary hover:bg-primary/95 text-white py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try Again
          </button>
        </div>
      </div>
    );
  }

  const funnelData = [
    { name: 'Planned', value: analytics.completionFunnel?.planned || 0 },
    { name: 'In Progress', value: analytics.completionFunnel?.inProgress || 0 },
    { name: 'Completed', value: analytics.completionFunnel?.completed || 0 }
  ];

  // Derive average overall technical score from skills
  const avgTechnicalScore = analytics.averageSkills?.length > 0
    ? Math.round(analytics.averageSkills.reduce((sum, item) => sum + item.score, 0) / analytics.averageSkills.length)
    : 65;

  return (
    <div className="min-h-screen bg-background text-textPrimary py-12 px-6 relative selection:bg-primary selection:text-white font-body">
      {/* Background glow */}
      <div className="absolute top-0 right-10 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="space-y-1">
            <button 
              onClick={() => navigate('/')}
              className="text-textSecondary hover:text-white text-xs font-semibold uppercase tracking-wider transition flex items-center gap-1"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Landing
            </button>
            <h1 className="text-3xl font-heading font-black tracking-tight text-white">Enterprise Assessment Terminal</h1>
            <p className="text-textSecondary text-xs">Analyze diagnostic funnels, candidate confidence levels, and upskilling progress aggregates.</p>
          </div>

          <div className="flex items-center gap-2 text-textSecondary text-xs font-code">
            <Activity className="h-4 w-4 text-primary animate-pulse" />
            <span>Platform Active</span>
          </div>
        </div>

        {/* Dashboard Grid Row 1: Metrics summary */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-surface border border-white/5 rounded-2xl p-6 space-y-2">
            <div className="flex justify-between items-center text-textSecondary text-xs">
              <span className="font-semibold uppercase tracking-wider">Total Pipeline</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="text-3xl font-bold font-heading">{candidates.length}</div>
            <div className="text-textSecondary text-[10px] font-light">Registered enrollees inside active cohorts</div>
          </div>
          {/* Card 2 */}
          <div className="bg-surface border border-white/5 rounded-2xl p-6 space-y-2">
            <div className="flex justify-between items-center text-textSecondary text-xs">
              <span className="font-semibold uppercase tracking-wider">Avg Accuracy Score</span>
              <CheckCircle className="h-4 w-4 text-success" />
            </div>
            <div className="text-3xl font-bold font-heading">{Math.round(analytics.averageConfidence * 100)}%</div>
            <div className="text-textSecondary text-[10px] font-light">Evaluated confidence across total turns</div>
          </div>
          {/* Card 3 */}
          <div className="bg-surface border border-white/5 rounded-2xl p-6 space-y-2">
            <div className="flex justify-between items-center text-textSecondary text-xs">
              <span className="font-semibold uppercase tracking-wider">Avg Technical Score</span>
              <Award className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="text-3xl font-bold font-heading">{avgTechnicalScore}/100</div>
            <div className="text-textSecondary text-[10px] font-light">Recruiter report average competency rating</div>
          </div>
          {/* Card 4 */}
          <div className="bg-surface border border-white/5 rounded-2xl p-6 space-y-2">
            <div className="flex justify-between items-center text-textSecondary text-xs">
              <span className="font-semibold uppercase tracking-wider">Finished assessments</span>
              <BarChart3 className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-3xl font-bold font-heading">{analytics.completionFunnel?.completed || 0}</div>
            <div className="text-textSecondary text-[10px] font-light">Assessments fully completed in completed sessions</div>
          </div>
        </div>

        {/* Dashboard Grid Row 2: Charts and weaknesses */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Completion Funnel Bar Chart */}
          <div className="bg-surface border border-white/5 rounded-3xl p-6 flex flex-col justify-between min-h-[300px]">
            <h3 className="font-heading font-semibold text-xs text-textSecondary uppercase tracking-wider mb-4">Lifecycle Funnel Status</h3>
            <div className="h-56 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical" margin={{ left: -10, right: 10 }}>
                  <XAxis type="number" stroke="#94A3B8" fontSize={9} />
                  <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#141B34', borderColor: '#ffffff10' }} />
                  <Bar dataKey="value" fill="#4F7DFF" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Average Skills Radar Chart */}
          <div className="bg-surface border border-white/5 rounded-3xl p-6 flex flex-col justify-between min-h-[300px]">
            <h3 className="font-heading font-semibold text-xs text-textSecondary uppercase tracking-wider mb-4">Cohort Skill Competency Map</h3>
            <div className="h-56 w-full">
              {analytics.averageSkills?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="62%" data={analytics.averageSkills}>
                    <PolarGrid stroke="#ffffff10" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 8 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 8 }} />
                    <Radar name="Cohort Avg" dataKey="score" stroke="#22C55E" fill="#22C55E" fillOpacity={0.1} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-textSecondary text-xs italic">
                  Awaiting completed report syntheses
                </div>
              )}
            </div>
          </div>

          {/* Weak Concepts Card */}
          <div className="bg-surface border border-white/5 rounded-3xl p-6 flex flex-col min-h-[300px]">
            <h3 className="font-heading font-semibold text-xs text-textSecondary uppercase tracking-wider mb-4 flex items-center gap-1">
              <Zap className="h-4 w-4 text-warning" /> Flagged Concept Gaps
            </h3>
            <div className="space-y-4 my-auto">
              {analytics.commonWeakTopics?.length > 0 ? (
                analytics.commonWeakTopics.map((item, index) => (
                  <div key={index} className="flex justify-between items-center text-xs">
                    <span className="text-white font-medium">{item.concept}</span>
                    <span className="bg-warning/10 border border-warning/15 text-warning px-2.5 py-0.5 rounded-lg font-code">
                      {item.count} flag{item.count > 1 ? 's' : ''}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center text-textSecondary text-xs italic py-12">
                  No concept gaps flagged across active runs
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cohort Candidates Table */}
        <div className="bg-surface border border-white/5 rounded-3xl p-8 space-y-6">
          <h3 className="font-heading font-semibold text-lg">Active Assessments</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/5 text-textSecondary">
                  <th className="pb-3 font-semibold">Name</th>
                  <th className="pb-3 font-semibold">University / Cohort</th>
                  <th className="pb-3 font-semibold">Verification</th>
                  <th className="pb-3 font-semibold">Assessment Phase</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white">
                {candidates.map((c, i) => {
                  const hasSession = !!c.latestSession;
                  const statusLabel = hasSession 
                    ? c.latestSession.status === 'completed'
                      ? 'Finished / Evaluated'
                      : 'Active / Assessing'
                    : 'Planned / Awaiting Strategy';

                  const statusColor = hasSession
                    ? c.latestSession.status === 'completed'
                      ? 'text-success'
                      : 'text-primary animate-pulse'
                    : 'text-textSecondary';

                  return (
                    <tr key={i} className="hover:bg-background/20 transition">
                      <td className="py-4">
                        <span className="font-semibold block">{c.name}</span>
                        <span className="text-textSecondary text-[10px] block">{c.email}</span>
                      </td>
                      <td className="py-4 text-textSecondary">
                        <span className="block text-white font-medium">{c.college || 'N/A'}</span>
                        <span className="block text-[10px]">{c.cohort}</span>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold uppercase ${
                          c.status === 'verified' 
                            ? 'bg-success/5 border-success/15 text-success' 
                            : 'bg-warning/5 border-warning/15 text-warning'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className={`font-semibold capitalize flex items-center gap-1.5 ${statusColor}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${hasSession && c.latestSession.status === 'completed' ? 'bg-success' : hasSession ? 'bg-primary' : 'bg-white/20'}`}></span>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        {hasSession && c.latestSession.status === 'completed' ? (
                          <button
                            onClick={() => {
                              api.resumeSession(c.candidateId);
                              navigate(`/report/${c.latestSession.sessionId}`);
                            }}
                            className="bg-success/10 hover:bg-success border border-success/20 hover:border-success text-success hover:text-white font-semibold px-4 py-1.5 rounded-lg transition"
                          >
                            Inspect Report
                          </button>
                        ) : hasSession && c.latestSession.status === 'in_progress' ? (
                          <button
                            onClick={() => {
                              api.resumeSession(c.candidateId);
                              navigate(`/interview/${c.latestSession.sessionId}`);
                            }}
                            className="bg-primary/10 hover:bg-primary border border-primary/20 hover:border-primary text-primary hover:text-white font-semibold px-4 py-1.5 rounded-lg transition"
                          >
                            View Workspace
                          </button>
                        ) : (
                          <button
                            onClick={() => navigate('/candidates')}
                            className="bg-surface hover:bg-white/5 border border-white/5 text-textSecondary hover:text-white font-semibold px-4 py-1.5 rounded-lg transition"
                          >
                            Verify & Plan
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
