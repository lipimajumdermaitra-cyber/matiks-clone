import React, { useState } from 'react';
import { ChevronRight, Brain, Puzzle, Calculator, Crown } from 'lucide-react';
import { UserState } from '../lib/store';
import { playSfx, haptic } from '../lib/audio';

export type ArenaMode =
  | 'sprint'
  | 'ability'
  | 'fastest'
  | 'mindsnap'
  | 'zip'
  | 'pipes'
  | 'sudoku'
  | 'crossmath';

interface ArenaScreenProps {
  user: UserState;
  onStartMode: (mode: ArenaMode) => void;
}

type Category = 'math' | 'memory' | 'puzzle' | 'strategy';

export const ArenaScreen: React.FC<ArenaScreenProps> = ({ user, onStartMode }) => {
  const [cat, setCat] = useState<Category>('math');

  const tabs: { id: Category; label: string; rating?: number; icon: React.ReactNode }[] = [
    { id: 'math', label: 'MATH', rating: user.rating, icon: <Calculator size={19} /> },
    { id: 'memory', label: 'MEMORY', rating: user.memoryRating, icon: <Brain size={19} /> },
    { id: 'puzzle', label: 'PUZZLE', rating: user.puzzleRating, icon: <Puzzle size={19} /> },
    { id: 'strategy', label: 'STRATEGY', rating: user.strategyRating, icon: <Crown size={19} /> },
  ];

  const cardsByCat: Record<Category, { id: ArenaMode; title: string; subtitle: string; rating: number; tag?: string }[]> = {
    math: [
      { id: 'sprint', title: 'SPRINT DUELS', subtitle: 'RACE TO SOLVE THE MOST IN 1 MINUTE', rating: user.rating },
      { id: 'ability', title: 'ABILITY DUELS', subtitle: 'SPEED MEETS FULL MATH SKILLSET', rating: user.rating + 7 },
      { id: 'fastest', title: 'FASTEST FINGERS DUELS', subtitle: 'BE THE FIRST TO ANSWER EACH QUESTION', rating: user.rating },
    ],
    memory: [
      { id: 'mindsnap', title: 'MIND SNAP', subtitle: 'MEMORIZE THE GLOWING 5×5 GRID FAST', rating: user.memoryRating, tag: 'HOT' },
      { id: 'sprint', title: 'SPEED RECALL', subtitle: 'RAPID FIRE ARITHMETIC BURST', rating: user.rating },
    ],
    puzzle: [
      { id: 'zip', title: 'ZIP', subtitle: 'CONNECT 1→N FILLING EVERY CELL', rating: user.puzzleRating, tag: 'NEW' },
      { id: 'pipes', title: 'PIPES', subtitle: 'ROTATE PIPES TO POWER THE NETWORK', rating: user.puzzleRating },
      { id: 'sudoku', title: 'MINI SUDOKU', subtitle: 'FILL ROWS & COLUMNS WITHOUT REPEATS', rating: user.puzzleRating },
      { id: 'crossmath', title: 'CROSS MATH', subtitle: 'SOLVE THE INTERSECTING EQUATIONS', rating: user.puzzleRating },
    ],
    strategy: [
      { id: 'ability', title: 'TACTICAL DUEL', subtitle: 'MULTI-STEP MIXED OPERATIONS', rating: user.strategyRating },
      { id: 'pipes', title: 'PIPE MASTER', subtitle: 'PLAN EVERY ROTATION TO WIN', rating: user.puzzleRating },
      { id: 'zip', title: 'PATHFINDER ZIP', subtitle: 'TRACE THE UNIQUE HAMILTONIAN PATH', rating: user.puzzleRating },
    ],
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '6px 14px 18px' }} className="no-scrollbar">
      {/* Category Selector Row matching screen recording (00:05:36) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 18 }}>
        {tabs.map((t) => {
          const active = cat === t.id;
          return (
            <button
              key={t.id}
              onClick={() => { setCat(t.id); playSfx('tap', 0.45); haptic(8); }}
              className="btn-press"
              style={{
                border: 'none', background: 'transparent', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '4px 0',
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: active ? '#a9f029' : '#1b1b1b',
                color: active ? '#111' : '#777',
                border: active ? '2px solid #a9f029' : '1px solid #2b2b2b',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: active ? '0 0 18px rgba(169,240,41,0.32)' : 'none',
                transition: 'all 0.16s ease',
              }}>
                {t.icon}
              </div>
              {active && (
                <span className="font-chakra" style={{
                  fontSize: 10, fontWeight: 800, background: '#a9f029', color: '#111',
                  padding: '1px 7px', borderRadius: 6, marginTop: -10,
                }}>
                  {t.rating}
                </span>
              )}
              <span className="font-chakra" style={{
                fontSize: 10.5, fontWeight: 700, letterSpacing: '0.05em',
                color: active ? '#a9f029' : '#707070', marginTop: active ? 0 : 2,
              }}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Duel / Mode Cards matching exact BebasNeue aesthetic */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {cardsByCat[cat].map((card, i) => (
          <button
            key={card.id + i}
            onClick={() => {
              playSfx('pop', 0.55);
              haptic(14);
              onStartMode(card.id);
            }}
            className="btn-press neon-card-border"
            style={{
              width: '100%', textAlign: 'left', cursor: 'pointer',
              background: '#1b1b1b', borderRadius: 16, padding: '18px 18px',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
              minHeight: 128, position: 'relative', overflow: 'hidden',
            }}
          >
            {/* Subtle top accent stripe */}
            <div style={{
              position: 'absolute', top: 0, right: 0, width: 120, height: 120,
              background: 'radial-gradient(circle at top right, rgba(169,240,41,0.08), transparent 70%)',
              pointerEvents: 'none',
            }} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <span className="font-chakra" style={{ fontSize: 12, color: '#9a9a9a', fontWeight: 600 }}>
                Rating: <span style={{ color: '#e5e5e5' }}>{card.rating}</span>
              </span>
              {card.tag && (
                <span className="font-chakra" style={{
                  fontSize: 10, fontWeight: 800, background: '#a9f029', color: '#111',
                  padding: '2px 7px', borderRadius: 6,
                }}>{card.tag}</span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 2.5, height: 42, borderRadius: 4, background: '#444' }} />
                <div className="font-bebas" style={{
                  fontSize: 32, lineHeight: 0.96, color: '#f5f5f5', letterSpacing: '0.025em', maxWidth: 230,
                }}>
                  {card.title}
                </div>
              </div>
              <div style={{ color: '#a9f029', display: 'flex', alignItems: 'center' }}>
                <ChevronRight size={20} strokeWidth={3} />
              </div>
            </div>

            <div className="font-chakra" style={{
              fontSize: 10, color: '#7e7e7e', letterSpacing: '0.06em', marginTop: 10, fontWeight: 600,
            }}>
              {card.subtitle}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
