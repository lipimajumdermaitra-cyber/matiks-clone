export interface MathQuestion {
  lines: string[];
  prompt: string;
  answer: number;
  hint: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateQuestion(
  mode: 'sprint' | 'ability' | 'fastest' | 'practice' = 'sprint',
  streak = 0
): MathQuestion {
  const tier = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;

  if (mode === 'ability') {
    const roll = Math.random();
    if (roll < 0.3) {
      const a = rand(12, 24);
      const b = rand(3, 9);
      return {
        lines: [`${a}`, `× ${b}`],
        prompt: `${a} × ${b}`,
        answer: a * b,
        hint: `Try (${a} × ${b - 1}) + ${a} or split tens & ones`,
        difficulty: 'medium',
      };
    } else if (roll < 0.55) {
      const b = rand(3, 12);
      const q = rand(4, 15);
      const a = b * q;
      return {
        lines: [`${a}`, `÷ ${b}`],
        prompt: `${a} ÷ ${b}`,
        answer: q,
        hint: `${b} times what equals ${a}?`,
        difficulty: 'medium',
      };
    } else if (roll < 0.8) {
      const a = rand(2, 12);
      return {
        lines: [`${a}²`],
        prompt: `${a}²`,
        answer: a * a,
        hint: `${a} × ${a}`,
        difficulty: 'easy',
      };
    } else {
      const a = rand(20, 75);
      const b = rand(8, 29);
      const c = rand(4, 19);
      return {
        lines: [`${a}`, `+ ${b}`, `- ${c}`],
        prompt: `${a} + ${b} - ${c}`,
        answer: a + b - c,
        hint: `Add ${a} + ${b} = ${a + b}, then subtract ${c}`,
        difficulty: 'hard',
      };
    }
  }

  // Sprint / Fastest Fingers / Practice — matches exact stacked style from video:
  // "9\n+ 55", "4\n+ 5\n+ 14", "35\n+ 7", "34\n+ 9"
  const kind = Math.random();
  if (kind < 0.42) {
    const a = tier === 1 ? rand(6, 48) : rand(14, 89);
    const b = tier === 1 ? rand(4, 59) : rand(12, 79);
    return {
      lines: [`${a}`, `+ ${b}`],
      prompt: `${a} + ${b}`,
      answer: a + b,
      hint: `Add the tens first, then ones`,
      difficulty: 'easy',
    };
  } else if (kind < 0.72) {
    const a = rand(2, 18);
    const b = rand(3, 19);
    const c = rand(4, tier === 1 ? 24 : 38);
    return {
      lines: [`${a}`, `+ ${b}`, `+ ${c}`],
      prompt: `${a} + ${b} + ${c}`,
      answer: a + b + c,
      hint: `Group ${a} + ${b} = ${a + b}, then add ${c}`,
      difficulty: 'medium',
    };
  } else if (kind < 0.88) {
    const b = rand(5, tier === 1 ? 28 : 49);
    const a = b + rand(4, tier === 1 ? 45 : 75);
    return {
      lines: [`${a}`, `- ${b}`],
      prompt: `${a} - ${b}`,
      answer: a - b,
      hint: `Count up from ${b} to ${a}`,
      difficulty: 'medium',
    };
  } else {
    const a = rand(3, tier === 1 ? 12 : 16);
    const b = rand(3, 9);
    return {
      lines: [`${a}`, `× ${b}`],
      prompt: `${a} × ${b}`,
      answer: a * b,
      hint: `Break into smaller multiples`,
      difficulty: 'hard',
    };
  }
}
