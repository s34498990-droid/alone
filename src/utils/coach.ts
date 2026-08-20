import { AppStateData } from '../types';

export interface CoachInsight {
  type: 'praise' | 'warning' | 'tip' | 'action';
  title: string;
  message: string;
  actionText?: string;
  targetView?: string;
}

export function generateCoachInsights(state: AppStateData): CoachInsight[] {
  const insights: CoachInsight[] = [];
  const history = state.typingHistory;

  if (history.length === 0) {
    insights.push({
      type: 'tip',
      title: 'Welcome to Alone',
      message: 'Take your first typing test or placement assessment to establish your speed baseline.',
      actionText: 'Start Test',
      targetView: 'test'
    });
    return insights;
  }

  // 1. Weak Keys Analysis
  const errorEntries = Object.entries(state.keyboardStats)
    .filter(([_, stats]) => stats.attempts >= 10 && stats.errors > 0)
    .map(([key, stats]) => ({
      key,
      errorRate: stats.errors / stats.attempts,
      errors: stats.errors
    }))
    .sort((a, b) => b.errorRate - a.errorRate);

  if (errorEntries.length > 0 && errorEntries[0].errorRate > 0.12) {
    const worstKeys = errorEntries.slice(0, 3).map(e => e.key.toUpperCase()).join(', ');
    insights.push({
      type: 'action',
      title: `Weak Keys Detected: ${worstKeys}`,
      message: `Your error rate on [${worstKeys}] is high (${Math.round(errorEntries[0].errorRate * 100)}%). A 5-minute targeted drill will sharpen your muscle memory.`,
      actionText: 'Train Weak Keys',
      targetView: 'practice'
    });
  }

  // 2. Accuracy vs Speed balance
  const recentTests = history.slice(0, 5);
  const avgRecentAcc = recentTests.reduce((sum, t) => sum + t.accuracy, 0) / recentTests.length;
  const avgRecentWpm = recentTests.reduce((sum, t) => sum + t.wpm, 0) / recentTests.length;

  if (avgRecentAcc < 92) {
    insights.push({
      type: 'warning',
      title: 'Prioritize Accuracy Over Speed',
      message: `Your recent accuracy is ${Math.round(avgRecentAcc)}%. Speeding up with frequent mistakes slows you down overall. Slow down 10% and aim for 98% accuracy.`,
      actionText: 'Accuracy Practice',
      targetView: 'practice'
    });
  } else if (avgRecentAcc >= 97 && avgRecentWpm < 60) {
    insights.push({
      type: 'tip',
      title: 'High Precision! Ready to Accelerate',
      message: `Your accuracy is pristine at ${Math.round(avgRecentAcc)}%! You have solid muscle memory—push your fingers to burst faster in a 15-second sprint.`,
      actionText: 'Speed Sprint',
      targetView: 'test'
    });
  }

  // 3. Consistency
  const avgConsistency = recentTests.reduce((sum, t) => sum + t.consistency, 0) / recentTests.length;
  if (avgConsistency < 75 && recentTests.length >= 3) {
    insights.push({
      type: 'tip',
      title: 'Smooth Out Typing Rhythm',
      message: `Your pace fluctuates (Consistency ${Math.round(avgConsistency)}%). Aim for a metronome-like steady cadence rather than bursts and pauses.`,
      actionText: 'Practice Flow',
      targetView: 'practice'
    });
  }

  // 4. Streak & Daily Goal
  if (state.todayStats.practiceSeconds < state.profile.dailyGoalMinutes * 60) {
    const remainingMins = Math.ceil((state.profile.dailyGoalMinutes * 60 - state.todayStats.practiceSeconds) / 60);
    insights.push({
      type: 'action',
      title: 'Daily Goal In Progress',
      message: `You are ${remainingMins} minute(s) away from hitting today's ${state.profile.dailyGoalMinutes}-minute target. Keep the streak burning!`,
      actionText: 'Continue Training',
      targetView: 'test'
    });
  } else {
    insights.push({
      type: 'praise',
      title: 'Daily Goal Crushed! 🎉',
      message: `You completed your daily training goal for today (${Math.round(state.todayStats.practiceSeconds / 60)} mins typed). Great dedication!`,
      actionText: 'Play a Game',
      targetView: 'games'
    });
  }

  return insights;
}
