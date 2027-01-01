export interface MatchRecord {
  id: string;
  mode: string;
  opponent: string;
  opponentRating: number;
  playerScore: number;
  opponentScore: number;
  won: boolean;
  ratingDelta: number;
  piEarned: number;
  xpEarned: number;
  date: string;
}

export interface QuestItem {
  id: string;
  title: string;
  progress: number;
  goal: number;
  piReward: number;
  xpReward: number;
  claimed: boolean;
  action: 'mindsnap' | 'sprint' | 'win_sprint' | 'puzzle';
}

export interface UserState {
  onboarded: boolean;
  username: string;
  displayName: string;
  avatarEmoji: string;
  avatarBg: string;
  rating: number;
  memoryRating: number;
  puzzleRating: number;
  strategyRating: number;
  piCoins: number;
  xp: number;
  streak: number;
  streakGoalDays: number;
  dailyGamesPlayed: number;
  dailyGoalGames: number;
  soundEnabled: boolean;
  skips: number;
  hints: number;
  completedDailies: string[];
  quests: QuestItem[];
  matches: MatchRecord[];
  ratingHistory: number[];
}

const STORAGE_KEY = 'matiks_clone_state_v1';

export const DEFAULT_QUESTS: QuestItem[] = [
  {
    id: 'q_mindsnap',
    title: 'Play 1 Mind Snap Duel',
    progress: 1,
    goal: 1,
    piReward: 15,
    xpReward: 20,
    claimed: false,
    action: 'mindsnap',
  },
  {
    id: 'q_sprint',
    title: 'Play 1 Sprint Duel',
    progress: 1,
    goal: 1,
    piReward: 10,
    xpReward: 15,
    claimed: false,
    action: 'sprint',
  },
  {
    id: 'q_win_sprint',
    title: 'Win 2 Sprint Duels',
    progress: 1,
    goal: 2,
    piReward: 30,
    xpReward: 40,
    claimed: false,
    action: 'win_sprint',
  },
];

export const DEFAULT_STATE: UserState = {
  onboarded: false,
  username: 'blazzyoffical',
  displayName: 'BLAZZY OFFICAL',
  avatarEmoji: '🐸',
  avatarBg: '#7bc61e',
  rating: 993,
  memoryRating: 1004,
  puzzleRating: 1012,
  strategyRating: 998,
  piCoins: 470,
  xp: 25,
  streak: 1,
  streakGoalDays: 7,
  dailyGamesPlayed: 1,
  dailyGoalGames: 2,
  soundEnabled: true,
  skips: 2,
  hints: 2,
  completedDailies: [],
  quests: DEFAULT_QUESTS,
  matches: [
    {
      id: 'm_init_1',
      mode: 'Sprint Duel',
      opponent: 'sadhik_99',
      opponentRating: 1046,
      playerScore: 9,
      opponentScore: 7,
      won: true,
      ratingDelta: 11,
      piEarned: 15,
      xpEarned: 12,
      date: 'Today',
    },
    {
      id: 'm_init_2',
      mode: 'Mind Snap',
      opponent: 'sanjee_x',
      opponentRating: 1007,
      playerScore: 59,
      opponentScore: 29,
      won: true,
      ratingDelta: 14,
      piEarned: 20,
      xpEarned: 15,
      date: 'Today',
    },
    {
      id: 'm_init_3',
      mode: 'Sprint Duel',
      opponent: 'riyaa2_m',
      opponentRating: 1082,
      playerScore: 4,
      opponentScore: 13,
      won: false,
      ratingDelta: -11,
      piEarned: 5,
      xpEarned: 5,
      date: 'Today',
    },
  ],
  ratingHistory: [962, 974, 968, 982, 993, 988, 1004, 993],
};

export function loadState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: UserState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetState(): UserState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_STATE;
}
