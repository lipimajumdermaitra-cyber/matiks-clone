import React from 'react';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { UserState } from '../lib/store';
import { playSfx } from '../lib/audio';

interface MenuDrawerProps {
  user: UserState;
  onClose: () => void;
  onAction: (action: 'insights' | 'bots' | 'practice' | 'tips' | 'contest' | 'compete' | 'reset') => void;
}

export const MenuDrawer: React.FC<MenuDrawerProps> = ({ user, onAction }) => {
  return (
    <div style={{
      position: 'absolute', inset: '0 0 64px 0', zIndex: 35,
      background: '#0d0d0d', overflowY: 'auto', padding: '14px 12px 18px',
      display: 'flex', flexDirection: 'column', gap: 10,
    }} className="no-scrollbar anim-slide-up">
      {/* Pink polka-dot profile card matching screen recording (00:08:48) */}
      <button
        onClick={() => { playSfx('tap', 0.45); onAction('insights'); }}
        className="btn-press"
        style={{
          border: 'none', borderRadius: 20, overflow: 'hidden', padding: 0,
          background: '#161616', cursor: 'pointer', textAlign: 'left',
          borderBottom: '1px solid #262626',
        }}
      >
        <div className="polka-pink" style={{ height: 74, position: 'relative' }} />
        <div style={{
          padding: '0 16px 16px', marginTop: -36, position: 'relative',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{
              width: 72, height: 72, borderRadius: 99, background: user.avatarBg,
              border: '4px solid #161616', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 36,
            }}>
              {user.avatarEmoji}
            </div>
            <div className="font-chakra" style={{ fontSize: 16, fontWeight: 700, color: '#f5f5f5', marginTop: 8 }}>
              {user.displayName}
            </div>
            <div style={{ fontSize: 12.5, color: '#8e8e8e' }}>@{user.username}</div>
          </div>
          <div style={{
            width: 34, height: 34, borderRadius: 99, background: '#a9f029',
            color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8,
          }}>
            <ChevronRight size={20} strokeWidth={3} />
          </div>
        </div>
      </button>

      {/* Bento Grid Row 1: INSIGHTS + VS BOTS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <button
          onClick={() => { playSfx('tap', 0.5); onAction('insights'); }}
          className="btn-press"
          style={{
            border: 'none', borderRadius: 18, background: '#a896ff', color: '#111',
            padding: '14px 12px', textAlign: 'left', cursor: 'pointer', minHeight: 146,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden',
          }}
        >
          <div>
            <div className="font-bebas" style={{ fontSize: 28, lineHeight: 0.95 }}>INSIGHTS</div>
            <div style={{
              display: 'inline-block', marginTop: 4, background: '#111', color: '#fff',
              fontSize: 9.5, fontWeight: 800, padding: '2px 7px', borderRadius: 6,
            }}>▲ RATING</div>
          </div>
          <svg viewBox="0 0 140 54" style={{ width: '100%', height: 54 }}>
            <polyline
              points="0,46 28,34 52,40 82,22 108,26 140,8"
              fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
            />
            <polygon points="0,46 28,34 52,40 82,22 108,26 140,8 140,54 0,54" fill="rgba(17,17,17,0.14)" />
          </svg>
        </button>

        <button
          onClick={() => { playSfx('tap', 0.5); onAction('bots'); }}
          className="btn-press"
          style={{
            border: 'none', borderRadius: 18, background: '#ffe438', color: '#111',
            padding: '14px 12px', textAlign: 'left', cursor: 'pointer', minHeight: 146,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          }}
        >
          <div className="font-bebas" style={{ fontSize: 28, lineHeight: 0.95 }}>VS BOTS</div>
          <div style={{ display: 'flex', gap: 4, justifyContent: 'space-between' }}>
            {['🤖', '🦊', '🐼', '⚡'].map((e, idx) => (
              <div key={idx} style={{
                width: 34, height: 34, borderRadius: 9, background: idx % 2 === 0 ? '#111' : '#e050b2',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
              }}>{e}</div>
            ))}
          </div>
        </button>
      </div>

      {/* Bento Grid Row 2: PRACTICE + TIPS & TRICKS (clean balanced height) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <button
          onClick={() => { playSfx('tap', 0.5); onAction('practice'); }}
          className="btn-press"
          style={{
            border: 'none', borderRadius: 18, background: '#a7dcff', color: '#111',
            padding: '14px 12px', textAlign: 'left', cursor: 'pointer', height: 108,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          }}
        >
          <div className="font-bebas" style={{ fontSize: 28, lineHeight: 0.95 }}>PRACTICE</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <span style={{ fontSize: 10, fontWeight: 800, color: '#12334a' }}>SOLO DRILLS</span>
            <span style={{ fontSize: 26 }}>🎯</span>
          </div>
        </button>

        <button
          onClick={() => { playSfx('tap', 0.5); onAction('tips'); }}
          className="btn-press"
          style={{
            border: 'none', borderRadius: 18, background: '#8be0ff', color: '#111',
            padding: '14px 12px', textAlign: 'left', cursor: 'pointer', height: 108,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          }}
        >
          <div className="font-bebas" style={{ fontSize: 26, lineHeight: 0.95 }}>TIPS &<br />TRICKS</div>
          <div style={{ alignSelf: 'flex-end', fontSize: 26 }}>💡</div>
        </button>
      </div>

      {/* Row 3: 100 SEC CONTEST / COMPETE / MORE */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr 0.72fr', gap: 10 }}>
        <button
          onClick={() => { playSfx('pop', 0.55); onAction('contest'); }}
          className="btn-press"
          style={{
            border: 'none', borderRadius: 18, background: '#8cf018', color: '#111',
            padding: '12px 10px', textAlign: 'center', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5,
          }}
        >
          <div style={{
            background: '#111', color: '#fff', borderRadius: 8, padding: '4px 8px',
            fontSize: 10, fontWeight: 900, lineHeight: 1.15,
          }}>
            100 SEC<br />CONTEST
          </div>
          <span style={{
            background: '#ff3b30', color: '#fff', fontSize: 9, fontWeight: 800,
            padding: '2px 7px', borderRadius: 99,
          }}>● LIVE NOW</span>
        </button>

        <button
          onClick={() => { playSfx('tap', 0.5); onAction('compete'); }}
          className="btn-press"
          style={{
            border: 'none', borderRadius: 18, background: '#ff6438', color: '#111',
            padding: '12px 8px', cursor: 'pointer', display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
          }}
        >
          <div className="font-bebas" style={{ fontSize: 24 }}>COMPETE</div>
          <span style={{ fontSize: 10, fontWeight: 800, color: '#220b04' }}>SHOWDOWN</span>
        </button>

        <button
          onClick={() => { playSfx('tap', 0.45); onAction('reset'); }}
          className="btn-press"
          title="Reset Demo Progress"
          style={{
            border: '1px solid #2a2a2a', borderRadius: 18, background: '#1a1a1a', color: '#fff',
            padding: '12px 6px', cursor: 'pointer', display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
          }}
        >
          <div className="font-bebas" style={{ fontSize: 20 }}>MORE</div>
          <div style={{
            width: 24, height: 24, borderRadius: 99, background: '#fff', color: '#111',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <MoreHorizontal size={15} />
          </div>
        </button>
      </div>
    </div>
  );
};
