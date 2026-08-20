import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Clock,
  Zap,
  Target,
  AlertTriangle,
  RotateCcw,
  Play,
  Pause,
  Sliders,
  Sparkles,
  Keyboard as KeyboardIcon,
  Volume2
} from 'lucide-react';
import {
  AppStateData,
  TestDifficulty,
  TestDuration,
  TestType,
  TypingSessionResult
} from '../types';
import { generateTestText } from '../data/words';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm
} from '../utils/metrics';
import { sound } from '../utils/sound';
import { TestResultsModal } from './TestResultsModal';
import { PunctuationGuidePanel } from './PunctuationGuidePanel';

interface TypingTestProps {
  state: AppStateData;
  onRecordSession: (result: TypingSessionResult) => void;
  onUpdateKeyStats: (key: string, isCorrect: boolean, timeMs: number) => void;
}

export const TypingTest: React.FC<TypingTestProps> = ({
  state,
  onRecordSession,
  onUpdateKeyStats
}) => {
  // Test Options
  const [duration, setDuration] = useState<TestDuration>(30);
  const [testType, setTestType] = useState<TestType>('words');
  const [difficulty, setDifficulty] = useState<TestDifficulty>('easy');
  const [customSeconds, setCustomSeconds] = useState<number>(45);

  // Test Runtime State
  const [targetText, setTargetText] = useState<string>('');
  const [typedInput, setTypedInput] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [backspaceCount, setBackspaceCount] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);

  // Live Metrics & Timeline
  const [liveWpm, setLiveWpm] = useState<number>(0);
  const [liveAccuracy, setLiveAccuracy] = useState<number>(100);
  const [timeline, setTimeline] = useState<{ second: number; wpm: number; rawWpm: number; errors: number }[]>([]);
  const [showResultsModal, setShowResultsModal] = useState<boolean>(false);
  const [completedResult, setCompletedResult] = useState<TypingSessionResult | null>(null);
  const [showGuidePanel, setShowGuidePanel] = useState<boolean>(true);

  // Refs
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastKeyTimeRef = useRef<number>(Date.now());
  const initialDurationRef = useRef<number>(30);

  const getEffectiveDuration = useCallback(() => {
    if (duration === 'custom') return customSeconds;
    return duration;
  }, [duration, customSeconds]);

  // Reset & Generate New Test
  const resetTest = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const effDur = getEffectiveDuration();
    initialDurationRef.current = effDur;
    setTimeLeft(effDur);
    setIsActive(false);
    setIsPaused(false);
    setIsCompleted(false);
    setTypedInput('');
    setBackspaceCount(0);
    setTotalKeystrokes(0);
    setLiveWpm(0);
    setLiveAccuracy(100);
    setTimeline([]);
    setShowResultsModal(false);
    setCompletedResult(null);

    const generated = generateTestText(testType, difficulty, Math.max(35, Math.ceil(effDur * 1.5)));
    setTargetText(generated);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  }, [testType, difficulty, getEffectiveDuration]);

  // Initial Load
  useEffect(() => {
    resetTest();
  }, [resetTest]);

  // Complete Test Handler
  const finishTest = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsActive(false);
    setIsCompleted(true);

    const totalSeconds = initialDurationRef.current - Math.max(0, timeLeft);
    const elapsedSeconds = Math.max(1, totalSeconds === 0 ? initialDurationRef.current : totalSeconds);

    let correctChars = 0;
    let incorrectChars = 0;

    for (let i = 0; i < typedInput.length; i++) {
      if (typedInput[i] === targetText[i]) {
        correctChars++;
      } else {
        incorrectChars++;
      }
    }

    const finalWpm = calculateWpm(correctChars, elapsedSeconds);
    const finalRawWpm = calculateRawWpm(typedInput.length, elapsedSeconds);
    const finalAcc = calculateAccuracy(correctChars, typedInput.length);
    const finalConsistency = calculateConsistency(timeline);

    const isPB = finalWpm > (state.personalRecords.bestWpm || 0);

    // XP calculation: 15 base + (WPM * 1.2) + accuracy bonus
    const xpBase = Math.round(15 + finalWpm * 1.2 + (finalAcc >= 95 ? 25 : 0) + (isPB ? 50 : 0));

    const result: TypingSessionResult = {
      id: `test-${Date.now()}`,
      timestamp: Date.now(),
      wpm: finalWpm,
      rawWpm: finalRawWpm,
      accuracy: finalAcc,
      consistency: finalConsistency,
      errors: incorrectChars,
      correctChars,
      incorrectChars,
      backspaces: backspaceCount,
      totalKeystrokes: totalKeystrokes,
      durationSeconds: elapsedSeconds,
      testType,
      difficulty,
      wpmTimeline: timeline,
      xpEarned: xpBase,
      isPersonalBest: isPB
    };

    setCompletedResult(result);
    setShowResultsModal(true);
    onRecordSession(result);
  }, [
    initialDurationRef,
    timeLeft,
    typedInput,
    targetText,
    timeline,
    state.personalRecords.bestWpm,
    backspaceCount,
    totalKeystrokes,
    testType,
    difficulty,
    onRecordSession
  ]);

  // Timer Tick
  useEffect(() => {
    if (isActive && !isPaused && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setTimeout(() => finishTest(), 10);
            return 0;
          }
          return prev - 1;
        });

        // Record 1-second interval sample for WPM curve
        const elapsed = initialDurationRef.current - timeLeft + 1;
        if (elapsed > 0) {
          let correct = 0;
          let errors = 0;
          for (let i = 0; i < typedInput.length; i++) {
            if (typedInput[i] === targetText[i]) correct++;
            else errors++;
          }
          const curWpm = calculateWpm(correct, elapsed);
          const curRaw = calculateRawWpm(typedInput.length, elapsed);
          const curAcc = calculateAccuracy(correct, typedInput.length);

          setLiveWpm(curWpm);
          setLiveAccuracy(curAcc);
          setTimeline(t => [...t, { second: elapsed, wpm: curWpm, rawWpm: curRaw, errors }]);
        }
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isPaused, timeLeft, typedInput, targetText, finishTest]);

  // Keystroke Handler
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isCompleted) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      resetTest();
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      if (isActive) setIsPaused(p => !p);
      return;
    }

    if (e.key === 'Backspace') {
      sound.playKeyClick();
      setBackspaceCount(b => b + 1);
      return;
    }

    // Ignore non-printable keys
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    const now = Date.now();
    const timeDelta = now - lastKeyTimeRef.current;
    lastKeyTimeRef.current = now;

    // Start timer on first keystroke
    if (!isActive && !isCompleted) {
      setIsActive(true);
      setTimeLeft(initialDurationRef.current);
    }

    setTotalKeystrokes(k => k + 1);

    const nextIndex = typedInput.length;
    const expectedChar = targetText[nextIndex];
    const isCorrect = e.key === expectedChar;

    if (isCorrect) {
      sound.playKeyClick();
    } else {
      sound.playError();
    }

    // Collect telemetry per key for heatmap and weak-key trainer
    onUpdateKeyStats(expectedChar || e.key, isCorrect, timeDelta);

    // If typing reaches end of text
    if (nextIndex + 1 >= targetText.length) {
      setTimeout(() => finishTest(), 10);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isCompleted || isPaused) return;
    setTypedInput(e.target.value);
  };

  // Keyboard Shortcuts window listener
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isActive) {
        setIsPaused(p => !p);
      }
      if (e.key === 'r' && e.altKey) {
        resetTest();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isActive, resetTest]);

  // Compute live error count
  let currentErrors = 0;
  for (let i = 0; i < typedInput.length; i++) {
    if (typedInput[i] !== targetText[i]) currentErrors++;
  }

  return (
    <div id="typing-test-container" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Test Configuration Selector Bar */}
      <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Duration Selector */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d0d0d] border border-white/5">
            <Clock className="w-3.5 h-3.5 text-white/30 ml-2 mr-1" />
            {([15, 30, 60, 120] as TestDuration[]).map(d => (
              <button
                key={d}
                id={`duration-btn-${d}`}
                onClick={() => {
                  sound.playKeyClick();
                  setDuration(d);
                }}
                className={`px-3 py-1.5 rounded font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  duration === d
                    ? 'bg-white text-black font-semibold'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {d}s
              </button>
            ))}
          </div>

          {/* Test Type Selector */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0d0d0d] border border-white/5">
            {(['words', 'sentences', 'quotes', 'numbers', 'punctuation', 'mixed'] as TestType[]).map(t => (
              <button
                key={t}
                id={`type-btn-${t}`}
                onClick={() => {
                  sound.playKeyClick();
                  setTestType(t);
                }}
                className={`px-3 py-1.5 rounded text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                  testType === t
                    ? 'bg-white text-black font-semibold'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Difficulty Selector */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d0d0d] border border-white/5">
            {(['easy', 'medium', 'hard', 'expert'] as TestDifficulty[]).map(diff => (
              <button
                key={diff}
                id={`difficulty-btn-${diff}`}
                onClick={() => {
                  sound.playKeyClick();
                  setDifficulty(diff);
                }}
                className={`px-2.5 py-1.5 rounded text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                  difficulty === diff
                    ? 'bg-white/20 text-white border border-white/20 font-semibold'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Guide Toggle Button */}
          <button
            id="test-toggle-guide-btn"
            onClick={() => {
              sound.playKeyClick();
              setShowGuidePanel(p => !p);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
              showGuidePanel
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-semibold'
                : 'bg-[#0d0d0d] border-white/5 text-white/40 hover:text-white/80'
            }`}
          >
            <KeyboardIcon className="w-3 h-3" />
            <span>{showGuidePanel ? 'Typing Guide: On' : 'Typing Guide: Off'}</span>
          </button>
        </div>
      </div>

      {/* Live HUD Gauge (Timer, WPM, Accuracy, Errors) */}
      <div className="grid grid-cols-4 gap-3">
        {/* Timer */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-white/30" />
            <span>Time Left</span>
          </div>
          <div className="mt-1.5 font-editorial text-2xl md:text-3xl font-light text-white font-mono">
            {timeLeft}s
          </div>
        </div>

        {/* Live WPM */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-white/30" />
            <span>Live WPM</span>
          </div>
          <div className="mt-1.5 font-editorial text-2xl md:text-3xl font-light text-white font-mono">
            {liveWpm}
          </div>
        </div>

        {/* Live Accuracy */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider">
            <Target className="w-3.5 h-3.5 text-white/30" />
            <span>Accuracy</span>
          </div>
          <div className="mt-1.5 font-editorial text-2xl md:text-3xl font-light text-white font-mono">
            {liveAccuracy}%
          </div>
        </div>

        {/* Errors */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider">
            <AlertTriangle className="w-3.5 h-3.5 text-white/30" />
            <span>Mistakes</span>
          </div>
          <div className="mt-1.5 font-editorial text-2xl md:text-3xl font-light text-rose-400 font-mono">
            {currentErrors}
          </div>
        </div>
      </div>

      {/* Interactive Live Punctuation & Word Keystroke Guide Panel */}
      {(showGuidePanel || testType === 'punctuation') && (
        <PunctuationGuidePanel
          targetText={targetText}
          typedLength={typedInput.length}
          title={testType === 'punctuation' ? 'Punctuation Mode Guidance System' : 'Real-time Keystroke Guidance'}
        />
      )}

      {/* Interactive Main Typing Arena */}
      <div
        id="typing-arena"
        onClick={() => inputRef.current?.focus()}
        className={`relative min-h-[220px] p-6 md:p-8 rounded-xl bg-[#080808] border transition-all duration-300 cursor-text ${
          isActive
            ? 'border-white/25 ring-1 ring-white/10'
            : 'border-white/10 hover:border-white/15'
        }`}
      >
        {/* Hidden Real Input */}
        <input
          ref={inputRef}
          type="text"
          id="typing-hidden-input"
          value={typedInput}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          className="absolute opacity-0 pointer-events-none"
        />

        {/* Start Overlay if not started */}
        {!isActive && typedInput.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl pointer-events-none z-10">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0d0d0d] border border-white/10 text-white/70 text-xs uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-white/50" />
              <span>Click or start typing to begin</span>
            </div>
          </div>
        )}

        {/* Pause Overlay */}
        {isPaused && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 rounded-xl z-20 space-y-4">
            <div className="p-3 rounded-full bg-white/5 border border-white/10 text-white">
              <Pause className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-2xl font-light text-white">Session Paused</h3>
            <p className="text-xs text-white/50">Press ESC or click below to resume.</p>
            <button
              onClick={() => setIsPaused(false)}
              className="px-5 py-2 rounded-lg bg-white text-black font-medium text-xs uppercase tracking-wider cursor-pointer"
            >
              Resume Test
            </button>
          </div>
        )}

        {/* Character-by-character Display */}
        <div className="font-mono-typing text-xl md:text-2xl leading-relaxed tracking-wide select-none text-white/25 break-words">
          {targetText.split('').map((char, index) => {
            const isTyped = index < typedInput.length;
            const isCurrent = index === typedInput.length;
            const isCorrect = isTyped && typedInput[index] === char;
            const isWrong = isTyped && typedInput[index] !== char;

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

      {/* Bottom Controls & Shortcut Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
        <div className="flex items-center gap-3">
          <button
            id="test-restart-button"
            onClick={() => {
              sound.playKeyClick();
              resetTest();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-white/60" />
            <span>Restart (Tab)</span>
          </button>

          {isActive && (
            <button
              id="test-pause-button"
              onClick={() => setIsPaused(p => !p)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5 text-white/60" />
              <span>{isPaused ? 'Resume' : 'Pause (Esc)'}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 text-[10px] uppercase tracking-wider text-white/30 font-mono">
          <span><strong className="text-white/60">Tab</strong> Restart</span>
          <span><strong className="text-white/60">Esc</strong> Pause</span>
          <span><strong className="text-white/60">Backspace</strong> Correct</span>
        </div>
      </div>

      {/* Results Modal */}
      {showResultsModal && completedResult && (
        <TestResultsModal
          result={completedResult}
          onRestart={resetTest}
          onNextDrill={resetTest}
          onClose={() => setShowResultsModal(false)}
        />
      )}
    </div>
  );
};
