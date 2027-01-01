import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { playSfx } from '../lib/audio';

const TRICKS = [
  { title: 'Multiply by 11 fast', body: 'For 43 × 11: put 4+3=7 between 4 and 3 → 473!' },
  { title: 'Add 9 / 19 / 29 quickly', body: 'Add 10 / 20 / 30 instead, then subtract 1. E.g. 55 + 9 = 65 - 1 = 64.' },
  { title: 'Square numbers ending in 5', body: 'For 35²: do 3 × 4 = 12, then attach 25 → 1225!' },
  { title: 'Subtract by counting up', body: 'For 72 - 48: 48→50 (+2) + 50→72 (+22) = 24.' },
  { title: 'Sprint Duel rhythm', body: 'Keep your thumb ready before the next number fades in — aim for sub-3s answers!' },
];

export const JeloModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [idx, setIdx] = useState(0);
  const trick = TRICKS[idx];

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 86, background: 'rgba(0,0,0,0.82)',
      display: 'flex', alignItems: 'flex-end',
    }}>
      <div style={{
        width: '100%', background: '#161616', borderTopLeftRadius: 24, borderTopRightRadius: 24,
        borderTop: '2px solid #f472c8', padding: '18px 18px 28px',
      }} className="anim-slide-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#f472c8,#d946a8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
            }}>
              <span style={{ width: 6, height: 6, borderRadius: 99, background: '#111' }} />
              <span style={{ width: 6, height: 6, borderRadius: 99, background: '#111' }} />
            </div>
            <div>
              <div className="font-bebas" style={{ fontSize: 24, color: '#f472c8', lineHeight: 1 }}>JELO COACH</div>
              <div style={{ fontSize: 11.5, color: '#999' }}>Mental math tips & tricks</div>
            </div>
          </div>
          <button
            onClick={() => { playSfx('tap', 0.4); onClose(); }}
            className="btn-press"
            style={{
              width: 32, height: 32, borderRadius: 99, border: '1px solid #333',
              background: '#222', color: '#ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{
          background: '#1f1a22', border: '1px solid #3b2a42', borderRadius: 16,
          padding: '16px 16px', marginBottom: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#f472c8', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
            <Sparkles size={14} /> TIP {idx + 1} / {TRICKS.length}
          </div>
          <div className="font-chakra" style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 6 }}>
            {trick.title}
          </div>
          <div style={{ fontSize: 14, color: '#d0c6d6', lineHeight: 1.5 }}>{trick.body}</div>
        </div>

        <button
          onClick={() => {
            playSfx('pop', 0.5);
            setIdx((i) => (i + 1) % TRICKS.length);
          }}
          className="btn-press font-chakra"
          style={{
            width: '100%', padding: '14px 0', borderRadius: 12, border: 'none',
            background: '#f472c8', color: '#111', fontSize: 14, fontWeight: 800, cursor: 'pointer',
          }}
        >
          NEXT TRICK →
        </button>
      </div>
    </div>
  );
};
