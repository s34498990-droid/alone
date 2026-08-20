import React from 'react';
import {
  Play,
  Flame,
  Zap,
  Target,
  Clock,
  BookOpen,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Gamepad2,
  CalendarCheck,
  Layers
} from 'lucide-react';
import { AppStateData } from '../types';
import { getXpProgressInLevel, getWpmRating } from '../utils/metrics';
import { generateCoachInsights } from '../utils/coach';
import { sound } from '../utils/sound';
import { ActiveTab } from './Navigation';

interface DashboardProps {
  state: AppStateData;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenTrainingPlan: () => void;
  onClaimMissionReward: (missionId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  state,
  setActiveTab,
  onOpenTrainingPlan,
  onClaimMissionReward
}) => {
  const xpInfo = getXpProgressInLevel(state.xp);
  const insights = generateCoachInsights(state);
  const bestWpm = state.personalRecords.bestWpm || 0;
  const rating = getWpmRating(bestWpm);

  // Compute average WPM and Accuracy
  const recentTests = state.typingHistory.slice(0, 10);
  const avgWpm = recentTests.length > 0
    ? Math.round(recentTests.reduce((sum, t) => sum + t.wpm, 0) / recentTests.length)
    : 0;
  const avgAccuracy = recentTests.length > 0
    ? Math.round(recentTests.reduce((sum, t) => sum + t.accuracy, 0) / recentTests.length)
    : 100;

  const totalWords = state.typingHistory.reduce((acc, h) => acc + Math.round(h.correctChars / 5), 0);
  const totalPracticeMinutes = Math.round(
    state.typingHistory.reduce((acc, h) => acc + h.durationSeconds, 0) / 60
  );

  const todayMinutes = Math.round(state.todayStats.practiceSeconds / 60);
  const todayGoalMinutes = state.profile.dailyGoalMinutes;
  const todayProgressPercent = Math.min(100, Math.round((todayMinutes / Math.max(1, todayGoalMinutes)) * 100));

  return (
    <div id="dashboard-view" className="space-y-6 pb-20 md:pb-8 max-w-6xl mx-auto">
      {/* Welcome Hero Section */}
      <div className="relative overflow-hidden rounded-xl bg-[#0a0a0a] border border-white/5 p-6 md:p-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.3em] font-semibold text-white/40">
                Typing Console
              </span>
              <span className="text-white/20">•</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                Focus & Precision
              </span>
            </div>
            <h1 className="font-editorial text-2xl md:text-3xl font-light text-white tracking-wide">
              Welcome back, {state.profile.name || 'Typist'}.
            </h1>
            <p className="text-xs md:text-sm text-white/50 max-w-xl leading-relaxed">
              Cultivate speed, eliminate weak key friction, and hone your typing rhythm with zero distractions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="dashboard-start-test-btn"
              onClick={() => {
                sound.playKeyClick();
                setActiveTab('test');
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black font-medium text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Begin Test</span>
            </button>
            <button
              id="dashboard-key-levels-btn"
              onClick={() => {
                sound.playKeyClick();
                setActiveTab('levels');
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/10 text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-white/80" />
              <span>Key Levels (1–28)</span>
            </button>
            <button
              id="dashboard-continue-training-btn"
              onClick={() => {
                sound.playKeyClick();
                onOpenTrainingPlan();
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-white/60" />
              <span>Training Plan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Core Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {/* Current WPM */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-white/40 text-[10px] uppercase tracking-wider">
            <span>Avg WPM</span>
            <Zap className="w-3.5 h-3.5 text-white/30" />
          </div>
          <div className="mt-2">
            <span className="font-editorial text-2xl font-light text-white">{avgWpm}</span>
            <span className="text-[10px] text-white/40 ml-1 font-mono">wpm</span>
          </div>
          <div className="mt-1 text-[10px] text-white/30 truncate">Last 10 tests</div>
        </div>

        {/* Personal Best */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-white/40 text-[10px] uppercase tracking-wider">
            <span>Best WPM</span>
            <Award className="w-3.5 h-3.5 text-white/30" />
          </div>
          <div className="mt-2">
            <span className="font-editorial text-2xl font-light text-white">{bestWpm}</span>
            <span className="text-[10px] text-white/40 ml-1 font-mono">wpm</span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-white/40 truncate">
            {rating.label}
          </div>
        </div>

        {/* Accuracy */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-white/40 text-[10px] uppercase tracking-wider">
            <span>Accuracy</span>
            <Target className="w-3.5 h-3.5 text-white/30" />
          </div>
          <div className="mt-2">
            <span className="font-editorial text-2xl font-light text-white">{avgAccuracy}%</span>
          </div>
          <div className="mt-1 text-[10px] text-white/30 truncate">Precision rate</div>
        </div>

        {/* Practice Time */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-white/40 text-[10px] uppercase tracking-wider">
            <span>Time</span>
            <Clock className="w-3.5 h-3.5 text-white/30" />
          </div>
          <div className="mt-2">
            <span className="font-editorial text-2xl font-light text-white">{totalPracticeMinutes}</span>
            <span className="text-[10px] text-white/40 ml-1 font-mono">min</span>
          </div>
          <div className="mt-1 text-[10px] text-white/30 truncate">Total trained</div>
        </div>

        {/* Words Typed */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-white/40 text-[10px] uppercase tracking-wider">
            <span>Words</span>
            <BookOpen className="w-3.5 h-3.5 text-white/30" />
          </div>
          <div className="mt-2">
            <span className="font-editorial text-2xl font-light text-white">{totalWords.toLocaleString()}</span>
          </div>
          <div className="mt-1 text-[10px] text-white/30 truncate">Correct words</div>
        </div>

        {/* Streak */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-white/40 text-[10px] uppercase tracking-wider">
            <span>Streak</span>
            <Flame className="w-3.5 h-3.5 text-amber-400/60" />
          </div>
          <div className="mt-2">
            <span className="font-editorial text-2xl font-light text-white">{state.streak.current}</span>
            <span className="text-[10px] text-white/40 ml-1 font-mono">days</span>
          </div>
          <div className="mt-1 text-[10px] text-white/30 truncate">Best: {state.streak.longest}d</div>
        </div>

        {/* Level */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-between col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-white/40 text-[10px] uppercase tracking-wider">
            <span>Level</span>
            <Sparkles className="w-3.5 h-3.5 text-white/30" />
          </div>
          <div className="mt-2">
            <span className="font-editorial text-2xl font-light text-white">{xpInfo.currentLevel}</span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-white/40 truncate">{state.xp} XP</div>
        </div>
      </div>

      {/* Main Row: Today's Progress + Daily Missions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Progress Card */}
        <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-white/80 flex items-center gap-2">
              <CalendarCheck className="w-3.5 h-3.5 text-white/40" />
              <span>Today's Log</span>
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/50 border border-white/5">
              Goal: {todayGoalMinutes}m
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-white/50">{todayMinutes} of {todayGoalMinutes} mins</span>
              <span className="font-mono text-white/80">{todayProgressPercent}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/60 rounded-full transition-all duration-500"
                style={{ width: `${todayProgressPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/5">
            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40">Words Today</span>
              <p className="font-editorial text-lg font-light text-white mt-0.5">{state.todayStats.wordsTyped}</p>
            </div>
            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40">Best Today</span>
              <p className="font-editorial text-lg font-light text-white mt-0.5">{state.todayStats.bestWpm} WPM</p>
            </div>
            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40">Tests Done</span>
              <p className="font-editorial text-lg font-light text-white mt-0.5">{state.todayStats.testsCompleted}</p>
            </div>
            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40">Arcade Games</span>
              <p className="font-editorial text-lg font-light text-white mt-0.5">{state.todayStats.gamesPlayed}</p>
            </div>
          </div>
        </div>

        {/* Daily Missions Card (2 cols on LG) */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-white/80 flex items-center gap-2">
              <Target className="w-3.5 h-3.5 text-white/40" />
              <span>Daily Objectives</span>
            </h2>
            <span className="text-[10px] font-mono text-white/40">Resets 00:00 UTC</span>
          </div>

          <div className="space-y-2.5">
            {state.dailyMissions.map(mission => {
              const percent = Math.min(100, Math.round((mission.current / mission.target) * 100));
              return (
                <div
                  key={mission.id}
                  id={`mission-card-${mission.id}`}
                  className={`p-3.5 rounded-lg border transition-all ${
                    mission.completed
                      ? 'bg-white/[0.02] border-white/10'
                      : 'bg-[#0d0d0d] border-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2.5">
                      {mission.completed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0" />
                      )}
                      <div>
                        <h3 className="text-xs font-medium text-white/90">{mission.title}</h3>
                        <p className="text-[11px] text-white/40">{mission.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/60 border border-white/5">
                        +{mission.xpReward} XP
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-white/40">
                      <span>{mission.current} / {mission.target} {mission.unit}</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          mission.completed ? 'bg-white' : 'bg-white/40'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Smart Coach & Quick Launch Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Typing Coach Insights */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-white/80 flex items-center gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-white/40" />
              <span>Coach Insights</span>
            </h2>
            <span className="text-[10px] font-mono text-white/40">Live Diagnostics</span>
          </div>

          <div className="space-y-2.5">
            {insights.map((insight, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-[#0d0d0d] border border-white/5 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  {insight.type === 'warning' ? (
                    <AlertCircle className="w-4 h-4 text-amber-400/80 shrink-0 mt-0.5" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-white/60 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className="text-xs font-medium text-white/90">{insight.title}</h3>
                    <p className="text-[11px] text-white/45 mt-0.5 leading-relaxed">{insight.message}</p>
                  </div>
                </div>

                {insight.actionText && (
                  <button
                    onClick={() => {
                      sound.playKeyClick();
                      if (insight.targetView) setActiveTab(insight.targetView as ActiveTab);
                    }}
                    className="shrink-0 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/5 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>{insight.actionText}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Quick Launch Cards */}
        <div className="space-y-2.5">
          <div
            id="quick-card-race"
            onClick={() => {
              sound.playKeyClick();
              setActiveTab('games');
            }}
            className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 hover:border-white/20 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-white/60">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-medium text-white group-hover:text-white transition-colors">
                    Arcade Games
                  </h3>
                  <p className="text-[11px] text-white/40">7 retro training games</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-white/30 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

          <div
            id="quick-card-heatmap"
            onClick={() => {
              sound.playKeyClick();
              setActiveTab('heatmap');
            }}
            className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 hover:border-white/20 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-white/60">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-medium text-white group-hover:text-white transition-colors">
                    Weak Key Heatmap
                  </h3>
                  <p className="text-[11px] text-white/40">Inspect key error rates</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-white/30 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

          <div
            id="quick-card-progress"
            onClick={() => {
              sound.playKeyClick();
              setActiveTab('progress');
            }}
            className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 hover:border-white/20 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-white/60">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-medium text-white group-hover:text-white transition-colors">
                    Speed Analytics
                  </h3>
                  <p className="text-[11px] text-white/40">WPM curves & session logs</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-white/30 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
