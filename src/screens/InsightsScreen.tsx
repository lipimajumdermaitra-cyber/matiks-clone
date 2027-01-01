import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { UserState } from '../lib/store';
import { playSfx } from '../lib/audio';

export const InsightsScreen: React.FC<{ user: UserState; onBack: () => void }> = ({ user, onBack }) => {
  const hist = user.ratingHistory.length >= 2 ? user.ratingHistory : [960, user.rating];
  const min = Math.min(...hist) - 10;
  const max = Math.max(...hist) + 10;
  const pts = hist.map((val, i) => {
    const x = (i / (hist.length - 1)) * 280 + 10;
    const y = 110 - ((val - min) / (max - min || 1)) * 90;
    return `${x},${y}`;
  }).join(' ');

  const wins = user.matches.filter((m) => m.won).length;
  const winRate = user.matches.length ? Math.round((wins / user.matches.length) * 100) : 0;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px 24px' }} className="no-scrollbar anim-slide-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <button onClick={() => { playSfx('tap', 0.4); onBack(); }} className="btn-press" style={{
          width: 34, height: 34, borderRadius: 99, background: '#1c1c1c', border: '1px solid #303030',
          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}><ArrowLeft size={16} /></button>
        <div className="font-bebas" style={{ fontSize: 30, color: '#a896ff' }}>INSIGHTS</div>
      </div>

      {/* Rating Chart */}
      <div style={{
        background: '#171717', border: '1px solid #2b2b2b', borderRadius: 18, padding: 16, marginBottom: 14,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11.5, color: '#888' }}>CURRENT RATING</div>
            <div className="font-chakra" style={{ fontSize: 32, fontWeight: 700, color: '#a9f029' }}>{user.rating}</div>
          </div>
          <span className="font-chakra" style={{ fontSize: 12, color: '#59f0a8', fontWeight: 700 }}>▲ ACTIVE</span>
        </div>
        <svg viewBox="0 0 300 125" style={{ width: '100%', height: 125 }}>
          <line x1="10" y1="20" x2="290" y2="20" stroke="#252525" strokeDasharray="4" />
          <line x1="10" y1="65" x2="290" y2="65" stroke="#252525" strokeDasharray="4" />
          <line x1="10" y1="110" x2="290" y2="110" stroke="#252525" />
          <polyline points={pts} fill="none" stroke="#a896ff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {hist.map((val, i) => {
            const x = (i / (hist.length - 1)) * 280 + 10;
            const y = 110 - ((val - min) / (max - min || 1)) * 90;
            return <circle key={i} cx={x} cy={y} r="4" fill="#a9f029" />;
          })}
        </svg>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
        {[
          { label: 'WIN RATE', val: `${winRate}%`, color: '#a9f029' },
          { label: 'MATCHES', val: user.matches.length, color: '#78f2e8' },
          { label: 'STREAK', val: `${user.streak}d`, color: '#ff8a1f' },
        ].map((s) => (
          <div key={s.label} style={{
            background: '#171717', border: '1px solid #2a2a2a', borderRadius: 14, padding: '12px 10px', textAlign: 'center',
          }}>
            <div className="font-chakra" style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 10, color: '#888', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Matches */}
      <div className="font-chakra" style={{ fontSize: 12, color: '#888', letterSpacing: '0.08em', marginBottom: 8, fontWeight: 700 }}>
        RECENT MATCHES
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {user.matches.slice(0, 10).map((m) => (
          <div key={m.id} style={{
            background: '#171717', border: '1px solid #282828', borderRadius: 14, padding: '12px 14px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#f2f2f2' }}>{m.mode} vs {m.opponent}</div>
              <div style={{ fontSize: 11.5, color: '#888' }}>{m.playerScore} – {m.opponentScore} • {m.date}</div>
            </div>
            <div className="font-chakra" style={{
              fontSize: 13, fontWeight: 800,
              color: m.won ? '#a9f029' : '#ff6b6b',
            }}>
              {m.won ? 'WIN' : 'LOSS'} {m.ratingDelta >= 0 ? `+${m.ratingDelta}` : m.ratingDelta}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
