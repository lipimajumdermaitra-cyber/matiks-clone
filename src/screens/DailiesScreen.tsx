import React, { useState } from 'react';
import { Lock, Clock, CheckCircle2 } from 'lucide-react';
import { UserState } from '../lib/store';
import { playSfx, haptic } from '../lib/audio';

interface DailiesScreenProps {
  user: UserState;
  onStartDaily: (kind: 'sudoku' | 'crossmath' | 'zip' | 'pipes' | 'mindsnap' | 'sprint') => void;
}

export const DailiesScreen: React.FC<DailiesScreenProps> = ({ user, onStartDaily }) => {
  const [tab, setTab] = useState<'puzzles' | 'maths' | 'memory'>('puzzles');
  const completedCount = user.completedDailies.length;
  const pct = Math.min(100, (completedCount / 4) * 100);

  const cards = [
    {
      id: 'sudoku' as const, title: 'SUDOKU', color: '#45d96c',
      preview: (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,12px)', gap: 3 }}>
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: [0,3,5,6,9,10,12,15].includes(i) ? '#45d96c' : '#254a30' }} />
          ))}
        </div>
      ),
    },
    {
      id: 'crossmath' as const, title: 'CROSS MATH', color: '#45d96c',
      preview: (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,14px)', gap: 4 }}>
          {[1,1,1,1,0,1,1,1,1].map((v, i) => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: v ? '#45d96c' : 'transparent' }} />
          ))}
        </div>
      ),
    },
    {
      id: 'zip' as const, title: 'ZIP', color: '#59f0a8',
      preview: (
        <svg width="64" height="54" viewBox="0 0 64 54">
          <path d="M12,10 H50 V28 H14 V44 H52" fill="none" stroke="#59f0a8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="10" r="6" fill="#fff" />
          <circle cx="52" cy="44" r="6" fill="#fff" />
        </svg>
      ),
    },
    {
      id: 'pipes' as const, title: 'PIPES', color: '#59f0a8',
      preview: (
        <svg width="64" height="54" viewBox="0 0 64 54">
          <path d="M10,27 H54 M32,8 V46" stroke="#59f0a8" strokeWidth="7" strokeLinecap="round" />
          <circle cx="32" cy="27" r="8" fill="#1a1a1a" stroke="#59f0a8" strokeWidth="5" />
        </svg>
      ),
    },
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '8px 14px 20px' }} className="no-scrollbar">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div className="font-chakra" style={{ fontSize: 18, fontWeight: 700, color: '#f5f5f5' }}>
          Daily Challenges
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: '#999' }}>
          <Clock size={13} /> 06:26:08
        </div>
      </div>

      {/* Tabs matching screen recording (00:08:24) */}
      <div style={{ display: 'flex', gap: 18, borderBottom: '1px solid #242424', marginBottom: 16 }}>
        {([
          { id: 'puzzles', label: `Puzzles ${Math.min(completedCount, 4)}/4` },
          { id: 'maths', label: 'Maths 0/2' },
          { id: 'memory', label: 'Memory 0/1' },
        ] as const).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); playSfx('tap', 0.4); }}
              style={{
                background: 'transparent', border: 'none',
                borderBottom: active ? '2px solid #45d96c' : '2px solid transparent',
                padding: '0 0 10px', cursor: 'pointer',
                fontFamily: 'ChakraPetch, sans-serif', fontSize: 12.5, fontWeight: 700,
                color: active ? '#45d96c' : '#777',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Progress banner card */}
      <div style={{
        background: 'linear-gradient(180deg, #102a16 0%, #141a15 100%)',
        border: '1px solid #23472b', borderRadius: 16, padding: '18px 16px', marginBottom: 16,
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="font-chakra" style={{ fontSize: 32, fontWeight: 800, color: '#45d96c', lineHeight: 1 }}>
            {Math.min(completedCount, 4)}<span style={{ color: '#2b7d42' }}>/4</span>
          </div>
          <div style={{ fontSize: 12, color: '#7ea988', marginTop: 4 }}>Puzzle Completed</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}>
          <div style={{ flex: 1, height: 8, borderRadius: 99, background: '#1e2e21', position: 'relative' }}>
            <div style={{
              height: '100%', width: `${pct}%`, borderRadius: 99,
              background: '#45d96c', transition: 'width 0.35s ease',
            }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 24, height: 24, borderRadius: 99,
                background: completedCount >= 2 ? '#a9f029' : '#2a332b',
                color: completedCount >= 2 ? '#111' : '#888',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 900,
              }}>π</div>
              <div className="font-chakra" style={{ fontSize: 9.5, color: '#999' }}>5</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 24, height: 24, borderRadius: 99,
                background: completedCount >= 4 ? '#a9f029' : '#2a332b',
                color: completedCount >= 4 ? '#111' : '#888',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 900,
              }}>π</div>
              <div className="font-chakra" style={{ fontSize: 9.5, color: '#999' }}>15</div>
            </div>
          </div>
        </div>
      </div>

      {tab === 'puzzles' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {cards.map((c) => {
            const solved = user.completedDailies.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => { playSfx('pop', 0.5); haptic(12); onStartDaily(c.id); }}
                className="btn-press neon-card-border"
                style={{
                  background: '#171717', borderRadius: 16, padding: '12px 12px 14px',
                  textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                  justifyContent: 'space-between', minHeight: 162,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: '#8c8c8c' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    Easy {solved ? <CheckCircle2 size={12} color="#45d96c" /> : <span style={{ width: 9, height: 9, borderRadius: 99, border: '1.5px solid #555', display: 'inline-block' }} />}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#666' }}>
                    Hard <Lock size={10} />
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '10px 0' }}>
                  {c.preview}
                </div>

                <div className="font-bebas" style={{ fontSize: 28, color: '#f5f5f5', lineHeight: 0.96 }}>
                  {c.title}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'maths' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={() => { playSfx('pop', 0.5); onStartDaily('sprint'); }}
            className="btn-press neon-card-border"
            style={{ background: '#1b1b1b', borderRadius: 16, padding: 18, textAlign: 'left', cursor: 'pointer' }}
          >
            <div className="font-bebas" style={{ fontSize: 28, color: '#a9f029' }}>DAILY SPRINT</div>
            <div style={{ fontSize: 12.5, color: '#999' }}>Score 8+ in 60 seconds to earn +20 π</div>
          </button>
        </div>
      )}

      {tab === 'memory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={() => { playSfx('pop', 0.5); onStartDaily('mindsnap'); }}
            className="btn-press neon-card-border"
            style={{ background: '#1b1b1b', borderRadius: 16, padding: 18, textAlign: 'left', cursor: 'pointer' }}
          >
            <div className="font-bebas" style={{ fontSize: 28, color: '#78f2e8' }}>DAILY MIND SNAP</div>
            <div style={{ fontSize: 12.5, color: '#999' }}>Clear 3 memory boards in 45 seconds</div>
          </button>
        </div>
      )}
    </div>
  );
};
