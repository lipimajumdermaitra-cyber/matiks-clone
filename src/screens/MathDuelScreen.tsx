import React, { useEffect, useRef, useState } from 'react';
import { Delete, X } from 'lucide-react';
import { BotProfile, pickBot } from '../lib/bots';
import { generateQuestion, MathQuestion } from '../lib/mathGen';
import { UserState } from '../lib/store';
import { playSfx, haptic } from '../lib/audio';
import { ConfettiCanvas } from '../components/ConfettiCanvas';

interface MathDuelScreenProps {
  user: UserState;
  mode: 'sprint' | 'ability' | 'fastest' | 'practice';
  fixedBot?: BotProfile;
  onExit: () => void;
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

type Phase = 'searching' | 'countdown' | 'playing' | 'calculating' | 'result';

export const MathDuelScreen: React.FC<MathDuelScreenProps> = ({ user, mode, fixedBot, onExit, onFinish }) => {
  const [phase, setPhase] = useState<Phase>('searching');
  const [bot] = useState<BotProfile>(() => fixedBot || pickBot(user.rating));
  const [countdown, setCountdown] = useState(2);
  const [timeLeft, setTimeLeft] = useState(mode === 'practice' ? 999 : 60);
  const [playerScore, setPlayerScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [question, setQuestion] = useState<MathQuestion>(() => generateQuestion(mode, 0));
  const [input, setInput] = useState('');
  const [shake, setShake] = useState(false);
  const [flash, setFlash] = useState<'none' | 'correct' | 'wrong'>('none');
  const [floats, setFloats] = useState<{ id: number; text: string; color: string }[]>([]);
  const [reported, setReported] = useState(false);
  const floatIdRef = useRef(0);
  const transitioningRef = useRef(false);
  const digitHandlerRef = useRef<(d: string) => void>(() => {});

  // Searching -> Countdown
  useEffect(() => {
    if (phase !== 'searching') return;
    playSfx('whoosh', 0.45);
    const t = setTimeout(() => {
      setPhase('countdown');
      playSfx('tap', 0.55);
    }, mode === 'practice' ? 450 : 1200);
    return () => clearTimeout(t);
  }, [phase, mode]);

  // Countdown 2 -> 1 -> playing
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('playing');
      playSfx('streak_opening', 0.6);
      return;
    }
    const t = setTimeout(() => {
      setCountdown((c) => c - 1);
      playSfx('tap', 0.55);
    }, 750);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  // Main timer
  useEffect(() => {
    if (phase !== 'playing' || mode === 'practice') return;
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        if (t === 11) playSfx('lowtime', 0.55);
        if (t <= 1) {
          clearInterval(iv);
          setPhase('calculating');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [phase, mode]);

  // Bot scoring AI
  useEffect(() => {
    if (phase !== 'playing' || mode === 'practice') return;
    let alive = true;
    const schedule = () => {
      const [min, max] = bot.speedMs;
      const delay = min + Math.random() * (max - min);
      const timer = setTimeout(() => {
        if (!alive) return;
        if (Math.random() < bot.accuracy) {
          setOppScore((s) => s + 1);
        }
        schedule();
      }, delay);
      return timer;
    };
    const t = schedule();
    return () => { alive = false; clearTimeout(t); };
  }, [phase, bot, mode]);

  // Calculating hourglass -> Result (matches 00:05:12)
  useEffect(() => {
    if (phase !== 'calculating') return;
    const won = playerScore >= oppScore;
    const t = setTimeout(() => {
      setPhase('result');
      playSfx(won ? 'victory' : 'defeat', 0.78);
      haptic(won ? [25, 45, 25] : [60]);
    }, 1500);
    return () => clearTimeout(t);
  }, [phase, playerScore, oppScore]);

  // Report match once
  useEffect(() => {
    if (phase !== 'result' || reported) return;
    setReported(true);
    const won = playerScore > oppScore;
    const draw = playerScore === oppScore;
    const ratingDelta = mode === 'practice' ? 0 : won ? 11 + Math.min(8, Math.floor((playerScore - oppScore) / 2)) : draw ? 0 : -9;
    const piEarned = mode === 'practice' ? playerScore * 2 : won ? 20 : 6;
    const xpEarned = mode === 'practice' ? playerScore * 2 : won ? 18 : 8;
    onFinish({
      mode: mode === 'sprint' ? 'Sprint Duel' : mode === 'ability' ? 'Ability Duel' : mode === 'fastest' ? 'Fastest Fingers' : 'Practice',
      opponent: mode === 'practice' ? 'Solo' : bot.name,
      opponentRating: bot.rating,
      playerScore,
      opponentScore: oppScore,
      won: won || draw,
      ratingDelta,
      piEarned,
      xpEarned,
    });
  }, [phase, reported, playerScore, oppScore, mode, bot, onFinish]);

  const spawnFloat = (text: string, color: string) => {
    const id = ++floatIdRef.current;
    setFloats((f) => [...f, { id, text, color }]);
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 750);
  };

  const handleDigit = (d: string) => {
    if (phase !== 'playing' || transitioningRef.current) return;
    playSfx('tap', 0.35);
    haptic(6);

    if (d === 'BS') {
      setInput((prev) => prev.slice(0, -1));
      return;
    }
    if (d === '.') return;

    const next = (input + d).slice(0, 5);
    setInput(next);

    const target = String(question.answer);
    if (next === target) {
      transitioningRef.current = true;
      playSfx('correct', 0.6);
      haptic(14);
      setPlayerScore((s) => s + 1);
      setStreak((s) => s + 1);
      setFlash('correct');
      spawnFloat('+1', '#a9f029');
      setTimeout(() => {
        setFlash('none');
        setInput('');
        setQuestion(generateQuestion(mode, streak + 1));
        transitioningRef.current = false;
      }, 120);
    } else if (next.length >= target.length) {
      transitioningRef.current = true;
      playSfx('wrong', 0.55);
      haptic([25, 30, 25]);
      setStreak(0);
      setFlash('wrong');
      setShake(true);
      setTimeout(() => {
        setShake(false);
        setFlash('none');
        setInput('');
        transitioningRef.current = false;
      }, 280);
    }
  };

  digitHandlerRef.current = handleDigit;

  // Support physical keyboard on desktop without re-subscribing every render
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) digitHandlerRef.current(e.key);
      if (e.key === 'Backspace') digitHandlerRef.current('BS');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const formatTime = (s: number) => `0:${String(Math.max(0, s)).padStart(2, '0')}`;
  const isDraw = playerScore === oppScore;
  const won = playerScore > oppScore;

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#111111', display: 'flex', flexDirection: 'column', zIndex: 60 }}>
      <ConfettiCanvas active={phase === 'result' && won} burstKey={playerScore} />

      {/* Top Scoreboard Bar matching screen recording (00:01:36 / 00:02:00 / 00:04:24) */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 12px 10px', background: '#141414', borderBottom: '1px solid #222', gap: 8,
      }}>
        {/* Player */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 7, background: user.avatarBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
            }}>{user.avatarEmoji}</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', lineHeight: 1.1 }}>{user.username.slice(0, 8)}...</div>
              <div className="font-chakra" style={{ fontSize: 10, color: '#999' }}>{user.rating}</div>
            </div>
          </div>
          <div style={{
            background: '#2a2a2a', borderRadius: 6, padding: '2px 10px', width: 'fit-content',
            fontFamily: 'ChakraPetch, sans-serif', fontWeight: 700, fontSize: 12, color: '#a9f029',
          }}>{playerScore}</div>
        </div>

        {/* Center Timer */}
        <div style={{
          background: timeLeft <= 10 && mode !== 'practice' ? '#4a1b1b' : '#1f2b33',
          border: `1.5px solid ${timeLeft <= 10 && mode !== 'practice' ? '#ff5252' : '#2f5e75'}`,
          borderRadius: 10, padding: '5px 14px', textAlign: 'center', minWidth: 74,
        }}>
          <div className="font-chakra" style={{
            fontSize: 16, fontWeight: 700,
            color: timeLeft <= 10 && mode !== 'practice' ? '#ff6b6b' : '#7ad7ff',
          }}>
            {mode === 'practice' ? 'SOLO' : formatTime(timeLeft)}
          </div>
        </div>

        {/* Opponent / Exit */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flex: 1 }}>
          {mode === 'practice' ? (
            <button
              onClick={onExit}
              className="btn-press"
              style={{
                width: 32, height: 32, borderRadius: 99, border: '1px solid #333',
                background: '#222', color: '#ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', lineHeight: 1.1 }}>{bot.name}</div>
                  <div className="font-chakra" style={{ fontSize: 10, color: '#999' }}>{bot.rating}</div>
                </div>
                <div style={{
                  width: 30, height: 30, borderRadius: 7, background: bot.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: '#fff',
                }}>{bot.emoji}</div>
              </div>
              <div style={{
                background: '#2a2a2a', borderRadius: 6, padding: '2px 10px', width: 'fit-content',
                fontFamily: 'ChakraPetch, sans-serif', fontWeight: 700, fontSize: 12, color: '#f5f5f5',
              }}>{oppScore}</div>
            </>
          )}
        </div>
      </div>

      {/* Main Arena Stage */}
      <div className="grid-bg" style={{
        flex: 1, position: 'relative', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', padding: '12px 16px',
      }}>
        {phase === 'searching' && (
          <div style={{ textAlign: 'center' }} className="anim-pop">
            <div style={{
              width: 78, height: 78, borderRadius: '50%', border: '3px solid #2b2b2b',
              borderTopColor: '#a9f029', margin: '0 auto 18px', animation: 'spin 0.9s linear infinite',
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <div className="font-chakra" style={{ fontSize: 16, fontWeight: 700, color: '#f2f2f2' }}>
              {mode === 'practice' ? 'Starting practice...' : 'Searching opponent...'}
            </div>
            <div style={{ fontSize: 12, color: '#888', marginTop: 6 }}>
              Matching near rating {user.rating}
            </div>
          </div>
        )}

        {phase === 'countdown' && (
          <div className="font-chakra anim-pop" key={countdown} style={{ fontSize: 22, color: '#f2f2f2', fontWeight: 700 }}>
            Starting in <span style={{ color: '#a9f029', fontSize: 30 }}>{countdown}</span>
          </div>
        )}

        {phase === 'playing' && (
          <>
            {/* Floating +1 popups */}
            {floats.map((fl) => (
              <div key={fl.id} className="font-bebas" style={{
                position: 'absolute', top: '26%', left: '50%', fontSize: 40, color: fl.color,
                pointerEvents: 'none', animation: 'scoreFloat 0.72s ease-out forwards',
                textShadow: '0 0 12px rgba(169,240,41,0.55)',
              }}>{fl.text}</div>
            ))}

            {/* Stacked arithmetic question */}
            <div
              className={`font-chakra ${shake ? 'anim-shake' : ''}`}
              style={{
                textAlign: 'right', fontSize: 40, fontWeight: 700, lineHeight: 1.25,
                color: flash === 'correct' ? '#a9f029' : flash === 'wrong' ? '#ff5252' : '#f5f5f5',
                transition: 'color 0.1s ease', minWidth: 110, letterSpacing: '0.02em',
              }}
            >
              {question.lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>

            {streak >= 3 && (
              <div className="font-chakra" style={{
                marginTop: 14, fontSize: 11, fontWeight: 700, color: '#ff9d3b',
                background: 'rgba(255,138,31,0.14)', border: '1px solid rgba(255,138,31,0.4)',
                padding: '3px 10px', borderRadius: 99,
              }}>
                🔥 {streak} STREAK
              </div>
            )}

            {/* Answer Box */}
            <div style={{ marginTop: 34, width: '78%', textAlign: 'center' }}>
              <div className="font-chakra" style={{
                fontSize: 9.5, color: '#7e7e7e', letterSpacing: '0.1em', marginBottom: 6, fontWeight: 700,
              }}>
                TYPE OUT YOUR ANSWER
              </div>
              <div
                className={shake ? 'anim-shake' : ''}
                style={{
                  height: 50, borderRadius: 12,
                  background: flash === 'correct' ? 'rgba(169,240,41,0.16)' : '#2b2b2b',
                  border: `1.5px solid ${flash === 'correct' ? '#a9f029' : flash === 'wrong' ? '#ff5252' : '#3d3d3d'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'ChakraPetch, sans-serif', fontSize: 26, fontWeight: 700, color: '#fff',
                }}
              >
                {input || <span style={{ color: '#555' }}> </span>}
              </div>
            </div>
          </>
        )}

        {phase === 'calculating' && (
          <div style={{ textAlign: 'center' }} className="anim-pop">
            <div className="anim-hourglass" style={{ fontSize: 54, display: 'inline-block', marginBottom: 14 }}>
              ⏳
            </div>
            <div className="font-chakra" style={{ fontSize: 16, color: '#e6e6e6', fontWeight: 600 }}>
              Calculating result...
            </div>
          </div>
        )}

        {phase === 'result' && (
          <div style={{
            width: '90%', background: '#181818', borderRadius: 20,
            border: `2px solid ${isDraw ? '#78f2e8' : won ? '#a9f029' : '#ff5252'}`,
            padding: '26px 20px', textAlign: 'center',
          }} className="anim-pop">
            <div style={{ fontSize: 44, marginBottom: 4 }}>{isDraw ? '🤝' : won ? '🏆' : '💪'}</div>
            <div className="font-bebas" style={{
              fontSize: 46, color: isDraw ? '#78f2e8' : won ? '#a9f029' : '#ff6b6b', lineHeight: 1,
            }}>
              {isDraw ? 'DRAW!' : won ? 'VICTORY!' : 'DEFEAT'}
            </div>
            <div style={{
              display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22,
              margin: '18px 0', padding: '14px', borderRadius: 14, background: '#121212',
            }}>
              <div>
                <div style={{ fontSize: 11, color: '#999' }}>YOU</div>
                <div className="font-chakra" style={{ fontSize: 30, fontWeight: 700, color: '#a9f029' }}>{playerScore}</div>
              </div>
              <div className="font-bebas" style={{ fontSize: 22, color: '#555' }}>VS</div>
              <div>
                <div style={{ fontSize: 11, color: '#999' }}>{bot.name}</div>
                <div className="font-chakra" style={{ fontSize: 30, fontWeight: 700, color: '#eee' }}>{oppScore}</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginBottom: 20, fontSize: 13, fontWeight: 700 }}>
              <span style={{ color: '#a9f029' }}>+{mode === 'practice' ? playerScore * 2 : won ? 20 : 6} π</span>
              <span style={{ color: '#ffd83d' }}>+{mode === 'practice' ? playerScore * 2 : won ? 18 : 8} XP</span>
              {mode !== 'practice' && (
                <span style={{ color: won ? '#59f0a8' : '#ff6b6b' }}>
                  {won ? `+${11 + Math.min(8, Math.floor((playerScore - oppScore) / 2))}` : '-9'} ELO
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={onExit}
                className="btn-press font-chakra"
                style={{
                  flex: 1, padding: '14px 0', borderRadius: 12,
                  background: '#262626', border: '1px solid #383838', color: '#fff',
                  fontWeight: 700, fontSize: 14, cursor: 'pointer',
                }}
              >
                ARENA
              </button>
              <button
                onClick={() => {
                  setPlayerScore(0);
                  setOppScore(0);
                  setStreak(0);
                  setTimeLeft(mode === 'practice' ? 999 : 60);
                  setInput('');
                  setQuestion(generateQuestion(mode, 0));
                  setReported(false);
                  setCountdown(2);
                  setPhase('countdown');
                }}
                className="btn-press font-chakra"
                style={{
                  flex: 1, padding: '14px 0', borderRadius: 12, border: 'none',
                  background: '#a9f029', color: '#111', fontWeight: 800, fontSize: 14, cursor: 'pointer',
                }}
              >
                REMATCH
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Custom Numeric Keypad matching screen recording (00:01:36) */}
      {phase === 'playing' && (
        <div style={{
          padding: '8px 8px calc(10px + env(safe-area-inset-bottom))',
          background: '#141414', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6,
        }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'BS'].map((k) => (
            <button key={k} onClick={() => handleDigit(k)} className="keypad-key">
              {k === 'BS' ? <Delete size={20} /> : k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
