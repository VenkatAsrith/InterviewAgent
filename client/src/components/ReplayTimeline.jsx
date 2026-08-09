import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import {
  MessageSquare, Brain, ChevronRight, AlertCircle, Loader2,
  CheckCircle2, Zap, GitBranch, BookOpen, TrendingUp, Clock
} from 'lucide-react';

// ── Event type config ──────────────────────────────────────────────────────
const EVENT_CONFIG = {
  question: {
    label: 'Question',
    icon: MessageSquare,
    color: '#3B82F6',
    bg: 'rgba(59, 130, 246, 0.08)',
    border: 'rgba(59, 130, 246, 0.22)',
    dot: '#3B82F6',
    badge: 'rgba(59, 130, 246, 0.12)'
  },
  evaluation: {
    label: 'Evaluation',
    icon: CheckCircle2,
    color: '#22D3EE',
    bg: 'rgba(34,211,238,0.08)',
    border: 'rgba(34,211,238,0.22)',
    dot: '#22D3EE',
    badge: 'rgba(34,211,238,0.15)'
  },
  follow_up: {
    label: 'Follow-up',
    icon: GitBranch,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.22)',
    dot: '#F59E0B',
    badge: 'rgba(245,158,11,0.15)'
  },
  topic_change: {
    label: 'State Change',
    icon: Zap,
    color: '#A78BFA',
    bg: 'rgba(167,139,250,0.08)',
    border: 'rgba(167,139,250,0.22)',
    dot: '#A78BFA',
    badge: 'rgba(167,139,250,0.15)'
  },
  answer: {
    label: 'Answer',
    icon: BookOpen,
    color: '#34D399',
    bg: 'rgba(52,211,153,0.08)',
    border: 'rgba(52,211,153,0.22)',
    dot: '#34D399',
    badge: 'rgba(52,211,153,0.15)'
  }
};

const DEFAULT_CONFIG = {
  label: 'Event',
  icon: Brain,
  color: '#94A3B8',
  bg: 'rgba(148,163,184,0.06)',
  border: 'rgba(148,163,184,0.15)',
  dot: '#94A3B8',
  badge: 'rgba(148,163,184,0.12)'
};

// ── Extracts state machine tag from summary string ─────────────────────────
function extractState(summary) {
  const match = summary?.match(/\[State:\s*([^\]]+)\]/);
  return match ? match[1] : null;
}

// ── Strips [State: XYZ] prefix from display text ──────────────────────────
function cleanSummary(summary) {
  return (summary || '').replace(/\[State:\s*[^\]]+\]\s*/, '').trim();
}

// ── Format timestamp ───────────────────────────────────────────────────────
function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ── Single timeline event card ─────────────────────────────────────────────
function TimelineEvent({ event, index, isLast }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = EVENT_CONFIG[event.eventType] || DEFAULT_CONFIG;
  const Icon = cfg.icon;
  const state = extractState(event.summary);
  const displayText = cleanSummary(event.summary);

  return (
    <div
      style={{
        display: 'flex',
        gap: '0px',
        animation: `fadeSlideIn 0.35s ease both`,
        animationDelay: `${index * 0.04}s`
      }}
    >
      {/* ── Connector track ─────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '32px', flexShrink: 0 }}>
        {/* Dot */}
        <div style={{
          width: '11px',
          height: '11px',
          borderRadius: '50%',
          background: cfg.dot,
          boxShadow: `0 0 8px ${cfg.dot}60`,
          border: `2px solid ${cfg.dot}40`,
          marginTop: '18px',
          flexShrink: 0,
          zIndex: 1
        }} />
        {/* Track line */}
        {!isLast && (
          <div style={{
            width: '2px',
            flex: 1,
            background: 'linear-gradient(to bottom, rgba(148,163,184,0.15) 0%, rgba(148,163,184,0.04) 100%)',
            marginTop: '4px',
            minHeight: '24px'
          }} />
        )}
      </div>

      {/* ── Event card ─────────────────────────────────────────────── */}
      <div style={{ flex: 1, paddingBottom: isLast ? '0' : '10px', paddingLeft: '12px' }}>
        <div
          onClick={() => setExpanded(e => !e)}
          style={{
            background: expanded ? cfg.bg : 'rgba(255,255,255,0.025)',
            border: `1px solid ${expanded ? cfg.border : 'rgba(255,255,255,0.05)'}`,
            borderRadius: '14px',
            padding: '12px 14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            position: 'relative',
            overflow: 'hidden'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = cfg.bg;
            e.currentTarget.style.borderColor = cfg.border;
            e.currentTarget.style.transform = 'translateX(3px)';
          }}
          onMouseLeave={e => {
            if (!expanded) {
              e.currentTarget.style.background = 'rgba(255,255,255,0.025)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
            }
            e.currentTarget.style.transform = 'translateX(0)';
          }}
        >
          {/* Glow accent line */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
            background: `linear-gradient(90deg, ${cfg.color}60, transparent)`,
            borderRadius: '14px 14px 0 0',
            opacity: expanded ? 1 : 0,
            transition: 'opacity 0.2s'
          }} />

          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: displayText ? '6px' : '0' }}>
            {/* Event type badge */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: cfg.badge,
              borderRadius: '6px',
              padding: '2px 7px',
              flexShrink: 0
            }}>
              <Icon size={10} color={cfg.color} />
              <span style={{ color: cfg.color, fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'monospace' }}>
                {cfg.label}
              </span>
            </div>

            {/* State machine badge */}
            {state && (
              <span style={{
                background: 'rgba(167,139,250,0.1)',
                border: '1px solid rgba(167,139,250,0.2)',
                color: '#A78BFA',
                fontSize: '8px',
                fontFamily: 'monospace',
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: '5px',
                letterSpacing: '0.06em'
              }}>
                {state}
              </span>
            )}

            {/* Timestamp */}
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={9} color='#475569' />
              <span style={{ color: '#475569', fontSize: '9px', fontFamily: 'monospace' }}>{formatTime(event.timestamp)}</span>
            </div>

            {/* Expand chevron */}
            <ChevronRight
              size={12}
              color='#475569'
              style={{
                transition: 'transform 0.2s',
                transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                flexShrink: 0
              }}
            />
          </div>

          {/* Summary text — always visible (truncated) */}
          {displayText && (
            <p style={{
              color: expanded ? '#E2E8F0' : '#94A3B8',
              fontSize: '11px',
              lineHeight: '1.5',
              margin: 0,
              fontFamily: 'monospace',
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: expanded ? 'unset' : 2,
              WebkitBoxOrient: 'vertical',
              transition: 'color 0.2s'
            }}>
              {displayText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export default function ReplayTimeline({ sessionId }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!sessionId) return;
    api.fetchInterviewLog(sessionId)
      .then(data => {
        setEvents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error('ReplayTimeline: failed to fetch log:', err);
        setError(err.message || 'Could not load interview log.');
        setLoading(false);
      });
  }, [sessionId]);

  const eventTypes = ['all', ...Object.keys(EVENT_CONFIG)];
  const filtered = filter === 'all' ? events : events.filter(e => e.eventType === filter);

  // Count by type for badges
  const counts = {};
  events.forEach(e => { counts[e.eventType] = (counts[e.eventType] || 0) + 1; });

  return (
    <div style={{ marginTop: '0' }}>
      {/* ── CSS keyframe injected via style tag ─ */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .rt-filter-btn {
          transition: all 0.18s ease;
          cursor: pointer;
          border: none;
          outline: none;
          background: transparent;
        }
        .rt-filter-btn:hover { opacity: 0.85; }
      `}</style>

      {/* ── Filter bar ────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px',
        marginBottom: '20px',
        alignItems: 'center'
      }}>
        <span style={{ color: '#475569', fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginRight: '4px', fontFamily: 'monospace' }}>
          Filter:
        </span>
        {eventTypes.map(type => {
          const cfg = type === 'all' ? null : (EVENT_CONFIG[type] || DEFAULT_CONFIG);
          const isActive = filter === type;
          const count = type === 'all' ? events.length : (counts[type] || 0);
          return (
            <button
              key={type}
              className="rt-filter-btn"
              onClick={() => setFilter(type)}
              style={{
                padding: '4px 10px',
                borderRadius: '8px',
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                fontFamily: 'monospace',
                color: isActive ? (cfg ? cfg.color : '#E2E8F0') : '#64748B',
                background: isActive ? (cfg ? cfg.bg : 'rgba(255,255,255,0.06)') : 'rgba(255,255,255,0.03)',
                border: `1px solid ${isActive ? (cfg ? cfg.border : 'rgba(255,255,255,0.12)') : 'rgba(255,255,255,0.05)'}`,
              }}
            >
              {type === 'all' ? 'All' : (EVENT_CONFIG[type]?.label || type)} {count > 0 && `(${count})`}
            </button>
          );
        })}

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <TrendingUp size={10} color='#475569' />
          <span style={{ color: '#475569', fontSize: '9px', fontFamily: 'monospace' }}>
            {events.length} total events
          </span>
        </div>
      </div>

      {/* ── Loading / Error / Empty states ──────────────────────────── */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '24px 0', color: '#475569' }}>
          <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
          <span style={{ fontSize: '12px', fontFamily: 'monospace' }}>Loading AI decision audit trail...</span>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '12px 16px', borderRadius: '12px',
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
          color: '#FCA5A5', fontSize: '11px'
        }}>
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '32px 0', color: '#475569',
          fontSize: '12px', fontFamily: 'monospace'
        }}>
          No {filter !== 'all' ? filter.replace('_', ' ') : ''} events recorded for this session.
        </div>
      )}

      {/* ── Timeline events ───────────────────────────────────────────── */}
      {!loading && !error && filtered.length > 0 && (
        <div style={{ paddingLeft: '8px' }}>
          {filtered.map((event, i) => (
            <TimelineEvent
              key={`${event.eventType}-${i}`}
              event={event}
              index={i}
              isLast={i === filtered.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
