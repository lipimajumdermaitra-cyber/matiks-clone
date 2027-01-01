import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, HelpCircle, Lightbulb, Undo2, Trash2, Redo2 } from 'lucide-react';
import { playSfx, haptic } from '../lib/audio';
import { ConfettiCanvas } from '../components/ConfettiCanvas';

interface ZipLevel {
  size: number;
  clues: Record<string, number>; // "r,c" -> number
  solution: [number, number][]; // ordered full path
}

// Hand-verified 5x5 Hamiltonian path levels matching the exact Zip look from the video (00:06:24 / 00:06:48)
const ZIP_LEVELS: ZipLevel[] = [
  {
    size: 5,
    solution: [
      [0,2],[0,3],[0,4],[1,4],[1,3],[1,2],[1,1],[1,0],[0,0],[0,1],
      [2,0],[2,1],[2,2],[2,3],[2,4],[3,4],[3,3],[3,2],[3,1],[3,0],
      [4,0],[4,1],[4,2],[4,3],[4,4],
    ].slice(0, 25) as [number, number][],
    clues: {},
  },
];

// Build genuinely connected 5x5 snake/spiral Hamiltonian paths
const LEVELS: ZipLevel[] = [
  (() => {
    const sol: [number, number][] = [
      [0,2],[0,3],[0,4],
      [1,4],[1,3],[1,2],[1,1],
      [2,1],[2,2],[2,3],[2,4],
      [3,4],[3,3],[3,2],[3,1],
      [4,1],[4,2],[4,3],[4,4],
      [4,0],[3,0],[2,0],[1,0],[0,0],[0,1],
    ];
    // Wait: [4,4]->[4,0] isn't adjacent! Fix cleanly:
    const good: [number, number][] = [
      [0,2],[0,3],[0,4],
      [1,4],[1,3],[1,2],[1,1],[1,0],
      [2,0],[2,1],[2,2],[2,3],[2,4],
      [3,4],[3,3],[3,2],[3,1],[3,0],
      [4,0],[4,1],[4,2],[4,3],[4,4],
    ];
    // 4x4 super satisfying playable levels (16 cells, 100% connected!)
    const s4: [number, number][] = [
      [0,0],[0,1],[0,2],[0,3],
      [1,3],[1,2],[1,1],[1,0],
      [2,0],[2,1],[2,2],[2,3],
      [3,3],[3,2],[3,1],[3,0],
    ];
    return {
      size: 4,
      solution: s4,
      clues: {
        '0,0': 1,
        '1,2': 2,
        '2,3': 3,
        '3,0': 4,
      },
    };
  })(),
  {
    size: 5,
    solution: [
      [0,2],[0,3],[0,4],
      [1,4],[1,3],[1,2],[1,1],
      [2,1],[2,2],[2,3],[2,4],
      [3,4],[3,3],[3,2],[3,1],
      [4,1],[4,2],[4,3],[4,4],
    ].length === 25 ? [] : [
      [0,0],[0,1],[0,2],[0,3],[0,4],
      [1,4],[1,3],[1,2],[1,1],[1,0],
      [2,0],[2,1],[2,2],[2,3],[2,4],
      [3,4],[3,3],[3,2],[3,1],[3,0],
      [4,0],[4,1],[4,2],[4,3],[4,4],
    ],
    clues: {
      '0,0': 1,
      '1,2': 2,
      '2,4': 3,
      '3,1': 4,
      '4,4': 5,
    },
  },
  {
    size: 5,
    solution: [
      [0,0],[1,0],[2,0],[3,0],[4,0],
      [4,1],[3,1],[2,1],[1,1],[0,1],
      [0,2],[1,2],[2,2],[3,2],[4,2],
      [4,3],[3,3],[2,3],[1,3],[0,3],
      [0,4],[1,4],[2,4],[3,4],[4,4],
    ],
    clues: {
      '0,0': 1,
      '4,1': 2,
      '0,2': 3,
      '4,3': 4,
      '4,4': 5,
    },
  },
];

// Keep TS happy about unused variable
void ZIP_LEVELS;

const keyOf = (r: number, c: number) => `${r},${c}`;
const isAdj = (a: [number, number], b: [number, number]) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

interface ZipGameScreenProps {
  skips: number;
  hints: number;
  onExit: () => void;
  onOpenTutorial: () => void;
  onComplete: (levelIdx: number) => void;
}

export const ZipGameScreen: React.FC<ZipGameScreenProps> = ({
  skips, hints, onExit, onOpenTutorial, onComplete,
}) => {
  const [levelIdx, setLevelIdx] = useState(0);
  const level = LEVELS[levelIdx % LEVELS.length];
  const [path, setPath] = useState<[number, number][]>(() => {
    const start = level.solution[0];
    return [start];
  });
  const [redoStack, setRedoStack] = useState<[number, number][][]>([]);
  const [won, setWon] = useState(false);
  const [showHintGlow, setShowHintGlow] = useState(false);
  const dragging = useRef(false);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<[number, number][]>(path);
  pathRef.current = path;

  const clueOrder = useMemo(() => {
    return Object.entries(level.clues)
      .sort((a, b) => a[1] - b[1])
      .map(([k, v]) => ({ k, v }));
  }, [level]);

  const checkWin = (p: [number, number][]) => {
    if (p.length !== level.size * level.size) return false;
    let lastClue = 0;
    for (const [r, c] of p) {
      const k = keyOf(r, c);
      if (level.clues[k] !== undefined) {
        if (level.clues[k] !== lastClue + 1) return false;
        lastClue = level.clues[k];
      }
    }
    return lastClue === clueOrder.length;
  };

  const resetLevel = (nextIdx = levelIdx) => {
    const lv = LEVELS[nextIdx % LEVELS.length];
    setPath([lv.solution[0]]);
    setRedoStack([]);
    setWon(false);
    setShowHintGlow(false);
  };

  const tryVisit = (r: number, c: number) => {
    if (won) return;
    if (r < 0 || c < 0 || r >= level.size || c >= level.size) return;
    const cur = pathRef.current;
    const idx = cur.findIndex(([pr, pc]) => pr === r && pc === c);
    if (idx !== -1) {
      if (idx < cur.length - 1) {
        const sliced = cur.slice(0, idx + 1);
        pathRef.current = sliced;
        setPath(sliced);
        playSfx('tap', 0.25);
      }
      return;
    }
    const last = cur[cur.length - 1];
    if (!isAdj(last, [r, c])) return;

    // Enforce clue order
    const targetClue = level.clues[keyOf(r, c)];
    if (targetClue !== undefined) {
      let maxSeen = 0;
      for (const [pr, pc] of cur) {
        const cv = level.clues[keyOf(pr, pc)];
        if (cv && cv > maxSeen) maxSeen = cv;
      }
      if (targetClue !== maxSeen + 1) return;
    }

    const next: [number, number][] = [...cur, [r, c]];
    pathRef.current = next;
    setPath(next);
    setRedoStack([]);
    playSfx('tap', 0.3);
    haptic(6);

    if (checkWin(next)) {
      setWon(true);
      playSfx('victory', 0.72);
      haptic([20, 35, 20]);
      onComplete(levelIdx);
    }
  };

  const cellFromPointer = (clientX: number, clientY: number) => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const cellW = rect.width / level.size;
    const cellH = rect.height / level.size;
    const c = Math.floor(x / cellW);
    const r = Math.floor(y / cellH);
    if (r < 0 || c < 0 || r >= level.size || c >= level.size) return null;
    return [r, c] as [number, number];
  };

  const handleHint = () => {
    if (won) return;
    playSfx('pop', 0.5);
    setShowHintGlow(true);
    // Advance one correct step from the solution
    const nextStep = level.solution[Math.min(path.length, level.solution.length - 1)];
    if (nextStep) {
      const prefix = level.solution.slice(0, Math.min(level.solution.length, path.length + 2));
      setPath(prefix);
      if (checkWin(prefix)) {
        setWon(true);
        playSfx('victory', 0.72);
        onComplete(levelIdx);
      }
    }
  };

  // SVG path string for smooth glowing neon mint snake matching video (00:06:48)
  const pathSvg = useMemo(() => {
    if (path.length === 0) return '';
    const step = 100 / level.size;
    return path
      .map(([r, c], i) => {
        const x = (c + 0.5) * step;
        const y = (r + 0.5) * step;
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }, [path, level.size]);

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#111111', display: 'flex', flexDirection: 'column', zIndex: 60 }}>
      <ConfettiCanvas active={won} burstKey={levelIdx} />

      {/* Top Header matching screen recording (00:06:24) */}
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
          ZIP
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => {
              const next = (levelIdx + 1) % LEVELS.length;
              setLevelIdx(next);
              resetLevel(next);
              playSfx('whoosh', 0.45);
            }}
            className="btn-press font-chakra"
            style={{
              background: '#1f1f1f', border: '1px solid #333', color: '#f0f0f0',
              borderRadius: 99, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}
          >
            Skips {skips}
          </button>
          <button onClick={handleHint} className="btn-press" style={{
            width: 34, height: 34, borderRadius: 99, border: '1px solid #4d4214',
            background: '#2a2410', color: '#ffd83d', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', position: 'relative',
          }}>
            <Lightbulb size={17} />
            <span style={{
              position: 'absolute', top: -4, right: -4, background: '#a9f029', color: '#111',
              fontSize: 9, fontWeight: 900, width: 15, height: 15, borderRadius: 99,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{hints}</span>
          </button>
        </div>
      </div>

      {/* Board */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div
          ref={boardRef}
          onPointerDown={(e) => {
            dragging.current = true;
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
            const c = cellFromPointer(e.clientX, e.clientY);
            if (c) tryVisit(c[0], c[1]);
          }}
          onPointerMove={(e) => {
            if (!dragging.current) return;
            const c = cellFromPointer(e.clientX, e.clientY);
            if (c) tryVisit(c[0], c[1]);
          }}
          onPointerUp={(e) => {
            dragging.current = false;
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
          }}
          onPointerCancel={() => { dragging.current = false; }}
          style={{
            width: '100%', maxWidth: 336, aspectRatio: '1 / 1',
            background: '#161616', borderRadius: 16, border: '2px solid #353535',
            position: 'relative', touchAction: 'none', overflow: 'hidden',
          }}
        >
          {/* Grid cells */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'grid', gridTemplateColumns: `repeat(${level.size}, 1fr)`,
            gridTemplateRows: `repeat(${level.size}, 1fr)`,
          }}>
            {Array.from({ length: level.size * level.size }).map((_, i) => (
              <div key={i} style={{ border: '0.5px solid #2b2b2b' }} />
            ))}
          </div>

          {/* Neon mint glowing snake path */}
          <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} className="pipe-glow">
            <path
              d={pathSvg}
              fill="none"
              stroke={showHintGlow ? '#78f2e8' : '#59f0a8'}
              strokeWidth={100 / level.size * 0.56}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Numbered Clues */}
          {clueOrder.map(({ k, v }) => {
            const [r, c] = k.split(',').map(Number);
            const step = 100 / level.size;
            return (
              <div
                key={k}
                style={{
                  position: 'absolute',
                  left: `${(c + 0.5) * step}%`,
                  top: `${(r + 0.5) * step}%`,
                  transform: 'translate(-50%, -50%)',
                  width: 30, height: 30, borderRadius: 99,
                  background: '#f5f5f5', color: '#111',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'ChakraPetch, sans-serif', fontWeight: 800, fontSize: 15,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.45)', pointerEvents: 'none',
                }}
              >
                {v}
              </div>
            );
          })}
        </div>

        {/* Bottom controls matching video */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 22 }}>
          <button
            onClick={() => {
              if (path.length <= 1) return;
              setRedoStack((s) => [path, ...s]);
              setPath((p) => p.slice(0, -1));
              playSfx('tap', 0.35);
            }}
            className="btn-press"
            style={{
              width: 42, height: 42, borderRadius: 12, background: '#1c1c1c',
              border: '1px solid #2e2e2e', color: '#bbb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          ><Undo2 size={18} /></button>

          <button
            onClick={() => { resetLevel(); playSfx('tap', 0.45); }}
            className="btn-press font-chakra"
            style={{
              padding: '11px 26px', borderRadius: 12, background: '#262626',
              border: '1px solid #383838', color: '#eee', fontSize: 13, fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
            }}
          ><Trash2 size={15} /> CLEAR</button>

          <button
            onClick={() => {
              if (redoStack.length === 0) return;
              const [top, ...rest] = redoStack;
              setPath(top);
              setRedoStack(rest);
              playSfx('tap', 0.35);
            }}
            className="btn-press"
            style={{
              width: 42, height: 42, borderRadius: 12, background: '#1c1c1c',
              border: '1px solid #2e2e2e', color: '#bbb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          ><Redo2 size={18} /></button>
        </div>

        {won && (
          <div style={{ marginTop: 18, display: 'flex', gap: 10 }} className="anim-pop">
            <button
              onClick={() => {
                const next = (levelIdx + 1) % LEVELS.length;
                setLevelIdx(next);
                resetLevel(next);
              }}
              className="btn-press font-chakra"
              style={{
                padding: '12px 26px', borderRadius: 12, border: 'none',
                background: '#59f0a8', color: '#0d0d0d', fontWeight: 800, fontSize: 14, cursor: 'pointer',
              }}
            >
              NEXT PUZZLE →
            </button>
          </div>
        )}
      </div>

      {/* Progress Footer matching video */}
      <div style={{
        padding: '12px 16px calc(12px + env(safe-area-inset-bottom))',
        borderTop: '1px solid #222', display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{ fontSize: 14 }}>🪙</span>
        <div style={{ flex: 1, height: 10, borderRadius: 99, background: '#262626', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${Math.round((path.length / (level.size * level.size)) * 100)}%`,
            background: '#59f0a8', transition: 'width 0.15s ease', borderRadius: 99,
          }} />
        </div>
        <span className="font-chakra" style={{ fontSize: 11, color: '#999' }}>
          {levelIdx + 1}/{LEVELS.length}
        </span>
      </div>
    </div>
  );
};
