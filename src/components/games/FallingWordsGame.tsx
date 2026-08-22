import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  RotateCcw,
  Play,
  Heart,
  Flame,
  Award,
  Zap,
  Sparkles
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface FallingWordsGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

interface FallingWord {
  id: string;
  word: string;
  y: number; // 0 to 100 percentage
  x: number; // 10 to 80 percentage
  speed: number;
  isSpecial?: boolean;
}

const CASCADE_WORDS = [
  'cascade', 'meteor', 'raindrop', 'gravity', 'fallout', 'descent', 'horizon', 'skyfall',
  'breeze', 'cloud', 'summit', 'aurora', 'tempest', 'zenith', 'avalanche', 'nebula',
  'matrix', 'glacier', 'vortex', 'stream', 'cascade', 'current', 'echo', 'prism'
];

export const FallingWordsGame: React.FC<FallingWordsGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [lives, setLives] = useState<number>(3);
  const [score, setScore] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [wordsCleared, setWordsCleared] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);

  const [fallingWords, setFallingWords] = useState<FallingWord[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');

  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const loopRef = useRef<NodeJS.Timeout | null>(null);
  const spawnRef = useRef<NodeJS.Timeout | null>(null);

  const scoreRef = useRef(score);
  scoreRef.current = score;
  const wordsClearedRef = useRef(wordsCleared);
  wordsClearedRef.current = wordsCleared;
  const levelRef = useRef(level);
  levelRef.current = level;
  const comboRef = useRef(combo);
  comboRef.current = combo;

  const finishGame = useCallback(() => {
    if (loopRef.current) clearInterval(loopRef.current);
    if (spawnRef.current) clearInterval(spawnRef.current);

    setIsPlaying(false);
    setIsGameOver(true);

    const duration = Math.max(1, (Date.now() - startTime) / 1000);
    const finalWpm = calculateWpm(correctKeystrokes, duration);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const currentScore = scoreRef.current;
    const currentCleared = wordsClearedRef.current;
    const currentLevel = levelRef.current;
    const xpReward = Math.round(40 + currentScore * 0.12 + (currentCleared * 4));

    if (currentScore >= 800) {
      confetti({ particleCount: 70, spread: 60 });
      sound.playLevelUp();
    } else {
      sound.playError();
    }

    const record: GameScoreRecord = {
      id: `falling-${Date.now()}`,
      gameId: 'falling',
      timestamp: Date.now(),
      score: currentScore,
      wpm: finalWpm,
      accuracy: finalAcc,
      level: currentLevel,
      details: `${currentCleared} Words Cleared • Level ${currentLevel} • Score: ${currentScore}`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, onGameOver]);

  const spawnFallingWord = useCallback(() => {
    const word = CASCADE_WORDS[Math.floor(Math.random() * CASCADE_WORDS.length)];
    const isSpecial = Math.random() < 0.15;
    const currentLvl = levelRef.current;
    const speed = 0.5 + currentLvl * 0.15 + (isSpecial ? 0.2 : 0);
    const xPos = 12 + Math.floor(Math.random() * 70);

    const newWord: FallingWord = {
      id: `fw-${Date.now()}-${Math.random()}`,
      word,
      x: xPos,
      y: 0,
      speed,
      isSpecial
    };

    setFallingWords(prev => {
      if (prev.length >= 6) return prev;
      return [...prev, newWord];
    });
  }, []);

  const startGame = useCallback(() => {
    setLives(3);
    setScore(0);
    setLevel(1);
    setWordsCleared(0);
    setCombo(0);
    setFallingWords([]);
    setCurrentInput('');
    setIsGameOver(false);
    setIsPlaying(true);
    setStartTime(Date.now());
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);

    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, []);

  // Spawn timer
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      spawnFallingWord();
      const intervalMs = Math.max(1600, 3000 - level * 250);
      spawnRef.current = setInterval(() => {
        spawnFallingWord();
      }, intervalMs);
    }
    return () => {
      if (spawnRef.current) clearInterval(spawnRef.current);
    };
  }, [isPlaying, isGameOver, level, spawnFallingWord]);

  // Falling physics loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      loopRef.current = setInterval(() => {
        setFallingWords(prev => {
          let livesLost = 0;
          const survivors: FallingWord[] = [];

          for (const item of prev) {
            const nextY = item.y + item.speed * 0.55;
            if (nextY >= 88) {
              // Word touched ground!
              livesLost += 1;
              sound.playError();
            } else {
              survivors.push({ ...item, y: nextY });
            }
          }

          if (livesLost > 0) {
            setCombo(0);
            setLives(l => {
              const nextL = l - livesLost;
              if (nextL <= 0) {
                setTimeout(() => finishGame(), 20);
                return 0;
              }
              return nextL;
            });
          }

          return survivors;
        });
      }, 100);
    }
    return () => {
      if (loopRef.current) clearInterval(loopRef.current);
    };
  }, [isPlaying, isGameOver, finishGame]);

  const checkAndClearWord = (typedWord: string) => {
    const cleaned = typedWord.trim().toLowerCase();
    if (!cleaned) return false;

    let matched = false;
    setFallingWords(prev => {
      const matchIdx = prev.findIndex(w => w.word.toLowerCase() === cleaned);
      if (matchIdx !== -1) {
        matched = true;
        sound.playSuccess();
        const target = prev[matchIdx];
        const pts = (target.isSpecial ? 200 : 90) + comboRef.current * 15;

        setScore(s => s + pts);
        setWordsCleared(wc => {
          const nextWc = wc + 1;
          if (nextWc % 7 === 0) {
            setLevel(lvl => lvl + 1);
            sound.playLevelUp();
          }
          return nextWc;
        });

        setCombo(c => {
          const nextC = c + 1;
          sound.playCombo(nextC);
          return nextC;
        });

        return prev.filter((_, idx) => idx !== matchIdx);
      }
      return prev;
    });

    if (matched) {
      setCurrentInput('');
    }
    return matched;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCurrentInput(val);
    checkAndClearWord(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const matched = checkAndClearWord(currentInput);
      if (!matched && currentInput.trim().length > 0) {
        sound.playError();
        setCombo(0);
        setCurrentInput('');
      }
      return;
    }

    if (e.key === 'Backspace') {
      sound.playKeyClick();
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      setTotalKeystrokes(t => t + 1);
      const testBuffer = (currentInput + e.key).toLowerCase();
      const hasPrefix = fallingWords.some(w => w.word.toLowerCase().startsWith(testBuffer));

      if (hasPrefix) {
        sound.playKeyClick();
        setCorrectKeystrokes(c => c + 1);
      } else {
        sound.playError();
      }
    }
  };

  // Window global focus keeper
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
    <div id="falling-words-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5 shadow-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] uppercase tracking-widest font-mono mb-2">
            <ArrowDown className="w-3 h-3" />
            <span>Cascade Defense</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Falling Words</h1>
          <p className="text-xs text-white/40 mt-0.5">Type descending word fragments before they impact the baseline.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-falling-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Start Cascade</span>
            </button>
          )}

          <button
            id="exit-falling-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-4 gap-3">
        {/* Lives */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Heart className="w-3 h-3 text-rose-400" />
            <span>Lives</span>
          </div>
          <div className="mt-1 flex items-center justify-center gap-1">
            {[1, 2, 3].map(i => (
              <span key={i} className={`text-base ${i <= lives ? 'text-rose-400' : 'text-white/10'}`}>
                ❤️
              </span>
            ))}
          </div>
        </div>

        {/* Score */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Score</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">{score}</div>
        </div>

        {/* Level */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Award className="w-3 h-3 text-cyan-400" />
            <span>Level</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-cyan-400 font-mono">{level}</div>
        </div>

        {/* Combo */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Flame className="w-3 h-3 text-orange-400" />
            <span>Streak</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-orange-400 font-mono">{combo}x</div>
        </div>
      </div>

      {/* Main Cascade Sky Arena */}
      <div
        id="falling-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative p-6 rounded-xl bg-[#06080e] border border-blue-950/40 shadow-2xl cursor-text h-[360px] overflow-hidden flex flex-col justify-between"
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

        {/* Falling Words Arena */}
        <div className="relative flex-1 w-full pointer-events-none">
          {fallingWords.map(w => {
            const cleanedInput = currentInput.toLowerCase();
            const isMatchingPrefix = cleanedInput.length > 0 && w.word.toLowerCase().startsWith(cleanedInput);
            const matchedPart = isMatchingPrefix ? w.word.slice(0, cleanedInput.length) : '';
            const remainingPart = isMatchingPrefix ? w.word.slice(cleanedInput.length) : w.word;

            return (
              <div
                key={w.id}
                className="absolute transition-all duration-100 flex items-center gap-1.5"
                style={{ top: `${w.y}%`, left: `${w.x}%` }}
              >
                <div
                  className={`px-3 py-1 rounded-lg font-mono text-xs font-bold border transition-colors shadow-lg ${
                    isMatchingPrefix
                      ? 'bg-blue-500/30 border-blue-400 text-white shadow-[0_0_15px_#3b82f6]'
                      : w.isSpecial
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-black/80 border-white/20 text-white/90'
                  }`}
                >
                  {isMatchingPrefix ? (
                    <>
                      <span className="text-cyan-300 underline font-bold">{matchedPart}</span>
                      <span className="text-white/80">{remainingPart}</span>
                    </>
                  ) : (
                    <span>{w.word}</span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Red Impact Perimeter Baseline */}
          <div className="absolute bottom-0 left-0 right-0 h-4 border-t-2 border-dashed border-rose-500/50 bg-rose-950/20 flex items-center justify-center">
            <span className="font-mono text-[9px] uppercase tracking-widest text-rose-400/80">
              IMPACT GROUND PERIMETER
            </span>
          </div>
        </div>

        {/* Non-playing Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center space-y-3 p-6 text-center">
            <div className="text-4xl">🌠</div>
            <h3 className="font-editorial text-2xl font-light text-white">Cascade Defense</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Type the descending words before they crash through the bottom boundary.
            </p>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Start Cascade
            </button>
          </div>
        )}
      </div>

      {/* Input Display Bar */}
      {isPlaying && (
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-1.5 cursor-text hover:border-blue-500/30 transition-colors"
        >
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/40 font-mono">
            <span>Interceptor Cannon Buffer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-blue-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">typing targeted word...</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <div className="text-4xl">💥</div>
          <h2 className="font-editorial text-3xl font-light text-white">Ground Perimeter Breached</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Words Destroyed: <strong className="text-white">{wordsCleared}</strong></span>
            <span>Level Reached: <strong className="text-white">{level}</strong></span>
            <span>Total Score: <strong className="text-white">{score}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Cascade Again</span>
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
