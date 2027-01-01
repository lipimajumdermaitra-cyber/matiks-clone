// Real Matiks SFX audio engine using relative paths (works in Vite dev, dist, html_app & Capacitor Android)
export type SfxName =
  | 'pop'
  | 'tap'
  | 'correct'
  | 'wrong'
  | 'victory'
  | 'defeat'
  | 'quest_complete'
  | 'celebration'
  | 'drumroll'
  | 'whoosh'
  | 'streak_impact'
  | 'streak_opening'
  | 'streak_slide'
  | 'streak_complete'
  | 'lowtime';

const SFX_MAP: Record<SfxName, string> = {
  pop: './assets/audio/pop.mp3',
  tap: './assets/audio/tap.mp3',
  correct: './assets/audio/correct.mp3',
  wrong: './assets/audio/wrong.mp3',
  victory: './assets/audio/victory.mp3',
  defeat: './assets/audio/defeat.mp3',
  quest_complete: './assets/audio/quest_complete.mp3',
  celebration: './assets/audio/celebration.wav',
  drumroll: './assets/audio/tada_drumroll.wav',
  whoosh: './assets/audio/arrow_whoosh.wav',
  streak_impact: './assets/audio/streaks_impact.mp3',
  streak_opening: './assets/audio/streaks_opening.mp3',
  streak_slide: './assets/audio/streaks_slide.mp3',
  streak_complete: './assets/audio/streak_complete.mp3',
  lowtime: './assets/audio/lowtime.mp3',
};

const cache = new Map<SfxName, HTMLAudioElement>();
let muted = false;
let audioCtx: AudioContext | null = null;

function fallbackBeep(name: SfxName) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const freqMap: Partial<Record<SfxName, number>> = {
      tap: 480,
      correct: 760,
      wrong: 190,
      pop: 620,
      victory: 880,
      defeat: 220,
    };
    osc.frequency.value = freqMap[name] ?? 520;
    osc.type = name === 'wrong' || name === 'defeat' ? 'sawtooth' : 'triangle';
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (name === 'victory' ? 0.25 : 0.08));
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + (name === 'victory' ? 0.26 : 0.09));
  } catch {
    // ignore
  }
}

export function setSfxMuted(m: boolean) {
  muted = m;
}

export function isSfxMuted() {
  return muted;
}

export function preloadSfx(names: SfxName[] = ['tap', 'correct', 'wrong', 'pop', 'victory', 'defeat']) {
  for (const name of names) {
    if (!cache.has(name)) {
      const a = new Audio(SFX_MAP[name]);
      a.preload = 'auto';
      cache.set(name, a);
    }
  }
}

export function playSfx(name: SfxName, volume = 0.7) {
  if (muted) return;
  try {
    const src = SFX_MAP[name];
    let base = cache.get(name);
    if (!base) {
      base = new Audio(src);
      base.preload = 'auto';
      cache.set(name, base);
    }
    const clone = base.cloneNode(true) as HTMLAudioElement;
    clone.volume = Math.max(0, Math.min(1, volume));
    clone.play().catch(() => fallbackBeep(name));
  } catch {
    fallbackBeep(name);
  }
}

export function haptic(pattern: number | number[] = 15) {
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore
  }
}
