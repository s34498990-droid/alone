import { Achievement, AppStateData } from '../types';

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-test',
    title: 'First Keystrokes',
    description: 'Complete your first typing test.',
    icon: 'Flag',
    category: 'speed',
    tier: 'bronze',
    target: 1,
    current: 0,
    unlocked: false,
    xpReward: 50
  },
  {
    id: 'speed-50',
    title: 'Velocity Spark',
    description: 'Reach a typing speed of 50 WPM in any test.',
    icon: 'Zap',
    category: 'speed',
    tier: 'bronze',
    target: 50,
    current: 0,
    unlocked: false,
    xpReward: 100
  },
  {
    id: 'speed-75',
    title: 'Turbo Typist',
    description: 'Reach a typing speed of 75 WPM in any test.',
    icon: 'Flame',
    category: 'speed',
    tier: 'silver',
    target: 75,
    current: 0,
    unlocked: false,
    xpReward: 200
  },
  {
    id: 'speed-100',
    title: 'Typing Master',
    description: 'Break the sound barrier: reach 100 WPM.',
    icon: 'Crown',
    category: 'speed',
    tier: 'gold',
    target: 100,
    current: 0,
    unlocked: false,
    xpReward: 500
  },
  {
    id: 'speed-120',
    title: 'Supersonic Legend',
    description: 'Achieve an elite 120+ WPM typing speed.',
    icon: 'Sparkles',
    category: 'speed',
    tier: 'diamond',
    target: 120,
    current: 0,
    unlocked: false,
    xpReward: 1000
  },
  {
    id: 'acc-95',
    title: 'Sharp Shooter',
    description: 'Finish a typing test with 95% or higher accuracy.',
    icon: 'Target',
    category: 'accuracy',
    tier: 'bronze',
    target: 95,
    current: 0,
    unlocked: false,
    xpReward: 75
  },
  {
    id: 'acc-99',
    title: 'Impeccable Precision',
    description: 'Finish a typing test with 99% or 100% accuracy.',
    icon: 'Crosshair',
    category: 'accuracy',
    tier: 'silver',
    target: 99,
    current: 0,
    unlocked: false,
    xpReward: 250
  },
  {
    id: 'streak-3',
    title: 'Habit Forming',
    description: 'Maintain a 3-day typing practice streak.',
    icon: 'Flame',
    category: 'streak',
    tier: 'bronze',
    target: 3,
    current: 0,
    unlocked: false,
    xpReward: 100
  },
  {
    id: 'streak-7',
    title: 'Weekly Warrior',
    description: 'Maintain a 7-day typing practice streak.',
    icon: 'Calendar',
    category: 'streak',
    tier: 'silver',
    target: 7,
    current: 0,
    unlocked: false,
    xpReward: 300
  },
  {
    id: 'streak-30',
    title: 'Unstoppable Momentum',
    description: 'Maintain a 30-day typing practice streak.',
    icon: 'ShieldCheck',
    category: 'streak',
    tier: 'gold',
    target: 30,
    current: 0,
    unlocked: false,
    xpReward: 1000
  },
  {
    id: 'words-1000',
    title: 'Novelist in Training',
    description: 'Type a total of 1,000 words across all modes.',
    icon: 'BookOpen',
    category: 'volume',
    tier: 'bronze',
    target: 1000,
    current: 0,
    unlocked: false,
    xpReward: 100
  },
  {
    id: 'words-10000',
    title: 'Keystroke Marathoner',
    description: 'Type a total of 10,000 words.',
    icon: 'Layers',
    category: 'volume',
    tier: 'silver',
    target: 10000,
    current: 0,
    unlocked: false,
    xpReward: 500
  },
  {
    id: 'words-50000',
    title: 'Grand Lexicon',
    description: 'Type a total of 50,000 words.',
    icon: 'Award',
    category: 'volume',
    tier: 'gold',
    target: 50000,
    current: 0,
    unlocked: false,
    xpReward: 1500
  },
  {
    id: 'win-races',
    title: 'Apex Driver',
    description: 'Win 5 Typing Races in 1st place.',
    icon: 'Trophy',
    category: 'games',
    tier: 'silver',
    target: 5,
    current: 0,
    unlocked: false,
    xpReward: 200
  },
  {
    id: 'zombie-slayer',
    title: 'Undead Eraser',
    description: 'Destroy 50 zombies in Zombie Attack mode.',
    icon: 'Skull',
    category: 'games',
    tier: 'silver',
    target: 50,
    current: 0,
    unlocked: false,
    xpReward: 250
  },
  {
    id: 'space-destroyer',
    title: 'Star Commander',
    description: 'Destroy 50 enemy ships in Space Shooter.',
    icon: 'Rocket',
    category: 'games',
    tier: 'silver',
    target: 50,
    current: 0,
    unlocked: false,
    xpReward: 250
  },
  {
    id: 'boss-defeated',
    title: 'Titan Slayer',
    description: 'Defeat the Boss in Boss Battle mode.',
    icon: 'Sword',
    category: 'games',
    tier: 'gold',
    target: 1,
    current: 0,
    unlocked: false,
    xpReward: 350
  },
  {
    id: 'ninja-reflex',
    title: 'Shadow Reflexes',
    description: 'Score 1,000+ points in Keyboard Ninja.',
    icon: 'Eye',
    category: 'games',
    tier: 'silver',
    target: 1000,
    current: 0,
    unlocked: false,
    xpReward: 200
  },
  {
    id: 'falling-survivor',
    title: 'Sky Shield',
    description: 'Reach Level 5 in Falling Words mode.',
    icon: 'Shield',
    category: 'games',
    tier: 'silver',
    target: 5,
    current: 0,
    unlocked: false,
    xpReward: 200
  },
  {
    id: 'level-5',
    title: 'Rising Talent',
    description: 'Reach Level 5.',
    icon: 'Medal',
    category: 'mastery',
    tier: 'bronze',
    target: 5,
    current: 1,
    unlocked: false,
    xpReward: 150
  },
  {
    id: 'level-10',
    title: 'Key Veteran',
    description: 'Reach Level 10.',
    icon: 'Compass',
    category: 'mastery',
    tier: 'silver',
    target: 10,
    current: 1,
    unlocked: false,
    xpReward: 400
  },
  {
    id: 'level-25',
    title: 'Keyboard Grandmaster',
    description: 'Reach Level 25.',
    icon: 'Gem',
    category: 'mastery',
    tier: 'diamond',
    target: 25,
    current: 1,
    unlocked: false,
    xpReward: 1500
  }
];

export function checkAchievements(state: AppStateData): { updatedAchievements: Achievement[]; newlyUnlocked: Achievement[] } {
  const newlyUnlocked: Achievement[] = [];
  const totalWords = state.typingHistory.reduce((acc, h) => acc + Math.round(h.correctChars / 5), 0);
  const bestWpm = state.personalRecords.bestWpm;
  const bestAccuracy = state.personalRecords.bestAccuracy;
  const currentStreak = state.streak.current;
  const testCount = state.typingHistory.length;
  const level = state.level;

  // Count game specific achievements
  const raceWins = state.gameHistory.filter(g => g.gameId === 'race' && g.details?.includes('1st')).length;
  const zombieScore = state.personalRecords.bestZombieScore;
  const spaceScore = state.personalRecords.bestSpaceScore;
  const bossDefeats = state.gameHistory.filter(g => g.gameId === 'boss' && g.score >= 100).length;
  const ninjaScore = state.personalRecords.bestNinjaScore;
  const fallingMaxLevel = Math.max(...state.gameHistory.filter(g => g.gameId === 'falling').map(g => g.level), 0);

  const updated = state.achievements.map(ach => {
    let current = ach.current;
    if (ach.id === 'first-test') current = testCount;
    else if (ach.id === 'speed-50') current = bestWpm;
    else if (ach.id === 'speed-75') current = bestWpm;
    else if (ach.id === 'speed-100') current = bestWpm;
    else if (ach.id === 'speed-120') current = bestWpm;
    else if (ach.id === 'acc-95') current = bestAccuracy;
    else if (ach.id === 'acc-99') current = bestAccuracy;
    else if (ach.id === 'streak-3') current = currentStreak;
    else if (ach.id === 'streak-7') current = currentStreak;
    else if (ach.id === 'streak-30') current = currentStreak;
    else if (ach.id === 'words-1000') current = totalWords;
    else if (ach.id === 'words-10000') current = totalWords;
    else if (ach.id === 'words-50000') current = totalWords;
    else if (ach.id === 'win-races') current = raceWins;
    else if (ach.id === 'zombie-slayer') current = zombieScore;
    else if (ach.id === 'space-destroyer') current = spaceScore;
    else if (ach.id === 'boss-defeated') current = bossDefeats;
    else if (ach.id === 'ninja-reflex') current = ninjaScore;
    else if (ach.id === 'falling-survivor') current = fallingMaxLevel;
    else if (ach.id === 'level-5') current = level;
    else if (ach.id === 'level-10') current = level;
    else if (ach.id === 'level-25') current = level;

    const isNowUnlocked = current >= ach.target;
    if (!ach.unlocked && isNowUnlocked) {
      newlyUnlocked.push({ ...ach, current, unlocked: true, unlockedAt: Date.now() });
      return { ...ach, current, unlocked: true, unlockedAt: Date.now() };
    }
    return { ...ach, current };
  });

  return { updatedAchievements: updated, newlyUnlocked };
}

export function evaluateAchievements(state: AppStateData): { updatedAchievements: Achievement[]; newUnlocks: Achievement[] } {
  const res = checkAchievements(state);
  return {
    updatedAchievements: res.updatedAchievements,
    newUnlocks: res.newlyUnlocked
  };
}
