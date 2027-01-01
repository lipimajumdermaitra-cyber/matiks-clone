import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { haptic, playSfx } from '../lib/audio';
import { ConfettiCanvas } from './ConfettiCanvas';

interface GiftModalProps {
  onClose: () => void;
  onClaim: (amount: number) => void;
}

export const GiftModal: React.FC<GiftModalProps> = ({ onClose, onClaim }) => {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    playSfx('drumroll', 0.6);
    const t = setTimeout(() => {
      setOpened(true);
      playSfx('celebration', 0.75);
      haptic([20, 40, 20]);
    }, 1150);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 85,
      background: '#0d0d0d', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <ConfettiCanvas active={opened} burstKey={1} />
      <button
        onClick={onClose}
        className="btn-press"
        style={{
          position: 'absolute', top: 18, left: 16, width: 34, height: 34,
          borderRadius: 99, border: 'none', background: 'transparent', color: '#888',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}
      >
        <X size={22} />
      </button>

      {/* Gift box SVG matching screen recording (00:00:48) */}
      <div style={{ position: 'relative', width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Golden light burst */}
        <div style={{
          position: 'absolute', width: opened ? 220 : 120, height: opened ? 220 : 120,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,216,61,0.55) 0%, rgba(169,240,41,0.18) 42%, transparent 72%)',
          transition: 'all 0.55s cubic-bezier(0.22,1,0.36,1)',
        }} />

        {/* Sparkle stars */}
        {opened && (
          <>
            <span style={{ position: 'absolute', top: 14, left: 16, fontSize: 24, color: '#fff' }} className="anim-float">✦</span>
            <span style={{ position: 'absolute', top: 54, right: 12, fontSize: 18, color: '#a9f029' }} className="anim-float">✦</span>
            <span style={{ position: 'absolute', bottom: 48, right: 8, fontSize: 16, color: '#ffd83d' }}>●</span>
            <span style={{ position: 'absolute', top: 100, left: 2, fontSize: 14, color: '#f472c8' }}>●</span>
          </>
        )}

        <svg width="170" height="190" viewBox="0 0 170 190" style={{ zIndex: 2, overflow: 'visible' }}>
          {/* Box Base */}
          <g transform="translate(25, 92)">
            <polygon points="0,20 60,44 120,20 120,76 60,100 0,76" fill="#9b87f5" />
            <polygon points="60,44 120,20 120,76 60,100" fill="#7c66e0" />
            <polygon points="0,20 60,44 60,100 0,76" fill="#b4a3ff" />
            {/* Ribbon */}
            <polygon points="24,30 38,35 38,91 24,85" fill="#ffd83d" />
            <polygon points="82,35 96,30 96,85 82,91" fill="#f5c018" />
            <polygon points="0,20 60,44 120,20 60,-4" fill="#ffe169" />
          </g>

          {/* Flying Lid */}
          <g style={{
            transformOrigin: '85px 75px',
            animation: opened ? 'giftLid 0.75s cubic-bezier(0.22,1,0.36,1) forwards' : 'floatY 1.2s ease-in-out infinite',
          }}>
            <polygon points="20,72 85,96 150,72 85,48" fill="#a9f029" stroke="#111" strokeWidth="2.5" />
            <polygon points="20,72 85,96 85,112 20,88" fill="#7cc714" stroke="#111" strokeWidth="2.5" />
            <polygon points="85,96 150,72 150,88 85,112" fill="#5da00a" stroke="#111" strokeWidth="2.5" />
            {/* Bow */}
            <path d="M85,54 C60,26 36,42 62,62 Z" fill="#a9f029" stroke="#111" strokeWidth="2.5" />
            <path d="M85,54 C110,26 134,42 108,62 Z" fill="#90d91a" stroke="#111" strokeWidth="2.5" />
            <circle cx="85" cy="58" r="8" fill="#9b87f5" stroke="#111" strokeWidth="2.5" />
          </g>
        </svg>
      </div>

      {!opened ? (
        <div className="font-chakra" style={{ marginTop: 28, fontSize: 16, color: '#e0e0e0', letterSpacing: '0.03em' }}>
          Opening your gift...
        </div>
      ) : (
        <div style={{ textAlign: 'center', marginTop: 14 }} className="anim-pop">
          <div className="font-bebas" style={{ fontSize: 44, color: '#a9f029', lineHeight: 1 }}>
            +100 π COINS
          </div>
          <div style={{ fontSize: 14, color: '#bdbdbd', marginTop: 6 }}>
            Welcome gift unlocked! Use Pi coins for hints & skips.
          </div>
          <button
            onClick={() => {
              playSfx('quest_complete', 0.65);
              onClaim(100);
            }}
            className="btn-press font-chakra"
            style={{
              marginTop: 26, width: 260, padding: '15px 0', borderRadius: 12,
              border: 'none', background: '#a9f029', color: '#0d0d0d',
              fontSize: 15, fontWeight: 700, letterSpacing: '0.06em', cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(169,240,41,0.32)',
            }}
          >
            CLAIM & CONTINUE
          </button>
        </div>
      )}
    </div>
  );
};
