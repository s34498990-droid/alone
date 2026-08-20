// Standard Typing Metrics & Calculation Utilities

export function calculateWpm(correctChars: number, timeSeconds: number): number {
  if (timeSeconds <= 0) return 0;
  const minutes = timeSeconds / 60;
  const words = correctChars / 5;
  return Math.max(0, Math.round(words / minutes));
}

export function calculateRawWpm(totalChars: number, timeSeconds: number): number {
  if (timeSeconds <= 0) return 0;
  const minutes = timeSeconds / 60;
  const words = totalChars / 5;
  return Math.max(0, Math.round(words / minutes));
}

export function calculateAccuracy(correctChars: number, totalChars: number): number {
  if (totalChars <= 0) return 100;
  const raw = (correctChars / totalChars) * 100;
  return Math.min(100, Math.max(0, Math.round(raw * 10) / 10));
}

// Consistency calculation: standard deviation of rolling WPM sampled second-by-second
export function calculateConsistency(wpmTimeline: { wpm: number }[]): number {
  if (wpmTimeline.length < 3) return 100;
  const values = wpmTimeline.map(t => t.wpm);
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  if (mean <= 0) return 100;

  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  // Coefficient of variation inverted to percentage score (0-100)
  const cv = (stdDev / mean) * 100;
  const consistencyScore = Math.max(0, Math.min(100, Math.round(100 - cv * 1.5)));
  return consistencyScore;
}

// Performance combined rating score (0 - 100)
export function calculatePerformanceScore(wpm: number, accuracy: number, consistency: number): number {
  // Speed component (100 WPM = 50 pts)
  const speedPoints = Math.min(50, (wpm / 100) * 50);
  // Accuracy component (100% = 35 pts, steep drop below 90%)
  const accPoints = Math.max(0, (accuracy - 50) / 50 * 35);
  // Consistency component (15 pts)
  const constPoints = (consistency / 100) * 15;

  return Math.min(100, Math.max(0, Math.round(speedPoints + accPoints + constPoints)));
}

export function getWpmRating(wpm: number): { label: string; color: string; description: string } {
  if (wpm < 30) return { label: 'Beginner', color: 'text-zinc-400', description: 'Building initial finger dexterity and keyboard memory.' };
  if (wpm < 45) return { label: 'Developing', color: 'text-blue-400', description: 'Good progress. Developing rhythm and tactile confidence.' };
  if (wpm < 60) return { label: 'Good', color: 'text-emerald-400', description: 'Above average. Capable of fluid daily work productivity.' };
  if (wpm < 80) return { label: 'Fast', color: 'text-purple-400', description: 'Impressive velocity! Fast and nimble finger transitions.' };
  if (wpm < 100) return { label: 'Very Fast', color: 'text-amber-400', description: 'Pro-tier speed. High muscle memory and minimal eye-tracking.' };
  return { label: 'Typing Master', color: 'text-rose-400', description: 'Elite grandmaster status. Pure flow state velocity!' };
}

// Level & XP Formula: Level = Math.floor(Math.sqrt(XP / 50)) + 1
// XP required for Level L: 50 * (L - 1)^2
export function getLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 50)) + 1);
}

export const calculateLevelFromXp = getLevelFromXp;

export function getXpRequiredForLevel(level: number): number {
  return 50 * Math.pow(Math.max(0, level - 1), 2);
}

export function getXpProgressInLevel(xp: number): { currentLevel: number; currentXp: number; nextLevelXp: number; progressPercent: number; xpInThisLevel: number; xpNeededForNextLevel: number } {
  const currentLevel = getLevelFromXp(xp);
  const currentLevelStartXp = getXpRequiredForLevel(currentLevel);
  const nextLevelXp = getXpRequiredForLevel(currentLevel + 1);
  const xpInThisLevel = Math.max(0, xp - currentLevelStartXp);
  const xpNeededForNextLevel = Math.max(1, nextLevelXp - currentLevelStartXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpInThisLevel / xpNeededForNextLevel) * 100)));

  return {
    currentLevel,
    currentXp: xp,
    nextLevelXp,
    progressPercent,
    xpInThisLevel,
    xpNeededForNextLevel
  };
}
