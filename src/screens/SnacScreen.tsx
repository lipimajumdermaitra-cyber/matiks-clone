import React, { useState } from 'react';
import { Flame } from 'lucide-react';
import { generateQuestion } from '../lib/mathGen';
import { playSfx, haptic } from '../lib/audio';

export const SnacScreen: React.FC<{ onReward: (pi: number) => void }> = ({ onReward }) => {
  const [q, setQ] = useState(() => generateQuestion('sprint', 2));
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState<'idle' | 'ok' | 'bad'>('idle');

  const options = React.useMemo(() => {
    const s = new Set<number>([q.answer]);
    while (s.size < 4) {
      const delta = (Math.floor(Math.random() * 9) + 1) * (Math.random() < 0.5 ? 1 : -1);
      s.add(Math.max(1, q.answer + delta));
    }
    return Array.from(s).sort(() => Math.random() - 0.5);
  }, [q]);

  const pick = (v: number) => {
    if (status !== 'idle') return;
    if (v === q.answer) {
      playSfx('correct', 0.6);
      haptic(14);
      setStatus('ok');
      setStreak((s) => s + 1);
      onReward(2);
    } else {
      playSfx('wrong', 0.55);
      haptic([25, 25]);
      setStatus('bad');
      setStreak(0);
    }
    setTimeout(() => {
      setStatus('idle');
      setQ(generateQuestion('sprint', streak + 1));
    }, 520);
  };

  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: 20, gap: 22,
    }} className="grid-bg">
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6, background: '#1e1e1e',
        border: '1px solid #333', borderRadius: 99, padding: '6px 14px',
      }}>
        <Flame size={15} color="#ff8a1f" />
        <span className="font-chakra" style={{ fontSize: 12.5, fontWeight: 700, color: '#ff9d3b' }}>
          SNAC STREAK: {streak}
        </span>
      </div>

      <div style={{
        background: '#171717', border: `2px solid ${status === 'ok' ? '#a9f029' : status === 'bad' ? '#ff5252' : '#2e2e2e'}`,
        borderRadius: 24, padding: '44px 36px', width: '100%', textAlign: 'center',
        transition: 'border-color 0.15s ease',
      }}>
        <div style={{ fontSize: 11, color: '#888', letterSpacing: '0.12em', marginBottom: 12 }}>QUICK SNAC</div>
        <div className="font-chakra" style={{ fontSize: 44, fontWeight: 700, color: '#fff' }}>
          {q.prompt}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 32 }}>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => pick(opt)}
              className="btn-press font-chakra"
              style={{
                padding: '16px 0', borderRadius: 14, border: '1px solid #343434',
                background: status === 'ok' && opt === q.answer ? '#a9f029' : '#242424',
                color: status === 'ok' && opt === q.answer ? '#111' : '#f5f5f5',
                fontSize: 22, fontWeight: 700, cursor: 'pointer',
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
