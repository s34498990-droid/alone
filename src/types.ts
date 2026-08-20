export type ThemeMode = 'dark' | 'light';
export type AccentColor = 'emerald' | 'cyan' | 'violet' | 'amber' | 'rose' | 'blue';
export type KeyboardSoundType = 'mechanical-blue' | 'mechanical-brown' | 'typewriter' | 'soft' | 'beep' | 'off';

export interface UserProfile {
  name: string;
  avatar: string;
  dailyGoalMinutes: number;
  soundType: KeyboardSoundType;
  soundVolume: number;
  soundEnabled: boolean;
  themeMode: ThemeMode;
  accentColor: AccentColor;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'mono' | 'fira' | 'jetbrains' | 'sans';
  smoothCursor: boolean;
  highlightErrors: boolean;
  showLiveWpm: boolean;
  showLiveAccuracy: boolean;
  autoStartTest: boolean;
  onboardingCompleted: boolean;
  placementWpm?: number;
}

export type TestDuration = 15 | 30 | 60 | 120 | 'custom';
export type TestType = 'words' | 'sentences' | 'quotes' | 'paragraph' | 'numbers' | 'punctuation' | 'mixed' | 'weak-keys';
export type TestDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface TypingSessionResult {
  id: string;
  timestamp: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  errors: number;
  correctChars: number;
  incorrectChars: number;
  backspaces: number;
  totalKeystrokes: number;
  durationSeconds: number;
  testType: TestType;
  difficulty: TestDifficulty;
  wpmTimeline: { second: number; wpm: number; rawWpm: number; errors: number }[];
  xpEarned: number;
  isPersonalBest?: boolean;
}

export interface KeyStats {
  attempts: number;
  correct: number;
  errors: number;
  totalTimeMs: number; // For reaction time
}

export interface KeyboardHeatmapData {
  [key: string]: KeyStats;
}

export interface DailyMission {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  xpReward: number;
  completed: boolean;
  type: 'words' | 'wpm' | 'accuracy' | 'practice_time' | 'games_played' | 'test_count';
}

export interface DailyChallenge {
  dateKey: string;
  title: string;
  description: string;
  targetWpm: number;
  targetAccuracy: number;
  xpReward: number;
  completed: boolean;
  bestWpm: number;
  bestAccuracy: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'speed' | 'accuracy' | 'streak' | 'games' | 'volume' | 'mastery';
  tier: 'bronze' | 'silver' | 'gold' | 'diamond';
  target: number;
  current: number;
  unlocked: boolean;
  unlockedAt?: number;
  xpReward: number;
}

export interface GameScoreRecord {
  id: string;
  gameId: 'race' | 'zombie' | 'falling' | 'space' | 'rush' | 'boss' | 'ninja';
  timestamp: number;
  score: number;
  wpm: number;
  accuracy: number;
  level: number;
  details?: string;
}

export interface PracticeLesson {
  id: string;
  category: 'beginner' | 'homerow' | 'toprow' | 'bottomrow' | 'numbers' | 'punctuation' | 'symbols' | 'speed' | 'accuracy' | 'weakkeys';
  title: string;
  description: string;
  keysTrained: string[];
  targetAccuracy: number;
  targetWpm: number;
  content: string;
  completed?: boolean;
  bestWpm?: number;
  bestAccuracy?: number;
}

export interface KeyLevelProgress {
  levelNumber: number;
  completed: boolean;
  stars: number;
  bestWpm: number;
  bestAccuracy: number;
  lastPlayedAt: number;
}

export interface DailyTrainingPlanStep {
  id: string;
  title: string;
  durationMinutes: number;
  type: 'warmup' | 'weakkeys' | 'accuracy' | 'speed' | 'game';
  completed: boolean;
  targetDescription: string;
}

export interface AppStateData {
  profile: UserProfile;
  xp: number;
  level: number;
  streak: {
    current: number;
    longest: number;
    lastActiveDateKey: string;
    activeDays: string[]; // YYYY-MM-DD
  };
  todayStats: {
    dateKey: string;
    practiceSeconds: number;
    wordsTyped: number;
    testsCompleted: number;
    gamesPlayed: number;
    bestWpm: number;
    avgAccuracy: number;
  };
  keyboardStats: KeyboardHeatmapData;
  typingHistory: TypingSessionResult[];
  gameHistory: GameScoreRecord[];
  keyLevelsProgress?: Record<number, KeyLevelProgress>;
  achievements: Achievement[];
  dailyMissions: DailyMission[];
  dailyChallenge: DailyChallenge;
  personalRecords: {
    bestWpm: number;
    bestWpm15: number;
    bestWpm30: number;
    bestWpm60: number;
    bestWpm120: number;
    bestAccuracy: number;
    mostWordsSession: number;
    longestStreak: number;
    bestRaceRank: number;
    bestZombieScore: number;
    bestFallingScore: number;
    bestSpaceScore: number;
    bestRushScore: number;
    bestBossScore: number;
    bestNinjaScore: number;
  };
}
