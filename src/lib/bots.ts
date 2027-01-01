export interface BotProfile {
  name: string;
  rating: number;
  emoji: string;
  bg: string;
  speedMs: [number, number]; // min/max ms per solve
  accuracy: number;
  tagline: string;
}

export const BOT_OPPONENTS: BotProfile[] = [
  { name: 'sadhik...', rating: 1046, emoji: '🦊', bg: '#e85d75', speedMs: [3400, 6200], accuracy: 0.86, tagline: 'Balanced Sprinter' },
  { name: 'sanjee...', rating: 1007, emoji: '🤖', bg: '#1ea896', speedMs: [3900, 6900], accuracy: 0.82, tagline: 'Memory Specialist' },
  { name: 'riyaa2...', rating: 1082, emoji: 'R', bg: '#4b4b4b', speedMs: [2900, 5200], accuracy: 0.9, tagline: 'Fastest Fingers Pro' },
  { name: 'arjun_k', rating: 985, emoji: '🐼', bg: '#736ced', speedMs: [4300, 7400], accuracy: 0.78, tagline: 'Steady Learner' },
  { name: 'meera.m', rating: 1120, emoji: '⚡', bg: '#f77f00', speedMs: [2400, 4400], accuracy: 0.93, tagline: 'Grand Prix Ace' },
  { name: 'kabir99', rating: 940, emoji: '🐸', bg: '#5cb85c', speedMs: [5000, 8200], accuracy: 0.74, tagline: 'Chill Challenger' },
];

export function pickBot(nearRating?: number): BotProfile {
  if (!nearRating) {
    return BOT_OPPONENTS[Math.floor(Math.random() * BOT_OPPONENTS.length)];
  }
  const pool = [...BOT_OPPONENTS].sort(
    (a, b) => Math.abs(a.rating - nearRating) - Math.abs(b.rating - nearRating)
  );
  const top = pool.slice(0, 4);
  return top[Math.floor(Math.random() * top.length)];
}
