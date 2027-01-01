import React, { useEffect, useRef, useState } from 'react';
import { X, HelpCircle } from 'lucide-react';
import { pickBot, BotProfile } from '../lib/bots';
import { UserState } from '../lib/store';
import { playSfx, haptic } from '../lib/audio';
import { ConfettiCanvas } from '../components/ConfettiCanvas';

interface MindSnapScreenProps {
  user: UserState;
  onExit: () => void;
  onOpenTutorial: () => void;
  onFinish: (result: {
    mode: string;
    opponent: string;
    opponentRating: number;
    playerScore: number;
    opponentScore: number;
    won: boolean;
    ratingDelta: number;
    piEarned: number;
    xpEarned: number;
  }) => void;
}

const GRID = 5;

function pickPattern(count: number): number[] {
  const arr = Array.from({ length: GRID * GRID }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export const MindSnapScreen: React.FC<MindSnapScreenProps> = ({ user, onExit, onOpenTutorial, onFinish }) => {
  const [bot] = useState<BotProfile>(() => pickBot(user.memoryRating));
  const [timeLeft, setTimeLeft] = useState(45);
  const [level, setLevel] = useState(1);
  const [pattern, setPattern] = useState<number[]>(() => pickPattern(5));
  const [showing, setShowing] = useState(true);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [wrongTile, setWrongTile] = useState<number | null>(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [done, setDone] = useState(false);
  const reportedRef = useRef(false);
  const roundTimerRef = useRef<number | null>(null);

  const clearRoundTimer = () => {
    if (roundTimerRef.current !== null) {
      clearTimeout(roundTimerRef.current);
      roundTimerRef.current = null;
    }
  };

  const startRound = (nextLevel: number) => {
    clearRoundTimer();
    const tilesCount = Math.min(11, 4 + nextLevel);
    setPattern(pickPattern(tilesCount));
    setPicked(new Set());
    setWrongTile(null);
    setShowing(true);
    roundTimerRef.current = window.setTimeout(() => setShowing(false), Math.max(950, 1400 - nextLevel * 40));
  };

  useEffect(() => {
    roundTimerRef.current = window.setTimeout(() => setShowing(false), 1300);
    return clearRoundTimer;
  }, []);

  useEffect(() => {
    if (done) return;
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(iv);
          setDone(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [done]);

  useEffect(() => {
    if (done) return;
    const iv = setInterval(() => {
      if (Math.random() < 0.65) {
        setOppScore((s) => s + Math.floor(Math.random() * 8) + 4);
      }
    }, 2900);
    return () => clearInterval(iv);
  }, [done]);

  useEffect(() => {
    if (!done || reportedRef.current) return;
    reportedRef.current = true;
    const won = playerScore >= oppScore;
    playSfx(won ? 'victory' : 'defeat', 0.75);
    onFinish({
      mode: 'Mind Snap',
      opponent: bot.name,
      opponentRating: bot.rating,
      playerScore,
      opponentScore: oppScore,
      won,
      ratingDelta: won ? 14 : -8,
      piEarned: won ? 20 : 6,
      xpEarned: won ? 18 : 8,
    });
  }, [done, playerScore, oppScore, bot.name, bot.rating, onFinish]);

  const handleTap = (idx: number) => {
    if (showing || done || picked.has(idx)) return;
    if (pattern.includes(idx)) {
      playSfx('correct', 0.55);
      haptic(12);
      const next = new Set(picked);
      next.add(idx);
      setPicked(next);
      setPlayerScore((s) => s + 6);
      if (next.size === pattern.length) {
        playSfx('pop', 0.65);
        const nextLevel = level + 1;
        setLevel(nextLevel);
        setTimeout(() => startRound(nextLevel), 320);
      }
    } else {
      playSfx('wrong', 0.55);
      haptic([25, 30]);
      setWrongTile(idx);
      setPlayerScore((s) => Math.max(0, s - 3));
      setTimeout(() => {
        setWrongTile(null);
        startRound(level);
      }, 420);
    }
  };

  const won = playerScore >= oppScore;

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#111111', display: 'flex', flexDirection: 'column', zIndex: 60 }}>
      <ConfettiCanvas active={done && won} burstKey={playerScore} />

      {/* Header matching screen recording (00:03:12 / 00:03:36) */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 12px 10px', background: '#141414', borderBottom: '1px solid #222',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 7, background: user.avatarBg,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>{user.avatarEmoji}</div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700 }}>{user.username.slice(0, 7)}...</div>
            <div className="font-chakra" style={{ fontSize: 11, color: '#a9f029', fontWeight: 700 }}>{playerScore}</div>
          </div>
        </div>

        <div style={{
          background: '#1f2b33', border: '1.5px solid #2f5e75',
          borderRadius: 10, padding: '5px 14px',
        }}>
          <span className="font-chakra" style={{ fontSize: 16, fontWeight: 700, color: '#7ad7ff' }}>
            0:{String(timeLeft).padStart(2, '0')}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, fontWeight: 700 }}>{bot.name}</div>
            <div className="font-chakra" style={{ fontSize: 11, color: '#eee', fontWeight: 700 }}>{oppScore}</div>
          </div>
          <div style={{
            width: 30, height: 30, borderRadius: 7, background: bot.bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>{bot.emoji}</div>
        </div>
      </div>

      {/* Actions row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
        <button onClick={onExit} className="btn-press" style={{
          width: 32, height: 32, borderRadius: 99, border: '1px solid #333',
          background: '#1c1c1c', color: '#ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}><X size={16} /></button>
        <div className="font-chakra" style={{ fontSize: 12.5, color: showing ? '#78f2e8' : '#a9f029', fontWeight: 700, letterSpacing: '0.06em' }}>
          {showing ? 'MEMORIZE THE TILES' : `TAP ${pattern.length - picked.size} MORE`}
        </div>
        <button onClick={onOpenTutorial} className="btn-press" style={{
          width: 32, height: 32, borderRadius: 99, border: '1px solid #333',
          background: '#1c1c1c', color: '#ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}><HelpCircle size={16} /></button>
      </div>

      {/* 5x5 Aqua Neon Grid matching screen recording (00:03:36) */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}>
        {!done ? (
          <div style={{
            display: 'grid', gridTemplateColumns: `repeat(${GRID}, 1fr)`, gap: 8,
            width: '100%', maxWidth: 340, aspectRatio: '1 / 1',
          }}>
            {Array.from({ length: GRID * GRID }).map((_, idx) => {
              const isShown = showing && pattern.includes(idx);
              const isPicked = picked.has(idx);
              const isWrong = wrongTile === idx;
              const lit = isShown || isPicked;
              return (
                <button
                  key={idx}
                  onClick={() => handleTap(idx)}
                  className="btn-press"
                  style={{
                    borderRadius: 10, border: lit ? '2px solid #9dfaf2' : isWrong ? '2px solid #ff5252' : '1px solid #333',
                    background: isWrong ? '#ff5252' : lit ? '#78f2e8' : '#262626',
                    boxShadow: lit ? '0 0 18px rgba(120,242,232,0.65)' : 'none',
                    cursor: 'pointer', transition: 'all 0.14s ease',
                  }}
                />
              );
            })}
          </div>
        ) : (
          <div style={{
            width: '92%', background: '#181818', borderRadius: 20,
            border: `2px solid ${won ? '#78f2e8' : '#ff5252'}`,
            padding: '26px 20px', textAlign: 'center',
          }} className="anim-pop">
            <div style={{ fontSize: 44 }}>{won ? '🧠' : '🔁'}</div>
            <div className="font-bebas" style={{ fontSize: 44, color: won ? '#78f2e8' : '#ff6b6b' }}>
              {won ? 'MEMORY WIN!' : 'DEFEAT'}
            </div>
            <div className="font-chakra" style={{ fontSize: 24, margin: '12px 0', color: '#fff' }}>
              {playerScore} <span style={{ color: '#666', fontSize: 16 }}>vs</span> {oppScore}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button onClick={onExit} className="btn-press font-chakra" style={{
                flex: 1, padding: '14px 0', borderRadius: 12, background: '#262626',
                border: '1px solid #383838', color: '#fff', fontWeight: 700, cursor: 'pointer',
              }}>ARENA</button>
              <button onClick={() => {
                reportedRef.current = false;
                setPlayerScore(0); setOppScore(0); setTimeLeft(45); setLevel(1); setDone(false); startRound(1);
              }} className="btn-press font-chakra" style={{
                flex: 1, padding: '14px 0', borderRadius: 12, border: 'none',
                background: '#78f2e8', color: '#111', fontWeight: 800, cursor: 'pointer',
              }}>PLAY AGAIN</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
