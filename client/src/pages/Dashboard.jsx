import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Loader2, ArrowLeft, Users, CheckCircle, BarChart3, AlertCircle, RefreshCw, Award, Zap, Activity } from 'lucide-react';

// ── Mini stat card ────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon: Icon, iconColor = '#3B82F6' }) => (
  <div className="surface-card p-6 space-y-2">
    <div className="flex justify-between items-center">
      <span className="font-code text-[9px] uppercase tracking-widest font-semibold" style={{ color: '#6B677A' }}>{label}</span>
      <div className="h-7 w-7 rounded-lg flex items-center justify-center"
        style={{ background: `${iconColor}15`, border: `1px solid ${iconColor}22` }}>
        <Icon className="h-3.5 w-3.5" style={{ color: iconColor }} />
      </div>
    </div>
    <div className="font-heading font-semibold text-3xl tracking-tight text-textPrimary">{value}</div>
    <div className="text-[10px] font-light" style={{ color: '#6B677A' }}>{sub}</div>
  </div>
);

const CUSTOM_TOOLTIP_STYLE = {
  backgroundColor: 'rgba(13, 20, 35, 0.95)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  color: '#F8FAFC',
  fontSize: '11px'
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true); setError(null);
      const [cohortData, candidateList] = await Promise.all([api.fetchCohortAnalytics(), api.listCandidates()]);
      setAnalytics(cohortData);
      setCandidates(candidateList);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to load cohort analytics.');
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  if (loading) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <div className="h-12 w-12 rounded-full flex items-center justify-center animate-pink-pulse"
        style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }}>
        <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#3B82F6' }} />
      </div>
      <span className="text-xs font-code tracking-wide" style={{ color: '#6B677A' }}>Aggregating enterprise pipeline telemetry...</span>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="surface-card max-w-md w-full p-7 text-center space-y-5">
        <AlertCircle className="h-10 w-10 mx-auto" style={{ color: '#EF4444' }} />
        <h3 className="font-heading font-bold text-base">Analytics Loading Failed</h3>
        <p className="text-xs" style={{ color: '#6B677A' }}>{error}</p>
        <button onClick={fetchDashboardData}
          className="pink-pill text-white py-2.5 text-xs font-semibold w-full flex items-center justify-center gap-1.5"
          style={{ boxShadow: '0 4px 20px rgba(59,130,246,0.3)' }}>
          <RefreshCw className="h-3 w-3" /> Try Again
        </button>
      </div>
    </div>
  );

  const funnelData = [
    { name: 'Planned',     value: analytics.completionFunnel?.planned    || 0 },
    { name: 'In Progress', value: analytics.completionFunnel?.inProgress || 0 },
    { name: 'Completed',   value: analytics.completionFunnel?.completed  || 0 }
  ];

  const avgTechnicalScore = analytics.averageSkills?.length > 0
    ? Math.round(analytics.averageSkills.reduce((s, i) => s + i.score, 0) / analytics.averageSkills.length) : 65;

  return (
    <div className="min-h-screen bg-background text-textPrimary py-10 px-6 relative font-body">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-5%] right-[-5%] w-[500px] h-[500px] rounded-full blur-[140px]"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)' }} />
      </div>

      <div className="max-w-6xl mx-auto space-y-7 relative z-10">

        {/* ── Nav ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between pb-5"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="space-y-1">
            <button onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-colors mb-2"
              style={{ color: '#6B677A' }}
              onMouseEnter={e => e.currentTarget.style.color = '#F8FAFC'}
              onMouseLeave={e => e.currentTarget.style.color = '#6B677A'}>
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Landing
            </button>
            <h1 className="font-heading font-semibold text-2xl tracking-tight">Enterprise Assessment Terminal</h1>
            <p className="text-xs font-light" style={{ color: '#6B677A' }}>
              Analyze diagnostic funnels, candidate confidence levels, and upskilling progress aggregates.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-code" style={{ color: '#6B677A' }}>
            <span className="h-2 w-2 rounded-full animate-pink-pulse" style={{ background: '#3B82F6' }} />
            <span>Platform Active</span>
          </div>
        </div>

        {/* ── Metric cards ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
          <StatCard label="Total Pipeline"      value={candidates.length}                              sub="Registered enrollees inside active cohorts"          icon={Users}      iconColor="#3B82F6" />
          <StatCard label="Avg Accuracy Score"  value={`${Math.round(analytics.averageConfidence * 100)}%`} sub="Evaluated confidence across total turns"         icon={CheckCircle} iconColor="#10D48E" />
          <StatCard label="Avg Technical Score" value={`${avgTechnicalScore}/100`}                    sub="Recruiter report average competency rating"          icon={Award}      iconColor="#6366F1" />
          <StatCard label="Assessments Done"    value={analytics.completionFunnel?.completed || 0}    sub="Fully completed sessions"                           icon={BarChart3}   iconColor="#F59E0B" />
        </div>

        {/* ── Charts row ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Funnel Bar Chart */}
          <div className="surface-card p-6 flex flex-col min-h-[280px]">
            <span className="font-code text-[9px] uppercase tracking-widest font-semibold mb-5" style={{ color: '#6B677A' }}>Lifecycle Funnel Status</span>
            <div className="h-48 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical" margin={{ left: -10, right: 10 }}>
                  <XAxis type="number" stroke="#1f293d" fontSize={9} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#1f293d" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="value" fill="#3B82F6" radius={[0, 6, 6, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="surface-card p-6 flex flex-col min-h-[280px]">
            <span className="font-code text-[9px] uppercase tracking-widest font-semibold mb-5" style={{ color: '#6B677A' }}>Cohort Skill Competency Map</span>
            <div className="h-48 w-full flex-1">
              {analytics.averageSkills?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="62%" data={analytics.averageSkills}>
                    <PolarGrid stroke="rgba(255,255,255,0.05)" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: '#6B677A', fontSize: 8 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#6B677A', fontSize: 7 }} />
                    <Radar name="Cohort Avg" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.12} strokeWidth={1.5} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs italic" style={{ color: '#6B677A' }}>
                  Awaiting completed report syntheses
                </div>
              )}
            </div>
          </div>

          {/* Weak Concepts */}
          <div className="surface-card p-6 flex flex-col min-h-[280px]">
            <div className="flex items-center gap-2 mb-5">
              <Zap className="h-3.5 w-3.5" style={{ color: '#F59E0B' }} />
              <span className="font-code text-[9px] uppercase tracking-widest font-semibold" style={{ color: '#6B677A' }}>Flagged Concept Gaps</span>
            </div>
            <div className="space-y-3 flex-1">
              {analytics.commonWeakTopics?.length > 0 ? analytics.commonWeakTopics.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-xs">
                  <span className="text-textPrimary font-medium">{item.concept}</span>
                  <span className="badge badge-warning">{item.count} flag{item.count > 1 ? 's' : ''}</span>
                </div>
              )) : (
                <div className="text-center text-xs italic py-8" style={{ color: '#6B677A' }}>
                  No concept gaps flagged across active runs
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Candidates table ─────────────────────────────────────── */}
        <div className="surface-card p-7">
          <h3 className="font-heading font-bold text-base mb-6">Active Assessments</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  {['Name', 'University / Cohort', 'Verification', 'Assessment Phase', ''].map(h => (
                    <th key={h} className="pb-3 font-code text-[9px] uppercase tracking-widest font-semibold pr-4"
                      style={{ color: '#6B677A' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {candidates.map((c, i) => {
                  const hasSession  = !!c.latestSession;
                  const isDone      = hasSession && c.latestSession.status === 'completed';
                  const isActive    = hasSession && c.latestSession.status === 'in_progress';
                  const statusLabel = isDone ? 'Evaluated' : isActive ? 'Assessing' : 'Awaiting';
                  const statusColor = isDone ? '#10D48E' : isActive ? '#3B82F6' : '#6B677A';

                  return (
                    <tr key={i} className="group transition-colors"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td className="py-3.5 pr-4">
                        <span className="font-semibold block text-textPrimary">{c.name}</span>
                        <span className="text-[10px] font-light" style={{ color: '#6B677A' }}>{c.email}</span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="block font-medium text-textPrimary">{c.college || 'N/A'}</span>
                        <span className="text-[10px]" style={{ color: '#6B677A' }}>{c.cohort}</span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={`badge ${c.status === 'verified' ? 'badge-success' : 'badge-warning'}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="flex items-center gap-1.5 font-semibold capitalize">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: statusColor }} />
                          <span style={{ color: statusColor }}>{statusLabel}</span>
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        {isDone ? (
                          <button onClick={() => { api.resumeSession(c.candidateId); navigate(`/report/${c.latestSession.sessionId}`); }}
                            className="badge badge-success hover:opacity-80 transition-opacity cursor-pointer">
                            Inspect Report
                          </button>
                        ) : isActive ? (
                          <button onClick={() => { api.resumeSession(c.candidateId); navigate(`/interview/${c.latestSession.sessionId}`); }}
                            className="badge badge-pink hover:opacity-80 transition-opacity cursor-pointer">
                            View Workspace
                          </button>
                        ) : (
                          <button onClick={() => navigate('/candidates')}
                            className="badge hover:opacity-80 transition-opacity cursor-pointer"
                            style={{ background: 'rgba(255,255,255,0.05)', color: '#6B677A', border: '1px solid rgba(255,255,255,0.08)' }}>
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
