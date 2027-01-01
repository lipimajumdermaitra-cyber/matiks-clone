import React, { useState } from 'react';
import { ArrowLeft, Lightbulb, Trash2 } from 'lucide-react';
import { playSfx, haptic } from '../lib/audio';
import { ConfettiCanvas } from '../components/ConfettiCanvas';

interface MiniPuzzleScreenProps {
  kind: 'sudoku' | 'crossmath';
  onExit: () => void;
  onComplete: () => void;
}

const SUDOKU_PUZZLE = [
  [1, 0, 0, 4],
  [0, 4, 1, 0],
  [0, 1, 4, 0],
  [4, 0, 0, 1],
];
const SUDOKU_SOL = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1],
];

const CROSS_SOL: Record<'a' | 'b' | 'c' | 'd', string> = { a: '5', b: '4', c: '3', d: '4' };

export const MiniPuzzleScreen: React.FC<MiniPuzzleScreenProps> = ({ kind, onExit, onComplete }) => {
  const [grid, setGrid] = useState<number[][]>(() => SUDOKU_PUZZLE.map((r) => [...r]));
  const [sel, setSel] = useState<[number, number] | null>([0, 1]);
  const [cm, setCm] = useState<Record<'a' | 'b' | 'c' | 'd', string>>({ a: '', b: '', c: '', d: '' });
  const [won, setWon] = useState(false);

  const setCellNum = (n: number) => {
    if (!sel || won) return;
    const [r, c] = sel;
    if (SUDOKU_PUZZLE[r][c] !== 0) return;
    const next = grid.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? n : v)));
    setGrid(next);
    playSfx(n === SUDOKU_SOL[r][c] ? 'correct' : 'wrong', 0.45);
    haptic(n === SUDOKU_SOL[r][c] ? 10 : 22);
    const solved = next.every((row, ri) => row.every((v, ci) => v === SUDOKU_SOL[ri][ci]));
    if (solved) {
      setWon(true);
      playSfx('victory', 0.72);
      onComplete();
    }
  };

  const checkCrossMath = (next: Record<'a' | 'b' | 'c' | 'd', string>) => {
    if (
      next.a && next.b && next.c && next.d &&
      Number(next.a) + Number(next.b) === 9 &&
      Number(next.c) + Number(next.d) === 7 &&
      Number(next.a) + Number(next.c) === 8 &&
      Number(next.b) + Number(next.d) === 8
    ) {
      setWon(true);
      playSfx('victory', 0.72);
      onComplete();
    }
  };

  const eqColor = (filled: boolean, ok: boolean) => (!filled ? '#888' : ok ? '#59f0a8' : '#ff6b6b');
  const row1Ok = Boolean(cm.a && cm.b && Number(cm.a) + Number(cm.b) === 9);
  const row2Ok = Boolean(cm.c && cm.d && Number(cm.c) + Number(cm.d) === 7);
  const col1Ok = Boolean(cm.a && cm.c && Number(cm.a) + Number(cm.c) === 8);
  const col2Ok = Boolean(cm.b && cm.d && Number(cm.b) + Number(cm.d) === 8);

  const handleHint = () => {
    if (won) return;
    playSfx('pop', 0.5);
    if (kind === 'sudoku') {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] !== SUDOKU_SOL[r][c]) {
            const next = grid.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? SUDOKU_SOL[r][c] : v)));
            setGrid(next);
            setSel([r, c]);
            if (next.every((row, ri) => row.every((v, ci) => v === SUDOKU_SOL[ri][ci]))) {
              setWon(true);
              playSfx('victory', 0.72);
              onComplete();
            }
            return;
          }
        }
      }
    } else {
      const next = { ...cm };
      for (const k of ['a', 'b', 'c', 'd'] as const) {
        if (next[k] !== CROSS_SOL[k]) {
          next[k] = CROSS_SOL[k];
          setCm(next);
          checkCrossMath(next);
          return;
        }
      }
    }
  };

  const handleClear = () => {
    playSfx('tap', 0.4);
    setWon(false);
    if (kind === 'sudoku') setGrid(SUDOKU_PUZZLE.map((r) => [...r]));
    else setCm({ a: '', b: '', c: '', d: '' });
  };

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#111111', display: 'flex', flexDirection: 'column', zIndex: 60 }}>
      <ConfettiCanvas active={won} />
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 14px', borderBottom: '1px solid #222',
      }}>
        <button onClick={onExit} className="btn-press" style={{
          width: 34, height: 34, borderRadius: 99, border: '1px solid #2e2e2e',
          background: '#1c1c1c', color: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}><ArrowLeft size={17} /></button>
        <div className="font-chakra" style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.14em' }}>
          {kind === 'sudoku' ? 'SUDOKU' : 'CROSS MATH'}
        </div>
        <button onClick={handleHint} className="btn-press" style={{
          width: 34, height: 34, borderRadius: 99, border: '1px solid #4d4214',
          background: '#2a2410', color: '#ffd83d', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}><Lightbulb size={17} /></button>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        {kind === 'sudoku' ? (
          <>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5,
              width: '100%', maxWidth: 300, aspectRatio: '1 / 1',
              background: '#1b1b1b', padding: 8, borderRadius: 16, border: '1.5px solid #333',
            }}>
              {grid.map((row, r) =>
                row.map((val, c) => {
                  const locked = SUDOKU_PUZZLE[r][c] !== 0;
                  const active = sel?.[0] === r && sel?.[1] === c;
                  const bad = val !== 0 && val !== SUDOKU_SOL[r][c];
                  return (
                    <button
                      key={`${r}-${c}`}
                      onClick={() => { setSel([r, c]); playSfx('tap', 0.3); }}
                      style={{
                        borderRadius: 10,
                        border: active ? '2px solid #a9f029' : '1px solid #2e2e2e',
                        background: locked ? '#252525' : active ? '#212f10' : '#151515',
                        color: bad ? '#ff6b6b' : locked ? '#eee' : '#a9f029',
                        fontFamily: 'ChakraPetch, sans-serif', fontSize: 26, fontWeight: 700,
                        cursor: locked ? 'default' : 'pointer',
                      }}
                    >
                      {val || ''}
                    </button>
                  );
                })
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => setCellNum(n)}
                  className="btn-press font-chakra"
                  style={{
                    width: 60, height: 54, borderRadius: 12, background: '#242424',
                    border: '1px solid #383838', color: '#a9f029', fontSize: 22, fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(5, 56px)', gap: 8, alignItems: 'center', justifyItems: 'center',
          }}>
            {(['a', 'b'] as const).map((k, idx) => (
              <React.Fragment key={k}>
                <input
                  value={cm[k]}
                  maxLength={1}
                  inputMode="numeric"
                  onChange={(e) => {
                    const next = { ...cm, [k]: e.target.value.replace(/\D/g, '') };
                    setCm(next);
                    playSfx('tap', 0.3);
                    checkCrossMath(next);
                  }}
                  style={{
                    width: 56, height: 56, borderRadius: 12, background: '#1e1e1e',
                    border: '2px solid #a9f029', color: '#fff', textAlign: 'center',
                    fontFamily: 'ChakraPetch, sans-serif', fontSize: 24, fontWeight: 700, outline: 'none',
                  }}
                />
                {idx === 0 && <span className="font-chakra" style={{ fontSize: 22, color: '#888' }}>+</span>}
              </React.Fragment>
            ))}
            <span className="font-chakra" style={{ fontSize: 20, color: '#888' }}>=</span>
            <span className="font-chakra" style={{ fontSize: 24, color: eqColor(Boolean(cm.a && cm.b), row1Ok), fontWeight: 700 }}>9</span>

            <span className="font-chakra" style={{ fontSize: 22, color: '#888' }}>+</span><span />
            <span className="font-chakra" style={{ fontSize: 22, color: '#888' }}>+</span><span /><span />

            {(['c', 'd'] as const).map((k, idx) => (
              <React.Fragment key={k}>
                <input
                  value={cm[k]}
                  maxLength={1}
                  inputMode="numeric"
                  onChange={(e) => {
                    const next = { ...cm, [k]: e.target.value.replace(/\D/g, '') };
                    setCm(next);
                    playSfx('tap', 0.3);
                    checkCrossMath(next);
                  }}
                  style={{
                    width: 56, height: 56, borderRadius: 12, background: '#1e1e1e',
                    border: '2px solid #59f0a8', color: '#fff', textAlign: 'center',
                    fontFamily: 'ChakraPetch, sans-serif', fontSize: 24, fontWeight: 700, outline: 'none',
                  }}
                />
                {idx === 0 && <span className="font-chakra" style={{ fontSize: 22, color: '#888' }}>+</span>}
              </React.Fragment>
            ))}
            <span className="font-chakra" style={{ fontSize: 20, color: '#888' }}>=</span>
            <span className="font-chakra" style={{ fontSize: 24, color: eqColor(Boolean(cm.c && cm.d), row2Ok), fontWeight: 700 }}>7</span>

            <span className="font-chakra" style={{ fontSize: 20, color: '#888' }}>=</span><span />
            <span className="font-chakra" style={{ fontSize: 20, color: '#888' }}>=</span><span /><span />

            <span className="font-chakra" style={{ fontSize: 24, color: eqColor(Boolean(cm.a && cm.c), col1Ok), fontWeight: 700 }}>8</span><span />
            <span className="font-chakra" style={{ fontSize: 24, color: eqColor(Boolean(cm.b && cm.d), col2Ok), fontWeight: 700 }}>8</span><span /><span />
          </div>
        )}

        <button
          onClick={handleClear}
          className="btn-press font-chakra"
          style={{
            marginTop: 22, padding: '10px 22px', borderRadius: 12, background: '#262626',
            border: '1px solid #383838', color: '#eee', fontSize: 12.5, fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer',
          }}
        ><Trash2 size={14} /> CLEAR</button>

        {won && (
          <div style={{ marginTop: 20, textAlign: 'center' }} className="anim-pop">
            <div className="font-bebas" style={{ fontSize: 38, color: '#a9f029' }}>SOLVED! +15 π</div>
            <button onClick={onExit} className="btn-press font-chakra" style={{
              marginTop: 10, padding: '12px 28px', borderRadius: 12, border: 'none',
              background: '#a9f029', color: '#111', fontWeight: 800, cursor: 'pointer',
            }}>BACK TO DAILIES</button>
          </div>
        )}
      </div>
    </div>
  );
};
