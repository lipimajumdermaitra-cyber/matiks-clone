import React, { useState } from 'react';
import { playSfx, haptic } from '../lib/audio';

interface StreakGoalModalProps {
  currentGoal: number;
  onCommit: (days: number) => void;
  onClose?: () => void;
}

const GOALS = [
  { days: 7, reward: 35, note: "You'll be 8x more likely to keep playing. Smart pick." },
  { days: 14, reward: 140, note: 'Solid two-week rhythm. Big Pi coin bonus!' },
  { days: 30, reward: 210, note: 'Monthly grinder mode. Build true math speed.' },
  { days: 50, reward: 350, note: 'Legend status. Massive reward awaits!' },
];

export const StreakGoalModal: React.FC<StreakGoalModalProps> = ({ currentGoal, onCommit }) => {
  const [selected, setSelected] = useState(currentGoal || 7);
  const current = GOALS.find((g) => g.days === selected) || GOALS[0];

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 85, background: '#111111',
      display: 'flex', flexDirection: 'column', padding: '24px 18px 22px',
    }} className="anim-slide-up">
      {/* Mascot row matching screen recording (00:02:24) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 48, marginBottom: 34 }}>
        <div className="anim-float" style={{ flexShrink: 0 }}>
          <svg width="78" height="86" viewBox="0 0 80 90">
            {/* Ears */}
            <polygon points="10,28 18,4 34,22" fill="#8b7ce8" />
            <polygon points="70,28 62,4 46,22" fill="#8b7ce8" />
            {/* Body */}
            <rect x="10" y="20" width="60" height="58" rx="14" fill="#9c8df2" />
            {/* Legs */}
            <rect x="20" y="72" width="12" height="12" rx="4" fill="#8b7ce8" />
            <rect x="48" y="72" width="12" height="12" rx="4" fill="#8b7ce8" />
            {/* Eyes */}
            <path d="M26,42 Q32,48 38,42" stroke="#1c1933" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M44,42 Q50,48 56,42" stroke="#1c1933" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            {/* Smile */}
            <path d="M36,53 Q41,58 46,53" stroke="#1c1933" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <div style={{
          flex: 1, background: '#1e1e1e', border: '1px solid #303030',
          borderRadius: 16, padding: '14px 16px', fontSize: 13.5, lineHeight: 1.4,
          color: '#bcbcbc', position: 'relative',
        }}>
          {current.note}
        </div>
      </div>

      {/* Day options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {GOALS.map((g) => {
          const active = selected === g.days;
          return (
            <button
              key={g.days}
              onClick={() => {
                setSelected(g.days);
                playSfx('tap', 0.45);
                haptic(10);
              }}
              className="btn-press"
              style={{
                width: '100%', padding: '17px 18px', borderRadius: 12,
                background: active ? 'rgba(255, 138, 31, 0.14)' : '#171717',
                border: active ? '1.8px solid #ff8a1f' : '1px solid #2b2b2b',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                cursor: 'pointer', transition: 'all 0.15s ease',
              }}
            >
              <span className="font-chakra" style={{
                fontSize: 16, fontWeight: 700,
                color: active ? '#ff9d3b' : '#e0e0e0',
              }}>
                {g.days} Days
              </span>
              <span style={{ fontSize: 12.5, color: active ? '#e2c5a6' : '#8a8a8a', fontWeight: 600 }}>
                Earn {g.reward} Pies
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1 }} />

      <button
        onClick={() => {
          playSfx('streak_impact', 0.7);
          haptic([15, 25, 15]);
          onCommit(selected);
        }}
        className="btn-press font-chakra"
        style={{
          width: '100%', padding: '16px 0', borderRadius: 12, border: 'none',
          background: '#ff8a1f', color: '#111', fontSize: 15, fontWeight: 800,
          letterSpacing: '0.06em', cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(255, 138, 31, 0.35)',
        }}
      >
        COMMIT TO MY GOAL
      </button>
    </div>
  );
};
