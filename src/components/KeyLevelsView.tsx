import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Layers,
  Star,
  Play,
  RotateCcw,
  CheckCircle2,
  Lock,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Hand,
  Award,
  Zap,
  Target,
  ShieldCheck,
  ChevronRight,
  Filter
} from 'lucide-react';
import { AppStateData, KeyLevelProgress } from '../types';
import { KEY_LEVELS, KeyLevel, calculateLevelStars } from '../data/keyLevels';
import { calculateAccuracy, calculateWpm } from '../utils/metrics';
import { sound } from '../utils/sound';
import { FingerTrainer } from './FingerTrainer';

interface KeyLevelsViewProps {
  state: AppStateData;
  onLevelComplete?: (levelNumber: number, stars: number, wpm: number, accuracy: number, xpReward: number) => void;
  onUpdateKeyStats?: (key: string, isCorrect: boolean, timeMs: number) => void;
}

export const KeyLevelsView: React.FC<KeyLevelsViewProps> = ({
  state,
  onLevelComplete,
  onUpdateKeyStats
}) => {
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [activeLevel, setActiveLevel] = useState<KeyLevel | null>(null);

  // Active level run state
  const [typedText, setTypedText] = useState<string>('');
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [showFingerGuide, setShowFingerGuide] = useState<boolean>(true);
  const [earnedStars, setEarnedStars] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastKeyTimeRef = useRef<number>(Date.now());

  const progressData: Record<number, KeyLevelProgress> = state.keyLevelsProgress || {};

  // Calculate overall stats
  const completedLevelsCount = Object.values(progressData).filter(p => p.completed).length;
  const totalStarsEarned = Object.values(progressData).reduce((acc, p) => acc + (p.stars || 0), 0);
  const maxPossibleStars = KEY_LEVELS.length * 3;

  const tiers = [
    { id: 'all', label: 'All Levels (1–28)' },
    { id: 'homerow', label: '1. Home Row (Lv 1–6)' },
    { id: 'toprow', label: '2. Top Row (Lv 7–12)' },
    { id: 'bottomrow', label: '3. Bottom Row (Lv 13–18)' },
    { id: 'shift', label: '4. Shift & Caps (Lv 19–20)' },
    { id: 'numbers', label: '5. Numbers (Lv 21–23)' },
    { id: 'symbols', label: '6. Symbols & Code (Lv 24–26)' },
    { id: 'mastery', label: '7. Grandmaster (Lv 27–28)' }
  ];

  const filteredLevels = selectedTier === 'all'
    ? KEY_LEVELS
    : KEY_LEVELS.filter(l => l.tier === selectedTier);

  const startLevel = (level: KeyLevel) => {
    setActiveLevel(level);
    setTypedText('');
    setIsStarted(false);
    setIsCompleted(false);
    setElapsedSeconds(0);
    setEarnedStars(0);
    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const finishLevel = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!activeLevel) return;

    setIsCompleted(true);
    setIsStarted(false);

    let correctChars = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === activeLevel.content[i]) correctChars++;
    }

    const duration = Math.max(1, elapsedSeconds);
    const finalWpm = calculateWpm(correctChars, duration);
    const finalAcc = calculateAccuracy(correctChars, typedText.length);
    const stars = calculateLevelStars(finalWpm, finalAcc, activeLevel);
    setEarnedStars(stars);

    if (stars > 0) {
      sound.playSuccess();
    } else {
      sound.playError();
    }

    const xpEarned = stars > 0 ? activeLevel.xpReward + (stars * 25) : 25;

    if (onLevelComplete) {
      onLevelComplete(activeLevel.levelNumber, stars, finalWpm, finalAcc, xpEarned);
    }
  }, [activeLevel, typedText, elapsedSeconds, onLevelComplete]);

  // Timer Tick
  useEffect(() => {
    if (isStarted && !isCompleted) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isCompleted]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isCompleted || !activeLevel) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      startLevel(activeLevel);
      return;
    }

    if (e.key === 'Backspace') {
      sound.playKeyClick();
      return;
    }

    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;

    const now = Date.now();
    const timeDelta = now - lastKeyTimeRef.current;
    lastKeyTimeRef.current = now;

    if (!isStarted) {
      setIsStarted(true);
    }

    const nextIndex = typedText.length;
    const expectedChar = activeLevel.content[nextIndex];
    const isCorrect = e.key === expectedChar;

    if (isCorrect) sound.playKeyClick();
    else sound.playError();

    if (onUpdateKeyStats) {
      onUpdateKeyStats(expectedChar || e.key, isCorrect, timeDelta);
    }

    if (nextIndex + 1 >= activeLevel.content.length) {
      setTimeout(() => finishLevel(), 10);
    }
  };

  const nextPromptChar = activeLevel ? activeLevel.content[typedText.length] || '' : '';

  // Live level stats
  let correctCount = 0;
  let errorCount = 0;
  if (activeLevel) {
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === activeLevel.content[i]) correctCount++;
      else errorCount++;
    }
  }
  const liveAcc = calculateAccuracy(correctCount, typedText.length);
  const liveSpeed = calculateWpm(correctCount, Math.max(1, elapsedSeconds));

  const handleNextLevel = () => {
    if (!activeLevel) return;
    const nextIdx = KEY_LEVELS.findIndex(l => l.levelNumber === activeLevel.levelNumber + 1);
    if (nextIdx !== -1) {
      startLevel(KEY_LEVELS[nextIdx]);
    } else {
      setActiveLevel(null);
    }
  };

  return (
    <div id="key-levels-container" className="space-y-6 pb-20 md:pb-8">
      {/* Level Hub Navigation */}
      {!activeLevel && (
        <>
          {/* Header & Overview Stats */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
                <Layers className="w-3 h-3 text-white/50" />
                <span>Keyboard Progression System</span>
              </div>
              <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Key Mastery Levels</h1>
              <p className="text-xs text-white/40 mt-1 max-w-xl">
                A structured 28-level curriculum introducing distinct keyboard keys level by level—from tactile home row anchor keys to full numeric and coding syntax.
              </p>
            </div>

            {/* Stars & Progress Summary Badges */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center min-w-[90px]">
                <div className="flex items-center justify-center gap-1 text-amber-400 text-xs font-mono">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{totalStarsEarned} / {maxPossibleStars}</span>
                </div>
                <span className="text-[9px] uppercase tracking-wider text-white/40 font-mono block mt-0.5">Stars Earned</span>
              </div>

              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center min-w-[90px]">
                <div className="font-editorial text-lg font-light text-white font-mono">
                  {completedLevelsCount} / {KEY_LEVELS.length}
                </div>
                <span className="text-[9px] uppercase tracking-wider text-white/40 font-mono block mt-0.5">Completed</span>
              </div>
            </div>
          </div>

          {/* Tier Selection Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
            {tiers.map(tier => (
              <button
                key={tier.id}
                id={`tier-tab-${tier.id}`}
                onClick={() => {
                  sound.playKeyClick();
                  setSelectedTier(tier.id);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  selectedTier === tier.id
                    ? 'bg-white text-black font-semibold'
                    : 'bg-[#0a0a0a] border border-white/5 text-white/40 hover:text-white/80'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>

          {/* Levels Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLevels.map((lvl) => {
              const progress = progressData[lvl.levelNumber];
              const isCompleted = progress?.completed;
              const stars = progress?.stars || 0;

              return (
                <div
                  key={lvl.levelNumber}
                  id={`key-level-card-${lvl.levelNumber}`}
                  className={`p-5 rounded-xl bg-[#0a0a0a] border transition-all flex flex-col justify-between space-y-4 relative ${
                    isCompleted
                      ? 'border-white/20 bg-[#0d0d0d]'
                      : 'border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Header with Level Number and Star Badges */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded bg-white/5 border border-white/5 text-white/70">
                        Level {lvl.levelNumber} • {lvl.tierName}
                      </span>

                      {/* Stars */}
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-3.5 h-3.5 ${
                              starIdx <= stars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-white/10'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-editorial text-xl font-light text-white">{lvl.title}</h3>
                      <p className="text-xs text-white/40 line-clamp-2 mt-0.5">{lvl.subtitle}</p>
                    </div>

                    {/* New Keys Introduced */}
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-wider text-white/30 font-mono">
                        {lvl.newKeys.length > 0 ? 'New Keys Added:' : 'Mastery Drill:'}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {lvl.newKeys.length > 0 ? (
                          lvl.newKeys.map((k, kIdx) => (
                            <span
                              key={kIdx}
                              className="px-2 py-0.5 rounded bg-white text-black font-mono font-bold text-xs"
                            >
                              {k === ' ' ? 'Space' : k.toUpperCase()}
                            </span>
                          ))
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-white/10 border border-white/10 text-white/80 font-mono text-[10px]">
                            Comprehensive Synthesis
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Target Goals */}
                    <div className="flex items-center gap-3 text-[10px] font-mono text-white/40 pt-1">
                      <span>Target: <strong className="text-white/70">{lvl.targetWpm} WPM</strong></span>
                      <span>•</span>
                      <span>Acc: <strong className="text-white/70">{lvl.targetAccuracy}%</strong></span>
                    </div>

                    {/* Best Performance if already played */}
                    {progress && (
                      <div className="p-2 rounded bg-white/[0.02] border border-white/5 flex items-center justify-between text-[10px] font-mono text-white/50">
                        <span>Best: {progress.bestWpm} WPM</span>
                        <span>Acc: {progress.bestAccuracy}%</span>
                      </div>
                    )}
                  </div>

                  {/* Start Level CTA Button */}
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-white/40">
                      +{lvl.xpReward} XP
                    </span>

                    <button
                      onClick={() => startLevel(lvl)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider transition-all cursor-pointer font-medium ${
                        isCompleted
                          ? 'bg-white/10 hover:bg-white text-white hover:text-black'
                          : 'bg-white hover:bg-white/90 text-black'
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isCompleted ? 'Practice' : 'Play Level'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Active Level Player */}
      {activeLevel && (
        <div className="space-y-6">
          {/* Level Header & Live Stats */}
          <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">
                    Level {activeLevel.levelNumber} • {activeLevel.tierName}
                  </span>
                </div>
                <h2 className="font-editorial text-3xl font-light text-white mt-0.5">{activeLevel.title}</h2>
                <p className="text-xs text-white/40 mt-1 max-w-xl">{activeLevel.description}</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowFingerGuide(g => !g)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
                    showFingerGuide
                      ? 'bg-white/10 border-white/20 text-white'
                      : 'bg-transparent border-white/5 text-white/40 hover:text-white/80'
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{showFingerGuide ? 'Hide Guide' : 'Show Guide'}</span>
                </button>

                <button
                  onClick={() => {
                    sound.playKeyClick();
                    setActiveLevel(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 border border-white/5 text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  All Levels
                </button>
              </div>
            </div>

            {/* Live Level Gauges */}
            <div className="grid grid-cols-4 gap-3 pt-3 border-t border-white/5">
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Speed</span>
                <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">{liveSpeed} WPM</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Accuracy</span>
                <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">{liveAcc}%</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Errors</span>
                <p className="font-editorial text-xl font-light text-rose-400 font-mono mt-0.5">{errorCount}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Progress</span>
                <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">
                  {Math.round((typedText.length / activeLevel.content.length) * 100)}%
                </p>
              </div>
            </div>

            {/* Target Goal Reminder */}
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs text-white/50 font-mono">
              <span className="text-[10px] uppercase tracking-wider">
                Level Target: {activeLevel.targetWpm} WPM • {activeLevel.targetAccuracy}% Accuracy
              </span>
              <span className="text-[10px] text-white/40 hidden sm:inline">
                Tip: {activeLevel.tips}
              </span>
            </div>
          </div>

          {/* Finger Placement Visual Guide */}
          {showFingerGuide && <FingerTrainer activeKey={nextPromptChar} />}

          {/* Interactive Level Typing Arena */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="p-6 md:p-8 rounded-xl bg-[#080808] border border-white/10 min-h-[160px] cursor-text shadow-xl relative"
          >
            <input
              ref={inputRef}
              type="text"
              id="key-level-hidden-input"
              value={typedText}
              onChange={e => setTypedText(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              className="absolute opacity-0 pointer-events-none"
            />

            {!isStarted && typedText.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl pointer-events-none z-10">
                <span className="text-xs uppercase tracking-wider text-white/70 bg-[#0d0d0d] px-4 py-2 rounded-lg border border-white/10 font-mono">
                  Strike the first key to begin Level {activeLevel.levelNumber}
                </span>
              </div>
            )}

            <div className="font-mono text-xl md:text-2xl leading-relaxed tracking-wide select-none text-white/25 break-words">
              {activeLevel.content.split('').map((char, index) => {
                const isTyped = index < typedText.length;
                const isCurrent = index === typedText.length;
                const isCorrect = isTyped && typedText[index] === char;
                const isWrong = isTyped && typedText[index] !== char;

                let charClass = 'text-white/25';
                if (isCorrect) charClass = 'text-white font-normal';
                if (isWrong) charClass = 'text-rose-400 bg-rose-500/15 rounded px-0.5 underline decoration-rose-500/50';

                return (
                  <span key={index} className="relative">
                    {isCurrent && (
                      <span className="absolute -left-[1px] top-1 bottom-1 w-[2px] bg-white animate-caret rounded-full" />
                    )}
                    <span className={charClass}>{char}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Level Completion Result Modal Banner */}
          {isCompleted && (
            <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-xl">
              {/* Star Rating Display */}
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-8 h-8 transition-transform ${
                      s <= earnedStars
                        ? 'text-amber-400 fill-amber-400 scale-110'
                        : 'text-white/10'
                    }`}
                  />
                ))}
              </div>

              <div>
                <h3 className="font-editorial text-3xl font-light text-white">
                  {earnedStars === 3 ? 'Flawless Mastery!' : earnedStars > 0 ? 'Level Completed' : 'Target Incomplete'}
                </h3>
                <p className="text-xs text-white/50 mt-1 font-mono">
                  Final Speed: <strong className="text-white">{liveSpeed} WPM</strong> (Target: {activeLevel.targetWpm}) • Accuracy: <strong className="text-white">{liveAcc}%</strong> (Target: {activeLevel.targetAccuracy}%)
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => startLevel(activeLevel)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs uppercase tracking-wider border border-white/10 transition-colors cursor-pointer font-mono"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>

                {activeLevel.levelNumber < KEY_LEVELS.length && (
                  <button
                    onClick={handleNextLevel}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg bg-white hover:bg-white/90 text-black font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer font-mono"
                  >
                    <span>Next Level</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  onClick={() => setActiveLevel(null)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 text-xs uppercase tracking-wider border border-white/5 transition-colors cursor-pointer font-mono"
                >
                  Level Map
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
