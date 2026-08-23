import React, { useState, useEffect } from 'react';
import {
  AppStateData,
  GameScoreRecord,
  PracticeLesson,
  TypingSessionResult,
  UserProfile
} from './types';
import {
  loadStoredState,
  saveStoredState,
  resetStoredState,
  exportStateToJson,
  importStateFromJson
} from './utils/storage';
import { evaluateAchievements } from './data/achievements';
import { calculateLevelFromXp } from './utils/metrics';
import { sound } from './utils/sound';

import { Navigation, ActiveTab } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { TypingTest } from './components/TypingTest';
import { SelectKeysView } from './components/SelectKeysView';
import { TestResultsModal } from './components/TestResultsModal';
import { PracticeMode } from './components/PracticeMode';
import { KeyLevelsView } from './components/KeyLevelsView';
import { FingerTrainer } from './components/FingerTrainer';
import { KeyboardHeatmap } from './components/KeyboardHeatmap';
import { GameCenter } from './components/games/GameCenter';
import { ProgressAnalytics } from './components/ProgressAnalytics';
import { AchievementsView } from './components/AchievementsView';
import { DailyChallengeView } from './components/DailyChallengeView';
import { SettingsView } from './components/SettingsView';
import { OnboardingModal } from './components/OnboardingModal';

export default function App() {
  const [state, setState] = useState<AppStateData>(() => loadStoredState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('test');
  const [completedSession, setCompletedSession] = useState<TypingSessionResult | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => !state.profile.onboardingCompleted);

  // Synchronize audio engine settings on load
  useEffect(() => {
    sound.setEnabled(state.profile.soundEnabled);
    sound.setVolume(state.profile.soundVolume);
    sound.setSoundType(state.profile.soundType);
  }, [state.profile.soundEnabled, state.profile.soundVolume, state.profile.soundType]);

  // Central state updater with automatic persistence & achievements evaluation
  const updateState = (updater: (prev: AppStateData) => AppStateData) => {
    setState(prev => {
      const next = updater(prev);

      // Evaluate achievements
      const { updatedAchievements, newUnlocks } = evaluateAchievements(next);
      const finalState: AppStateData = {
        ...next,
        achievements: updatedAchievements
      };

      if (newUnlocks.length > 0) {
        sound.playLevelUp();
      }

      saveStoredState(finalState);
      return finalState;
    });
  };

  // Typing Test Completion Handler
  const handleTestComplete = (session: TypingSessionResult) => {
    updateState(prev => {
      const xpEarned = session.xpEarned;
      const nextXp = prev.xp + xpEarned;
      const nextLevel = calculateLevelFromXp(nextXp);

      // Update today stats
      const wordCount = Math.round(session.correctChars / 5);
      const todayWords = prev.todayStats.wordsTyped + wordCount;
      const todaySeconds = prev.todayStats.practiceSeconds + session.durationSeconds;
      const todayTests = prev.todayStats.testsCompleted + 1;
      const bestWpm = Math.max(prev.todayStats.bestWpm, session.wpm);
      const avgAccuracy = Math.round((prev.todayStats.avgAccuracy + session.accuracy) / (prev.todayStats.testsCompleted > 0 ? 2 : 1));

      // Update PRs
      const nextPr = { ...prev.personalRecords };
      if (session.durationSeconds === 15 && session.wpm > nextPr.bestWpm15) nextPr.bestWpm15 = session.wpm;
      if (session.durationSeconds === 30 && session.wpm > nextPr.bestWpm30) nextPr.bestWpm30 = session.wpm;
      if (session.durationSeconds === 60 && session.wpm > nextPr.bestWpm60) nextPr.bestWpm60 = session.wpm;
      if (session.durationSeconds === 120 && session.wpm > nextPr.bestWpm120) nextPr.bestWpm120 = session.wpm;
      if (session.wpm > nextPr.bestWpm) nextPr.bestWpm = session.wpm;
      if (session.accuracy > nextPr.bestAccuracy) nextPr.bestAccuracy = session.accuracy;
      if (wordCount > nextPr.mostWordsSession) nextPr.mostWordsSession = wordCount;

      // Update daily challenge if matches
      const nextChallenge = { ...prev.dailyChallenge };
      if (session.wpm >= nextChallenge.targetWpm && session.accuracy >= nextChallenge.targetAccuracy) {
        nextChallenge.completed = true;
      }

      return {
        ...prev,
        xp: nextXp,
        level: nextLevel,
        typingHistory: [...prev.typingHistory, session],
        personalRecords: nextPr,
        todayStats: {
          ...prev.todayStats,
          wordsTyped: todayWords,
          practiceSeconds: todaySeconds,
          testsCompleted: todayTests,
          bestWpm,
          avgAccuracy
        },
        dailyChallenge: nextChallenge
      };
    });

    setCompletedSession(session);
  };

  // Game Score Record Handler
  const handleRecordGameScore = (record: GameScoreRecord, xpEarned: number) => {
    updateState(prev => {
      const nextXp = prev.xp + xpEarned;
      const nextLevel = calculateLevelFromXp(nextXp);

      const nextPr = { ...prev.personalRecords };
      if (record.gameId === 'race' && record.level === 3) nextPr.bestRaceRank = 1;
      if (record.gameId === 'zombie' && record.score > nextPr.bestZombieScore) nextPr.bestZombieScore = record.score;
      if (record.gameId === 'falling' && record.score > nextPr.bestFallingScore) nextPr.bestFallingScore = record.score;
      if (record.gameId === 'space' && record.score > nextPr.bestSpaceScore) nextPr.bestSpaceScore = record.score;
      if (record.gameId === 'rush' && record.score > nextPr.bestRushScore) nextPr.bestRushScore = record.score;
      if (record.gameId === 'boss' && record.score > nextPr.bestBossScore) nextPr.bestBossScore = record.score;
      if (record.gameId === 'ninja' && record.score > nextPr.bestNinjaScore) nextPr.bestNinjaScore = record.score;

      return {
        ...prev,
        xp: nextXp,
        level: nextLevel,
        gameHistory: [...prev.gameHistory, record],
        personalRecords: nextPr,
        todayStats: {
          ...prev.todayStats,
          gamesPlayed: prev.todayStats.gamesPlayed + 1
        }
      };
    });
  };

  // Lesson Complete Handler
  const handleLessonComplete = (lesson: PracticeLesson, xpEarned: number) => {
    updateState(prev => {
      const nextXp = prev.xp + xpEarned;
      const nextLevel = calculateLevelFromXp(nextXp);

      return {
        ...prev,
        xp: nextXp,
        level: nextLevel,
        todayStats: {
          ...prev.todayStats,
          testsCompleted: prev.todayStats.testsCompleted + 1
        }
      };
    });
  };

  // Key Level Complete Handler
  const handleKeyLevelComplete = (
    levelNumber: number,
    stars: number,
    wpm: number,
    accuracy: number,
    xpReward: number
  ) => {
    updateState(prev => {
      const nextXp = prev.xp + xpReward;
      const nextLevel = calculateLevelFromXp(nextXp);
      const existing = prev.keyLevelsProgress?.[levelNumber];
      const nextStars = Math.max(existing?.stars || 0, stars);
      const nextBestWpm = Math.max(existing?.bestWpm || 0, wpm);
      const nextBestAcc = Math.max(existing?.bestAccuracy || 0, accuracy);

      const nextLevelsProgress = {
        ...(prev.keyLevelsProgress || {}),
        [levelNumber]: {
          levelNumber,
          completed: true,
          stars: nextStars,
          bestWpm: nextBestWpm,
          bestAccuracy: nextBestAcc,
          lastPlayedAt: Date.now()
        }
      };

      return {
        ...prev,
        xp: nextXp,
        level: nextLevel,
        keyLevelsProgress: nextLevelsProgress,
        todayStats: {
          ...prev.todayStats,
          testsCompleted: prev.todayStats.testsCompleted + 1
        }
      };
    });
  };

  // Weak Keys Training trigger
  const handleTrainWeakKeys = (weakKeys: string[]) => {
    setActiveTab('practice');
  };

  // Profile Update
  const handleUpdateProfile = (profileUpdate: Partial<UserProfile>) => {
    updateState(prev => ({
      ...prev,
      profile: { ...prev.profile, ...profileUpdate }
    }));
  };

  // Delete Session
  const handleDeleteSession = (sessionId: string) => {
    updateState(prev => ({
      ...prev,
      typingHistory: prev.typingHistory.filter(s => s.id !== sessionId)
    }));
  };

  // Reset All
  const handleResetAll = () => {
    const fresh = resetStoredState();
    setState(fresh);
    sound.playError();
  };

  // Export / Import
  const handleExportData = () => {
    const jsonStr = exportStateToJson(state);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alone-typing-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (jsonData: string): boolean => {
    const imported = importStateFromJson(jsonData);
    if (imported) {
      setState(imported);
      saveStoredState(imported);
      return true;
    }
    return false;
  };

  // Onboarding completion
  const handleOnboardingComplete = (name: string, targetWpm: number) => {
    updateState(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        name,
        placementWpm: targetWpm,
        onboardingCompleted: true
      }
    }));
    setShowOnboarding(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#d1d1d1] flex flex-col md:flex-row selection:bg-white/20 selection:text-white relative overflow-x-hidden">
      {/* Background Dotted Grid & Ambient Glow */}
      <div className="fixed inset-0 bg-sophisticated-grid opacity-[0.035] pointer-events-none z-0" />
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.015] rounded-full blur-[140px] pointer-events-none z-0" />

      {/* Navigation Sidebar / Mobile Nav */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onTabChange={setActiveTab}
        state={state}
        profile={state.profile}
        dailyStreak={state.streak?.current || 1}
        soundEnabled={state.profile.soundEnabled}
        onToggleSound={() => {
          const next = !state.profile.soundEnabled;
          handleUpdateProfile({ soundEnabled: next });
          sound.setEnabled(next);
          if (next) sound.playKeyClick();
        }}
        onUpdateState={updateState}
      />

      {/* Main App Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 relative z-10">
        {(activeTab === 'dashboard' || activeTab === 'test') && (
          <div className="space-y-6">
            <Dashboard
              state={state}
              setActiveTab={setActiveTab}
              onOpenTrainingPlan={() => setActiveTab('practice')}
              onClaimMissionReward={(missionId) => {
                updateState(prev => ({
                  ...prev,
                  xp: prev.xp + 50
                }));
              }}
            />
            <TypingTest
              state={state}
              onRecordSession={handleTestComplete}
              onUpdateKeyStats={(key, isCorrect, timeMs) => {
                updateState(prev => {
                  const lower = key.toLowerCase();
                  const current = prev.keyboardStats[lower] || {
                    key: lower,
                    attempts: 0,
                    correct: 0,
                    errors: 0,
                    totalTimeMs: 0
                  };
                  return {
                    ...prev,
                    keyboardStats: {
                      ...prev.keyboardStats,
                      [lower]: {
                        ...current,
                        attempts: current.attempts + 1,
                        correct: current.correct + (isCorrect ? 1 : 0),
                        errors: current.errors + (isCorrect ? 0 : 1),
                        totalTimeMs: current.totalTimeMs + timeMs
                      }
                    }
                  };
                });
              }}
            />
          </div>
        )}

        {activeTab === 'select-keys' && (
          <SelectKeysView
            state={state}
            onUpdateKeyStats={(key, isCorrect, timeMs) => {
              if (!key) return;
              updateState(prev => {
                const lower = String(key).toLowerCase();
                const current = prev.keyboardStats[lower] || {
                  key: lower,
                  attempts: 0,
                  correct: 0,
                  errors: 0,
                  totalTimeMs: 0
                };
                return {
                  ...prev,
                  keyboardStats: {
                    ...prev.keyboardStats,
                    [lower]: {
                      ...current,
                      attempts: current.attempts + 1,
                      correct: current.correct + (isCorrect ? 1 : 0),
                      errors: current.errors + (isCorrect ? 0 : 1),
                      totalTimeMs: current.totalTimeMs + timeMs
                    }
                  }
                };
              });
            }}
            onCompleteDrill={(wpm, accuracy, xp) => {
              updateState(prev => {
                const nextXp = prev.xp + xp;
                const nextLevel = calculateLevelFromXp(nextXp);
                return {
                  ...prev,
                  xp: nextXp,
                  level: nextLevel,
                  todayStats: {
                    ...prev.todayStats,
                    testsCompleted: prev.todayStats.testsCompleted + 1,
                    bestWpm: Math.max(prev.todayStats.bestWpm, wpm)
                  }
                };
              });
            }}
          />
        )}

        {activeTab === 'levels' && (
          <KeyLevelsView
            state={state}
            onLevelComplete={handleKeyLevelComplete}
            onUpdateKeyStats={(key, isCorrect, timeMs) => {
              updateState(prev => {
                const lower = key.toLowerCase();
                const current = prev.keyboardStats[lower] || {
                  key: lower,
                  attempts: 0,
                  correct: 0,
                  errors: 0,
                  totalTimeMs: 0
                };
                return {
                  ...prev,
                  keyboardStats: {
                    ...prev.keyboardStats,
                    [lower]: {
                      ...current,
                      attempts: current.attempts + 1,
                      correct: current.correct + (isCorrect ? 1 : 0),
                      errors: current.errors + (isCorrect ? 0 : 1),
                      totalTimeMs: current.totalTimeMs + timeMs
                    }
                  }
                };
              });
            }}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeMode
            state={state}
            onLessonComplete={handleLessonComplete}
            onNavigate={setActiveTab}
            onUpdateKeyStats={(key, isCorrect, timeMs) => {
              updateState(prev => {
                const lower = key.toLowerCase();
                const current = prev.keyboardStats[lower] || {
                  key: lower,
                  attempts: 0,
                  correct: 0,
                  errors: 0,
                  totalTimeMs: 0
                };
                return {
                  ...prev,
                  keyboardStats: {
                    ...prev.keyboardStats,
                    [lower]: {
                      ...current,
                      attempts: current.attempts + 1,
                      correct: current.correct + (isCorrect ? 1 : 0),
                      errors: current.errors + (isCorrect ? 0 : 1),
                      totalTimeMs: current.totalTimeMs + timeMs
                    }
                  }
                };
              });
            }}
          />
        )}

        {activeTab === 'heatmap' && (
          <KeyboardHeatmap
            state={state}
            onTrainWeakKeys={handleTrainWeakKeys}
          />
        )}

        {activeTab === 'fingers' && (
          <FingerTrainer />
        )}

        {activeTab === 'games' && (
          <GameCenter
            state={state}
            onRecordGameScore={handleRecordGameScore}
          />
        )}

        {(activeTab === 'analytics' || activeTab === 'progress') && (
          <ProgressAnalytics
            state={state}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsView
            state={state}
          />
        )}

        {(activeTab === 'challenge' || activeTab === 'daily-challenge') && (
          <DailyChallengeView
            state={state}
            onStartChallengeTest={() => setActiveTab('test')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            onUpdateProfile={handleUpdateProfile}
            onExportData={handleExportData}
            onImportData={handleImportData}
            onResetAllData={handleResetAll}
          />
        )}
      </main>

      {/* First-time Onboarding Modal */}
      {showOnboarding && (
        <OnboardingModal
          onComplete={handleOnboardingComplete}
        />
      )}
    </div>
  );
}
