import React from 'react';
import { X, Brain, Zap, Trophy } from 'lucide-react';
import { QuestItem } from '../lib/store';
import { playSfx, haptic } from '../lib/audio';

interface QuestsModalProps {
  quests: QuestItem[];
  onClose: () => void;
  onClaim: (questId: string) => void;
  onPlayQuest: (action: QuestItem['action']) => void;
}

export const QuestsModal: React.FC<QuestsModalProps> = ({ quests, onClose, onClaim, onPlayQuest }) => {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 82, background: 'rgba(0,0,0,0.9)',
      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
    }}>
      <div style={{
        background: '#141414', borderTopLeftRadius: 24, borderTopRightRadius: 24,
        borderTop: '1px solid #2b2b2b', padding: '16px 16px 28px',
        maxHeight: '90%', display: 'flex', flexDirection: 'column',
      }} className="anim-slide-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="font-bebas" style={{ fontSize: 26, color: '#fff', letterSpacing: '0.04em' }}>
            DAILY QUESTS
          </span>
          <button
            onClick={() => { playSfx('tap', 0.4); onClose(); }}
            className="btn-press"
            style={{
              width: 32, height: 32, borderRadius: 99, background: '#222', border: '1px solid #333',
              color: '#ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Isometric green/dark chest matching video (00:04:00) */}
        <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0 18px' }}>
          <div className="anim-float">
            <svg width="150" height="106" viewBox="0 0 150 106">
              <polygon points="15,40 95,62 135,40 55,18" fill="#a9f029" />
              <polygon points="15,40 95,62 95,96 15,74" fill="#2c2c2c" stroke="#111" strokeWidth="2" />
              <polygon points="95,62 135,40 135,74 95,96" fill="#202020" stroke="#111" strokeWidth="2" />
              {/* Green straps */}
              <polygon points="30,44 40,47 40,81 30,78" fill="#a9f029" />
              <polygon points="75,56 85,59 85,93 75,90" fill="#a9f029" />
              <polygon points="118,49 126,45 126,79 118,83" fill="#7ec212" />
              {/* Keyhole */}
              <circle cx="56" cy="59" r="5" fill="#ffd83d" />
              <polygon points="54,62 58,62 60,72 52,72" fill="#ffd83d" />
            </svg>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {quests.map((q) => {
            const done = q.progress >= q.goal;
            const pct = Math.min(100, (q.progress / q.goal) * 100);
            const icon = q.action === 'mindsnap'
              ? <Brain size={18} color="#a9f029" />
              : q.action === 'sprint'
              ? <Zap size={18} color="#a9f029" />
              : <Trophy size={18} color="#ffd83d" />;

            return (
              <div
                key={q.id}
                style={{
                  background: '#1c1c1c', border: done && !q.claimed ? '1.5px solid #a9f029' : '1px solid #2b2b2b',
                  borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12,
                  opacity: q.claimed ? 0.55 : 1,
                }}
              >
                <div style={{
                  width: 38, height: 38, borderRadius: 10, background: '#262626',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#f2f2f2' }}>{q.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <div style={{ flex: 1, height: 6, borderRadius: 99, background: '#2d2d2d', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: done ? '#a9f029' : '#ffd83d',
                        borderRadius: 99, transition: 'width 0.3s ease',
                      }} />
                    </div>
                    <span className="font-chakra" style={{ fontSize: 11, color: '#aaa' }}>
                      {Math.min(q.progress, q.goal)}/{q.goal}
                    </span>
                  </div>
                </div>
                {q.claimed ? (
                  <span className="font-chakra" style={{ fontSize: 11, color: '#7cc714', fontWeight: 700 }}>DONE</span>
                ) : done ? (
                  <button
                    onClick={() => {
                      playSfx('quest_complete', 0.7);
                      haptic([15, 25]);
                      onClaim(q.id);
                    }}
                    className="btn-press font-chakra"
                    style={{
                      background: '#a9f029', color: '#111', border: 'none',
                      borderRadius: 10, padding: '8px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer',
                    }}
                  >
                    +{q.piReward}π
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      playSfx('tap', 0.5);
                      onPlayQuest(q.action);
                    }}
                    className="btn-press font-chakra"
                    style={{
                      background: '#2a2a2a', color: '#a9f029', border: '1px solid #3c3c3c',
                      borderRadius: 10, padding: '8px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    Play
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
