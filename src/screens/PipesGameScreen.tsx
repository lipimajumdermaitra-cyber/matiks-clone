import React, { useMemo, useState } from 'react';
import { ArrowLeft, HelpCircle, Lightbulb, Trash2 } from 'lucide-react';
import { playSfx, haptic } from '../lib/audio';
import { ConfettiCanvas } from '../components/ConfettiCanvas';

// Directions bitmask: 1=Up, 2=Right, 4=Down, 8=Left
const DIRS = [
  { bit: 1, dr: -1, dc: 0, opp: 4 },
  { bit: 2, dr: 0, dc: 1, opp: 8 },
  { bit: 4, dr: 1, dc: 0, opp: 1 },
  { bit: 8, dr: 0, dc: -1, opp: 2 },
];

function rotateMask(mask: number, times: number) {
  let m = mask;
  for (let i = 0; i < (times % 4); i++) {
    m = ((m & 8) >> 3) | ((m & 7) << 1);
  }
  return m;
}

interface PipeLevel {
  size: number;
  source: [number, number];
  solved: number[][];
}

// Hand-crafted fully connected 4x4 tree pipe network
const PIPE_LEVELS: PipeLevel[] = [
  {
    size: 4,
    source: [0, 0],
    solved: [
      [6, 10, 12, 4],
      [5, 3, 9, 5],
      [5, 6, 10, 13],
      [1, 1, 2, 9],
    ],
  },
  {
    size: 4,
    source: [1, 1],
    solved: [
      [2, 12, 2, 12],
      [6, 15, 10, 9],
      [5, 1, 6, 12],
      [1, 2, 9, 1],
    ],
  },
];

function makeScrambled(level: PipeLevel): number[][] {
  return level.solved.map((row, r) =>
    row.map((_, c) => ((r + c + 1) % 3) + 1)
  );
}

function getPowered(level: PipeLevel, rots: number[][]): Set<string> {
  const powered = new Set<string>();
  const [sr, sc] = level.source;
  const q: [number, number][] = [[sr, sc]];
  powered.add(`${sr},${sc}`);
  while (q.length) {
    const [r, c] = q.shift()!;
    const mask = rotateMask(level.solved[r][c], rots[r][c]);
    for (const d of DIRS) {
      if (!(mask & d.bit)) continue;
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr < 0 || nc < 0 || nr >= level.size || nc >= level.size) continue;
      const key = `${nr},${nc}`;
      if (powered.has(key)) continue;
      const nmask = rotateMask(level.solved[nr][nc], rots[nr][nc]);
      if (nmask & d.opp) {
        powered.add(key);
        q.push([nr, nc]);
      }
    }
  }
  return powered;
}

interface PipesGameScreenProps {
  skips: number;
  hints: number;
  onExit: () => void;
  onOpenTutorial: () => void;
  onComplete: () => void;
}

export const PipesGameScreen: React.FC<PipesGameScreenProps> = ({
  skips, hints, onExit, onOpenTutorial, onComplete,
}) => {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = PIPE_LEVELS[levelIdx % PIPE_LEVELS.length];
  const [rots, setRots] = useState<number[][]>(() => makeScrambled(level));
  const [won, setWon] = useState(false);

  const powered = useMemo(() => getPowered(level, rots), [level, rots]);
  const total = level.size * level.size;

  const rotateCell = (r: number, c: number) => {
    if (won) return;
    playSfx('tap', 0.4);
    haptic(8);
    const next = rots.map((row, ri) =>
      row.map((val, ci) => (ri === r && ci === c ? (val + 1) % 4 : val))
    );
    setRots(next);
    const p = getPowered(level, next);
    if (p.size === total) {
      setWon(true);
      playSfx('victory', 0.75);
      haptic([25, 35, 25]);
      onComplete();
    }
  };

  const renderTileSvg = (mask: number, isPowered: boolean, isSource: boolean) => {
    const stroke = isPowered ? '#59f0a8' : '#7a7a7a';
    return (
      <svg viewBox="0 0 60 60" style={{ width: '100%', height: '100%' }} className={isPowered ? 'pipe-glow' : ''}>
        {Boolean(mask & 1) && <line x1="30" y1="30" x2="30" y2="0" stroke={stroke} strokeWidth="14" strokeLinecap="butt" />}
        {Boolean(mask & 2) && <line x1="30" y1="30" x2="60" y2="30" stroke={stroke} strokeWidth="14" strokeLinecap="butt" />}
        {Boolean(mask & 4) && <line x1="30" y1="30" x2="30" y2="60" stroke={stroke} strokeWidth="14" strokeLinecap="butt" />}
        {Boolean(mask & 8) && <line x1="30" y1="30" x2="0" y2="30" stroke={stroke} strokeWidth="14" strokeLinecap="butt" />}
        <circle cx="30" cy="30" r={isSource ? 12 : 7.5} fill={stroke} />
        {isSource && <circle cx="30" cy="30" r="6" fill="#111" />}
      </svg>
    );
  };

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#111111', display: 'flex', flexDirection: 'column', zIndex: 60 }}>
      <ConfettiCanvas active={won} burstKey={levelIdx} />

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 14px', borderBottom: '1px solid #222',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={onExit} className="btn-press" style={{
            width: 34, height: 34, borderRadius: 99, border: '1px solid #2e2e2e',
            background: '#1c1c1c', color: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}><ArrowLeft size={17} /></button>
          <button onClick={onOpenTutorial} className="btn-press" style={{
            width: 34, height: 34, borderRadius: 99, border: '1px solid #2e2e2e',
            background: '#1c1c1c', color: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}><HelpCircle size={17} /></button>
        </div>

        <div className="font-chakra" style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.16em', color: '#e5e5e5' }}>
          PIPES
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => {
              const next = (levelIdx + 1) % PIPE_LEVELS.length;
              setLevelIdx(next);
              setRots(makeScrambled(PIPE_LEVELS[next]));
              setWon(false);
              playSfx('whoosh', 0.45);
            }}
            className="btn-press font-chakra"
            style={{
              background: '#1f1f1f', border: '1px solid #333', color: '#f0f0f0',
              borderRadius: 99, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}
          >Skips {skips}</button>
          <button
            onClick={() => {
              // Solve one unaligned cell as hint
              const next = rots.map((r) => [...r]);
              for (let r = 0; r < level.size; r++) {
                for (let c = 0; c < level.size; c++) {
                  if (next[r][c] !== 0) {
                    next[r][c] = 0;
                    setRots(next);
                    playSfx('pop', 0.5);
                    if (getPowered(level, next).size === total) {
                      setWon(true);
                      playSfx('victory', 0.75);
                      onComplete();
                    }
                    return;
                  }
                }
              }
            }}
            className="btn-press"
            style={{
              width: 34, height: 34, borderRadius: 99, border: '1px solid #4d4214',
              background: '#2a2410', color: '#ffd83d', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', position: 'relative',
            }}
          >
            <Lightbulb size={17} />
            <span style={{
              position: 'absolute', top: -4, right: -4, background: '#a9f029', color: '#111',
              fontSize: 9, fontWeight: 900, width: 15, height: 15, borderRadius: 99,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{hints}</span>
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="font-chakra" style={{ fontSize: 12, color: '#999', marginBottom: 14 }}>
          TAP TILES TO ROTATE • POWERED: <span style={{ color: '#59f0a8', fontWeight: 700 }}>{powered.size}/{total}</span>
        </div>

        <div style={{
          width: '100%', maxWidth: 332, aspectRatio: '1 / 1',
          display: 'grid', gridTemplateColumns: `repeat(${level.size}, 1fr)`,
          gap: 3, background: '#181818', padding: 6, borderRadius: 16, border: '1.5px solid #2e2e2e',
        }}>
          {level.solved.map((row, r) =>
            row.map((baseMask, c) => {
              const mask = rotateMask(baseMask, rots[r][c]);
              const isPow = powered.has(`${r},${c}`);
              const isSrc = r === level.source[0] && c === level.source[1];
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => rotateCell(r, c)}
                  className="btn-press"
                  style={{
                    background: '#131313', borderRadius: 10, border: isPow ? '1px solid rgba(89,240,168,0.4)' : '1px solid #262626',
                    padding: 0, cursor: 'pointer', overflow: 'hidden',
                  }}
                >
                  {renderTileSvg(mask, isPow, isSrc)}
                </button>
              );
            })
          )}
        </div>

        <button
          onClick={() => { setRots(makeScrambled(level)); setWon(false); playSfx('tap', 0.45); }}
          className="btn-press font-chakra"
          style={{
            marginTop: 22, padding: '11px 26px', borderRadius: 12, background: '#262626',
            border: '1px solid #383838', color: '#eee', fontSize: 13, fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
          }}
        >
          <Trash2 size={15} /> RESET
        </button>

        {won && (
          <button
            onClick={() => {
              const next = (levelIdx + 1) % PIPE_LEVELS.length;
              setLevelIdx(next);
              setRots(makeScrambled(PIPE_LEVELS[next]));
              setWon(false);
            }}
            className="btn-press font-chakra anim-pop"
            style={{
              marginTop: 14, padding: '12px 26px', borderRadius: 12, border: 'none',
              background: '#59f0a8', color: '#0d0d0d', fontWeight: 800, fontSize: 14, cursor: 'pointer',
            }}
          >
            NEXT NETWORK →
          </button>
        )}
      </div>

      <div style={{
        padding: '12px 16px calc(12px + env(safe-area-inset-bottom))',
        borderTop: '1px solid #222', display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{ fontSize: 14 }}>🪙</span>
        <div style={{ flex: 1, height: 10, borderRadius: 99, background: '#262626', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${Math.round((powered.size / total) * 100)}%`,
            background: '#59f0a8', transition: 'width 0.2s ease', borderRadius: 99,
          }} />
        </div>
        <span className="font-chakra" style={{ fontSize: 11, color: '#999' }}>
          {levelIdx + 1}/{PIPE_LEVELS.length}
        </span>
      </div>
    </div>
  );
};
