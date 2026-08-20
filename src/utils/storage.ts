import { AppStateData, DailyChallenge, DailyMission, UserProfile } from '../types';
import { DEFAULT_ACHIEVEMENTS } from '../data/achievements';
import { getLevelFromXp } from './metrics';

const STORAGE_KEY = 'alone_typemaster_v1';

export function getTodayKey(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateDailyMissions(dateKey: string, userBestWpm: number = 40): DailyMission[] {
  const targetWpm = Math.max(35, Math.round(userBestWpm * 0.9));
  return [
    {
      id: `mission-words-${dateKey}`,
      dateKey,
      title: 'Type 400 Words',
      description: 'Accumulate 400 correctly typed words across tests, practice, or games.',
      target: 400,
      current: 0,
      unit: 'words',
      xpReward: 100,
      completed: false,
      type: 'words'
    },
    {
      id: `mission-wpm-${dateKey}`,
      dateKey,
      title: `Reach ${targetWpm} WPM`,
      description: `Hit at least ${targetWpm} WPM in any typing test.`,
      target: targetWpm,
      current: 0,
      unit: 'WPM',
      xpReward: 120,
      completed: false,
      type: 'wpm'
    },
    {
      id: `mission-acc-${dateKey}`,
      dateKey,
      title: 'Maintain 95% Accuracy',
      description: 'Complete a test with 95% or greater accuracy.',
      target: 95,
      current: 0,
      unit: '%',
      xpReward: 100,
      completed: false,
      type: 'accuracy'
    }
  ];
}

export function generateDailyChallenge(dateKey: string, userBestWpm: number = 45): DailyChallenge {
  // Deterministic daily challenge seed based on date
  const hash = dateKey.split('-').reduce((acc, part) => acc + parseInt(part, 10), 0);
  const targetSpeed = Math.max(40, Math.round(userBestWpm * 0.95) + (hash % 10));
  const targetAcc = 96 + (hash % 3);

  return {
    dateKey,
    title: `Apex Circuit: ${targetSpeed} WPM & ${targetAcc}% Accuracy`,
    description: `Daily mastery trial: finish a 60-second test hitting at least ${targetSpeed} WPM with ${targetAcc}% accuracy.`,
    targetWpm: targetSpeed,
    targetAccuracy: targetAcc,
    xpReward: 250,
    completed: false,
    bestWpm: 0,
    bestAccuracy: 0
  };
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Typing Master',
  avatar: '⚡',
  dailyGoalMinutes: 10,
  soundType: 'mechanical-blue',
  soundVolume: 0.6,
  soundEnabled: true,
  themeMode: 'dark',
  accentColor: 'cyan',
  fontSize: 'md',
  fontFamily: 'mono',
  smoothCursor: true,
  highlightErrors: true,
  showLiveWpm: true,
  showLiveAccuracy: true,
  autoStartTest: true,
  onboardingCompleted: false
};

export const INITIAL_STATE: AppStateData = {
  profile: DEFAULT_PROFILE,
  xp: 0,
  level: 1,
  streak: {
    current: 0,
    longest: 0,
    lastActiveDateKey: '',
    activeDays: []
  },
  todayStats: {
    dateKey: getTodayKey(),
    practiceSeconds: 0,
    wordsTyped: 0,
    testsCompleted: 0,
    gamesPlayed: 0,
    bestWpm: 0,
    avgAccuracy: 0
  },
  keyboardStats: {},
  typingHistory: [],
  gameHistory: [],
  keyLevelsProgress: {},
  achievements: DEFAULT_ACHIEVEMENTS,
  dailyMissions: generateDailyMissions(getTodayKey(), 40),
  dailyChallenge: generateDailyChallenge(getTodayKey(), 45),
  personalRecords: {
    bestWpm: 0,
    bestWpm15: 0,
    bestWpm30: 0,
    bestWpm60: 0,
    bestWpm120: 0,
    bestAccuracy: 0,
    mostWordsSession: 0,
    longestStreak: 0,
    bestRaceRank: 0,
    bestZombieScore: 0,
    bestFallingScore: 0,
    bestSpaceScore: 0,
    bestRushScore: 0,
    bestBossScore: 0,
    bestNinjaScore: 0
  }
};

export function loadStoredState(): AppStateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;

    const parsed = JSON.parse(raw);
    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    // Verify day transition
    let todayStats = parsed.todayStats;
    if (!todayStats || todayStats.dateKey !== today) {
      todayStats = {
        dateKey: today,
        practiceSeconds: 0,
        wordsTyped: 0,
        testsCompleted: 0,
        gamesPlayed: 0,
        bestWpm: 0,
        avgAccuracy: 0
      };
    }

    // Verify daily missions
    let dailyMissions = parsed.dailyMissions;
    if (!dailyMissions || dailyMissions.length === 0 || dailyMissions[0].dateKey !== today) {
      dailyMissions = generateDailyMissions(today, parsed.personalRecords?.bestWpm || 40);
    }

    // Verify daily challenge
    let dailyChallenge = parsed.dailyChallenge;
    if (!dailyChallenge || dailyChallenge.dateKey !== today) {
      dailyChallenge = generateDailyChallenge(today, parsed.personalRecords?.bestWpm || 45);
    }

    // Verify streak maintenance
    const streak = parsed.streak || { current: 0, longest: 0, lastActiveDateKey: '', activeDays: [] };
    if (streak.lastActiveDateKey && streak.lastActiveDateKey !== today && streak.lastActiveDateKey !== yesterday) {
      // Streak broken
      streak.current = 0;
    }

    // Merge achievements with default list to pick up any new ones
    const existingAchMap = new Map((parsed.achievements || []).map((a: any) => [a.id, a]));
    const mergedAchievements = DEFAULT_ACHIEVEMENTS.map(def => {
      const existing = existingAchMap.get(def.id) as any;
      if (existing) {
        return { ...def, ...existing };
      }
      return def;
    });

    const level = getLevelFromXp(parsed.xp || 0);

    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
      level,
      streak,
      todayStats,
      dailyMissions,
      dailyChallenge,
      achievements: mergedAchievements,
      personalRecords: { ...INITIAL_STATE.personalRecords, ...(parsed.personalRecords || {}) }
    };
  } catch (err) {
    console.error('Error loading state from localStorage:', err);
    return INITIAL_STATE;
  }
}

export function saveState(state: AppStateData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Error saving state to localStorage:', err);
  }
}

export const saveStoredState = saveState;

export function resetStoredState(): AppStateData {
  clearAllData();
  return INITIAL_STATE;
}

export function exportStateToJson(state: AppStateData): string {
  return JSON.stringify(state, null, 2);
}

export function importStateFromJson(jsonStr: string): AppStateData | null {
  return validateAndImportData(jsonStr);
}

export function exportDataAsJson(state: AppStateData): void {
  const jsonStr = JSON.stringify(state, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `alone-typing-backup-${getTodayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function validateAndImportData(jsonStr: string): AppStateData | null {
  try {
    const data = JSON.parse(jsonStr);
    if (!data || typeof data !== 'object') return null;
    if (typeof data.xp !== 'number') return null;
    return {
      ...INITIAL_STATE,
      ...data,
      profile: { ...DEFAULT_PROFILE, ...(data.profile || {}) }
    };
  } catch {
    return null;
  }
}

export function clearAllData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear storage:', e);
  }
}
