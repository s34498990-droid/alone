import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Zap,
  RotateCcw,
  Play,
  Clock,
  Flame,
  Award,
  Sparkles
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface WordRushGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

const RUSH_WORDS = [
  'swift', 'burst', 'rapid', 'dash', 'turbo', 'flash', 'sprint', 'ignite',
  'speed', 'spark', 'laser', 'comet', 'falcon', 'hyper', 'charge', 'streak',
  'boost', 'surge', 'blitz', 'nexus', 'pulse', 'storm', 'tempo', 'velocity',
  'quantum', 'zenith', 'dynamo', 'matrix', 'rocket', 'blaze', 'orbit', 'flux'
];

export const WordRushGame: React.FC<WordRushGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [score, setScore] = useState<number>(0);
  const [wordsCleared, setWordsCleared] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);

  const [currentWord, setCurrentWord] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');

  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextWord = () => {
    const word = RUSH_WORDS[Math.floor(Math.random() * RUSH_WORDS.length)];
    setCurrentWord(word);
    setCurrentInput('');
  };

  const startGame = useCallback(() => {
    setTimeLeft(30);
    setScore(0);
    setWordsCleared(0);
    setCombo(0);
    setMistakes(0);
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setIsGameOver(false);
    setIsPlaying(true);

    const initialWord = RUSH_WORDS[Math.floor(Math.random() * RUSH_WORDS.length)];
    setCurrentWord(initialWord);
    setCurrentInput('');

    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, []);

  const finishGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setIsGameOver(true);

    const finalWpm = calculateWpm(correctKeystrokes, 30);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const xpReward = Math.round(50 + score * 0.15 + (wordsCleared * 5));

    if (wordsCleared >= 20) {
      confetti({ particleCount: 60, spread: 60 });
      sound.playLevelUp();
    } else {
      sound.playSuccess();
    }

    const record: GameScoreRecord = {
      id: `rush-${Date.now()}`,
      gameId: 'rush',
      timestamp: Date.now(),
      score,
      wpm: finalWpm,
      accuracy: finalAcc,
      level: 1,
      details: `${wordsCleared} Words in 30s • ${finalWpm} WPM`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, score, wordsCleared, onGameOver]);

  // 30s Countdown
  useEffect(() => {
    if (isPlaying && !isGameOver && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            setTimeout(() => finishGame(), 10);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isGameOver, timeLeft, finishGame]);

  const handleWordMatch = useCallback((inputVal: string) => {
    if (inputVal.trim().toLowerCase() === currentWord.toLowerCase()) {
      sound.playSuccess();
      const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
      const pts = currentWord.length * 20 * mult;

      setScore(s => s + pts);
      setWordsCleared(w => w + 1);
      setCombo(c => {
        const nextC = c + 1;
        sound.playCombo(nextC);
        return nextC;
      });
      nextWord();
      return true;
    }
    return false;
  }, [currentWord, combo]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCurrentInput(val);
    handleWordMatch(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const matched = handleWordMatch(currentInput);
      if (!matched && currentInput.trim().length > 0) {
        sound.playError();
        setMistakes(m => m + 1);
        setCombo(0);
      }
      return;
    }

    if (e.key === 'Backspace') {
      sound.playKeyClick();
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      setTotalKeystrokes(t => t + 1);
      const expectedChar = currentWord[currentInput.length];
      if (e.key.toLowerCase() === expectedChar?.toLowerCase()) {
        sound.playKeyClick();
        setCorrectKeystrokes(c => c + 1);
      } else {
        sound.playError();
      }
    }
  };

  // Window global focus keeper while playing
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const handleGlobalKey = (e: KeyboardEvent) => {
      if (document.activeElement !== inputRef.current) {
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isPlaying, isGameOver]);

  return (
    <div id="word-rush-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>30-Second Rapid Sprint</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Word Rush</h1>
          <p className="text-xs text-white/40 mt-0.5">High-octane sprint: clear as many rapid words as possible in 30 seconds.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-word-rush-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Start Sprint</span>
            </button>
          )}

          <button
            id="exit-word-rush-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-4 gap-3">
        {/* Time Left */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Clock className="w-3 h-3 text-amber-400" />
            <span>Timer</span>
          </div>
          <div className={`mt-1 font-editorial text-2xl font-light font-mono ${timeLeft <= 5 ? 'text-rose-400 animate-ping' : 'text-amber-400'}`}>
            {timeLeft}s
          </div>
        </div>

        {/* Score */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Zap className="w-3 h-3 text-white/60" />
            <span>Score</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">{score}</div>
        </div>

        {/* Words */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Award className="w-3 h-3 text-emerald-400" />
            <span>Words Done</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-emerald-400 font-mono">{wordsCleared}</div>
        </div>

        {/* Combo */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Flame className="w-3 h-3 text-orange-400" />
            <span>Combo</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-orange-400 font-mono">{combo}x</div>
        </div>
      </div>

      {/* Main Sprint Box */}
      <div
        id="word-rush-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative p-12 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-6 shadow-2xl cursor-text min-h-[260px] flex flex-col items-center justify-center"
      >
        <input
          ref={inputRef}
          type="text"
          value={currentInput}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          className="absolute inset-0 opacity-0 cursor-text w-full h-full"
        />

        {isPlaying && (
          <div className="space-y-4 pointer-events-none">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Type word below to advance</span>
            </div>

            {/* Target Word with live letter matching */}
            <div className="font-mono text-5xl font-bold tracking-wider">
              {currentWord.split('').map((char, i) => {
                const typedChar = currentInput[i];
                const isTyped = i < currentInput.length;
                const isCorrect = isTyped && typedChar.toLowerCase() === char.toLowerCase();
                const isCurrent = i === currentInput.length;

                return (
                  <span
                    key={i}
                    className={`transition-colors ${
                      isTyped
                        ? isCorrect
                          ? 'text-emerald-400 font-bold'
                          : 'text-rose-400 underline decoration-rose-500'
                        : isCurrent
                        ? 'text-white border-b-2 border-amber-400'
                        : 'text-white/40'
                    }`}
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {!isPlaying && !isGameOver && (
          <div className="space-y-3">
            <div className="text-4xl">⚡</div>
            <h3 className="font-editorial text-2xl font-light text-white">30-Second Sprint</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              How many words can you blast through in half a minute?
            </p>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Start 30s Rush
            </button>
          </div>
        )}
      </div>

      {/* Input Display Bar */}
      {isPlaying && (
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-1.5 cursor-text hover:border-amber-500/30 transition-colors"
        >
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/40 font-mono">
            <span>Sprint Buffer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-amber-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">typing...</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <h2 className="font-editorial text-3xl font-light text-white">Sprint Finished!</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Words Cleared: <strong className="text-white">{wordsCleared}</strong></span>
            <span>Speed: <strong className="text-white">{calculateWpm(correctKeystrokes, 30)} WPM</strong></span>
            <span>Total Score: <strong className="text-white">{score}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Sprint Again</span>
            </button>
            <button
              onClick={onExit}
              className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
            >
              Game Center
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
