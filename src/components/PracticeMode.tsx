import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Play,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Zap,
  Target,
  ArrowRight,
  Hand,
  Award,
  Layers,
  Keyboard as KeyboardIcon,
  HelpCircle
} from 'lucide-react';
import { AppStateData, KeyStats, PracticeLesson } from '../types';
import { PRACTICE_LESSONS, generateWeakKeysExercise } from '../data/lessons';
import { calculateAccuracy, calculateWpm } from '../utils/metrics';
import { sound } from '../utils/sound';
import { FingerTrainer } from './FingerTrainer';
import { PunctuationGuidePanel } from './PunctuationGuidePanel';

interface PracticeModeProps {
  state: AppStateData;
  onLessonComplete?: (lesson: PracticeLesson, xp: number) => void;
  onLessonCompleted?: (lessonId: string, wpm: number, accuracy: number, xp: number) => void;
  onUpdateKeyStats?: (key: string, isCorrect: boolean, timeMs: number) => void;
  onNavigate?: (tab: any) => void;
}

export const PracticeMode: React.FC<PracticeModeProps> = ({
  state,
  onLessonComplete,
  onLessonCompleted,
  onUpdateKeyStats,
  onNavigate
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('punctuation');
  const [activeLesson, setActiveLesson] = useState<PracticeLesson | null>(null);

  // Lesson runtime state
  const [typedText, setTypedText] = useState<string>('');
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [guideMode, setGuideMode] = useState<'punctuation' | 'keyboard' | 'both'>('punctuation');

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastKeyTimeRef = useRef<number>(Date.now());

  // Extract weak keys from user data
  const weakKeys = (Object.entries(state.keyboardStats) as [string, KeyStats][])
    .filter(([_, s]) => s && s.attempts >= 5 && (s.errors / s.attempts) > 0.08)
    .sort((a, b) => (b[1].errors / b[1].attempts) - (a[1].errors / a[1].attempts))
    .map(([k]) => k);

  const startLesson = (lesson: PracticeLesson) => {
    setActiveLesson(lesson);
    setTypedText('');
    setIsStarted(false);
    setIsCompleted(false);
    setElapsedSeconds(0);
    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const handleStartWeakKeysDrill = () => {
    const drill = generateWeakKeysExercise(weakKeys.length > 0 ? weakKeys : ['p', 'q', 'z', 'x']);
    startLesson(drill);
  };

  const finishLesson = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsCompleted(true);
    setIsStarted(false);

    if (!activeLesson) return;

    let correctChars = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === activeLesson.content[i]) correctChars++;
    }

    const duration = Math.max(1, elapsedSeconds);
    const finalWpm = calculateWpm(correctChars, duration);
    const finalAcc = calculateAccuracy(correctChars, typedText.length);
    const passed = finalAcc >= activeLesson.targetAccuracy;
    const xpReward = passed ? 75 : 25;

    sound.playSuccess();
    if (onLessonCompleted) {
      onLessonCompleted(activeLesson.id, finalWpm, finalAcc, xpReward);
    }
    if (onLessonComplete) {
      onLessonComplete(
        {
          ...activeLesson,
          completed: passed,
          bestWpm: Math.max(activeLesson.bestWpm || 0, finalWpm),
          bestAccuracy: Math.max(activeLesson.bestAccuracy || 0, finalAcc)
        },
        xpReward
      );
    }
  }, [activeLesson, typedText, elapsedSeconds, onLessonCompleted, onLessonComplete]);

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
    if (isCompleted || !activeLesson) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      startLesson(activeLesson);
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
      setStartTime(now);
    }

    const nextIndex = typedText.length;
    const expectedChar = activeLesson.content[nextIndex];
    const isCorrect = e.key === expectedChar;

    if (isCorrect) sound.playKeyClick();
    else sound.playError();

    if (onUpdateKeyStats) {
      onUpdateKeyStats(expectedChar || e.key, isCorrect, timeDelta);
    }

    if (nextIndex + 1 >= activeLesson.content.length) {
      setTimeout(() => finishLesson(), 10);
    }
  };

  const nextPromptChar = activeLesson ? activeLesson.content[typedText.length] || '' : '';

  // Calculate live lesson stats
  let correctCount = 0;
  let errorCount = 0;
  if (activeLesson) {
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === activeLesson.content[i]) correctCount++;
      else errorCount++;
    }
  }
  const liveAcc = calculateAccuracy(correctCount, typedText.length);
  const liveSpeed = calculateWpm(correctCount, Math.max(1, elapsedSeconds));

  const categories = [
    { id: 'punctuation', label: 'Punctuation' },
    { id: 'homerow', label: 'Home Row' },
    { id: 'toprow', label: 'Top Row' },
    { id: 'bottomrow', label: 'Bottom Row' },
    { id: 'numbers', label: 'Numbers' },
    { id: 'symbols', label: 'Symbols' },
    { id: 'speed', label: 'Speed Sprints' },
    { id: 'accuracy', label: 'Accuracy Drills' },
    { id: 'weakkeys', label: 'Weak Keys' }
  ];

  const filteredLessons = PRACTICE_LESSONS.filter(l => l.category === selectedCategory);

  return (
    <div id="practice-mode-container" className="max-w-5xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Category Selection Tabs */}
      {!activeLesson && (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
                <BookOpen className="w-3 h-3 text-white/50" />
                <span>Curriculum & Mastery</span>
              </div>
              <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Tactile Drills</h1>
              <p className="text-xs text-white/40 mt-1 max-w-lg">
                Progressive muscle memory exercises designed to build seamless touch speed and subconscious key localization.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                id="key-levels-banner-btn"
                onClick={() => {
                  sound.playKeyClick();
                  onNavigate?.('levels');
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold uppercase tracking-wider border border-white/10 transition-all cursor-pointer shrink-0"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Key Levels (1–28)</span>
              </button>

              {weakKeys.length > 0 && (
                <button
                  id="weak-keys-quick-drill-btn"
                  onClick={handleStartWeakKeysDrill}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Drill Weak Keys ({weakKeys.slice(0, 3).join(', ').toUpperCase()})</span>
                </button>
              )}
            </div>
          </div>

          {/* Categories Nav */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat.id}
                id={`cat-btn-${cat.id}`}
                onClick={() => {
                  sound.playKeyClick();
                  setSelectedCategory(cat.id);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-white text-black font-semibold'
                    : 'bg-[#0a0a0a] border border-white/5 text-white/40 hover:text-white/80'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Lesson Cards Grid */}
          {selectedCategory === 'weakkeys' ? (
            <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/5 text-center space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center mx-auto">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-2xl font-light text-white">Targeted Weakness Engine</h3>
              <p className="text-xs text-white/40 max-w-md mx-auto">
                The engine continuously monitors your keystrokes.
                {weakKeys.length > 0
                  ? ` Your detected weak keys are: [${weakKeys.slice(0, 5).join(', ').toUpperCase()}].`
                  : ' You currently have clean keystroke data. Ready for targeted training!'}
              </p>
              <button
                onClick={handleStartWeakKeysDrill}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>Generate Targeted Workout</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLessons.map((lesson, idx) => (
                <div
                  key={lesson.id}
                  id={`lesson-card-${lesson.id}`}
                  className="p-5 rounded-xl bg-[#0a0a0a] border border-white/5 hover:border-white/20 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded bg-white/5 text-white/60">
                        Lesson {idx + 1}
                      </span>
                      <span className="text-[10px] font-mono text-white/40">
                        Target: {lesson.targetAccuracy}% Acc • {lesson.targetWpm} WPM
                      </span>
                    </div>
                    <h3 className="font-editorial text-xl font-light text-white">{lesson.title}</h3>
                    <p className="text-xs text-white/40 leading-relaxed">{lesson.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-1.5 text-xs text-white/40">
                      <span className="text-[10px] uppercase tracking-wider">Keys:</span>
                      <div className="flex gap-1">
                        {lesson.keysTrained.slice(0, 5).map((k, kIdx) => (
                          <span key={kIdx} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-white/80 font-mono text-[10px]">
                            {k.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => startLesson(lesson)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-black text-xs uppercase tracking-wider transition-all cursor-pointer font-medium"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Start</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Active Lesson Player */}
      {activeLesson && (
        <div className="space-y-6">
          {/* Lesson Header & Live Stats */}
          <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">
                  {activeLesson.category} DRILL
                </span>
                <h2 className="font-editorial text-2xl font-light text-white mt-0.5">{activeLesson.title}</h2>
                <p className="text-xs text-white/40 mt-1">{activeLesson.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d0d0d] border border-white/5 text-[11px] font-mono uppercase tracking-wider">
                  <button
                    onClick={() => {
                      sound.playKeyClick();
                      setGuideMode('punctuation');
                    }}
                    className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                      guideMode === 'punctuation'
                        ? 'bg-emerald-400 text-black font-semibold'
                        : 'text-white/40 hover:text-white/80'
                    }`}
                  >
                    Word & Punctuation Guide
                  </button>
                  <button
                    onClick={() => {
                      sound.playKeyClick();
                      setGuideMode('keyboard');
                    }}
                    className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                      guideMode === 'keyboard'
                        ? 'bg-white text-black font-semibold'
                        : 'text-white/40 hover:text-white/80'
                    }`}
                  >
                    Finger Board
                  </button>
                  <button
                    onClick={() => {
                      sound.playKeyClick();
                      setGuideMode(m => (m === 'both' ? 'punctuation' : 'both'));
                    }}
                    className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                      guideMode === 'both'
                        ? 'bg-cyan-400 text-black font-semibold'
                        : 'text-white/40 hover:text-white/80'
                    }`}
                  >
                    Both
                  </button>
                </div>

                <button
                  onClick={() => {
                    sound.playKeyClick();
                    setActiveLesson(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 border border-white/5 text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Back to Hub
                </button>
              </div>
            </div>

            {/* Live Lesson Gauges */}
            <div className="grid grid-cols-4 gap-3 pt-3 border-t border-white/5">
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Speed</span>
                <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">{liveSpeed} WPM</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Accuracy</span>
                <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">{liveAcc}%</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Errors</span>
                <p className="font-editorial text-xl font-light text-rose-400 font-mono mt-0.5">{errorCount}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center">
                <span className="text-[10px] uppercase tracking-wider text-white/40">Progress</span>
                <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">
                  {Math.round((typedText.length / activeLesson.content.length) * 100)}%
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Punctuation & Word Keystroke Guidance Panel */}
          {(guideMode === 'punctuation' || guideMode === 'both') && (
            <PunctuationGuidePanel
              targetText={activeLesson.content}
              typedLength={typedText.length}
              currentChar={nextPromptChar}
              title={`${activeLesson.category.toUpperCase()} GUIDANCE PANEL`}
            />
          )}

          {/* Finger Placement Keyboard Visual Guide */}
          {(guideMode === 'keyboard' || guideMode === 'both') && (
            <FingerTrainer activeKey={nextPromptChar} />
          )}

          {/* Interactive Lesson Typing Box */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="p-6 md:p-8 rounded-xl bg-[#080808] border border-white/10 min-h-[160px] cursor-text shadow-xl relative"
          >
            <input
              ref={inputRef}
              type="text"
              id="lesson-hidden-input"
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
                <span className="text-xs uppercase tracking-wider text-white/70 bg-[#0d0d0d] px-4 py-2 rounded-lg border border-white/10">
                  Type the first character to begin
                </span>
              </div>
            )}

            <div className="font-mono-typing text-xl md:text-2xl leading-relaxed tracking-wide select-none text-white/25 break-words">
              {activeLesson.content.split('').map((char, index) => {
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

          {/* Lesson Completion Modal Banner */}
          {isCompleted && (
            <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center mx-auto">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-2xl font-light text-white">Lesson Completed</h3>
              <p className="text-xs text-white/50">
                Speed: <strong className="text-white font-mono">{liveSpeed} WPM</strong> • Accuracy: <strong className="text-white font-mono">{liveAcc}%</strong> (Target: {activeLesson.targetAccuracy}%)
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => startLesson(activeLesson)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs uppercase tracking-wider border border-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
                <button
                  onClick={() => setActiveLesson(null)}
                  className="flex items-center gap-2 px-5 py-2 rounded-lg bg-white hover:bg-white/90 text-black font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  <span>Next Drill</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
