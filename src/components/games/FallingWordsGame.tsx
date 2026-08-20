import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Play,
  Heart,
  Zap,
  ArrowDown,
  Layers,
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
  x: number; // percentage 12-82%
  y: number; // percentage 0-85%
  speed: number;
}

const WORD_BANK = [
  'cascade', 'velocity', 'gravity', 'raindrop', 'glacier', 'meteor',
  'starlight', 'crystal', 'flow', 'swift', 'breeze', 'spark',
  'feather', 'quantum', 'zenith', 'nebula', 'avalanche', 'skyline',
  'prism', 'aurora', 'beacon', 'comet', 'horizon', 'pulse', 'vortex',
  'blaze', 'dynamo', 'element', 'flux', 'matrix', 'orbital', 'zenith'
];

export const FallingWordsGame: React.FC<FallingWordsGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const [lives, setLives] = useState<number>(3);
  const [score, setScore] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [combo, setCombo] = useState<number>(0);
  const [wordsCleared, setWordsCleared] = useState<number>(0);

  const [fallingWords, setFallingWords] = useState<FallingWord[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');

  const [startTime, setStartTime] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const loopRef = useRef<NodeJS.Timeout | null>(null);
  const spawnRef = useRef<NodeJS.Timeout | null>(null);

  const spawnWord = useCallback(() => {
    setFallingWords(prev => {
      if (prev.length >= 6) return prev; // Avoid clutter
      const availableWords = WORD_BANK.filter(w => !prev.some(p => p.word === w));
      const word = availableWords.length > 0
        ? availableWords[Math.floor(Math.random() * availableWords.length)]
        : WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];

      const newWord: FallingWord = {
        id: `falling-${Date.now()}-${Math.random()}`,
        word,
        x: 12 + Math.random() * 72,
        y: 2,
        speed: 0.55 + level * 0.22 + Math.random() * 0.15
      };
      return [...prev, newWord];
    });
  }, [level]);

  const startGame = useCallback(() => {
    setLives(3);
    setScore(0);
    setLevel(1);
    setCombo(0);
    setWordsCleared(0);
    setFallingWords([]);
    setCurrentInput('');
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setIsGameOver(false);
    setIsPlaying(true);
    setStartTime(Date.now());

    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, []);

  const finishGame = useCallback((finalScore: number) => {
    if (loopRef.current) clearInterval(loopRef.current);
    if (spawnRef.current) clearInterval(spawnRef.current);
    setIsPlaying(false);
    setIsGameOver(true);

    const duration = Math.max(1, (Date.now() - startTime) / 1000);
    const finalWpm = calculateWpm(correctKeystrokes, duration);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const xpReward = Math.round(40 + finalScore * 0.12 + level * 20);

    sound.playError();

    const record: GameScoreRecord = {
      id: `falling-${Date.now()}`,
      gameId: 'falling',
      timestamp: Date.now(),
      score: finalScore,
      wpm: finalWpm,
      accuracy: finalAcc,
      level,
      details: `${wordsCleared} Words Saved • Level ${level}`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, level, wordsCleared, onGameOver]);

  // Main Falling Loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      loopRef.current = setInterval(() => {
        setFallingWords(prev => {
          let livesLost = 0;
          const remaining: FallingWord[] = [];

          for (const item of prev) {
            const nextY = item.y + item.speed;
            if (nextY >= 84) {
              // Word hit the ground
              livesLost++;
            } else {
              remaining.push({ ...item, y: nextY });
            }
          }

          if (livesLost > 0) {
            sound.playError();
            setCombo(0);
            setLives(l => {
              const nextLives = l - livesLost;
              if (nextLives <= 0) {
                setTimeout(() => finishGame(score), 10);
                return 0;
              }
              return nextLives;
            });
          }

          return remaining;
        });
      }, 100);

      // Spawner
      const spawnRate = Math.max(1200, 2600 - level * 250);
      spawnRef.current = setInterval(() => {
        spawnWord();
      }, spawnRate);

      // Spawn first word right away
      spawnWord();
    }

    return () => {
      if (loopRef.current) clearInterval(loopRef.current);
      if (spawnRef.current) clearInterval(spawnRef.current);
    };
  }, [isPlaying, isGameOver, level, score, spawnWord, finishGame]);

  // Handle word elimination
  const checkAndClearWord = useCallback((input: string) => {
    const cleaned = input.trim().toLowerCase();
    if (!cleaned) return false;

    const matchIdx = fallingWords.findIndex(w => w.word.toLowerCase() === cleaned);
    if (matchIdx !== -1) {
      const matched = fallingWords[matchIdx];
      const pts = matched.word.length * 20 * level * (combo >= 5 ? 2 : 1);
      setScore(s => s + pts);
      setCombo(c => {
        const nextC = c + 1;
        sound.playCombo(nextC);
        return nextC;
      });
      setWordsCleared(c => {
        const nextC = c + 1;
        if (nextC % 6 === 0) {
          setLevel(lvl => lvl + 1);
          sound.playLevelUp();
        }
        return nextC;
      });
      setFallingWords(prev => prev.filter((_, idx) => idx !== matchIdx));
      setCurrentInput('');
      sound.playSuccess();
      return true;
    }
    return false;
  }, [fallingWords, level, combo]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCurrentInput(val);
    checkAndClearWord(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const cleared = checkAndClearWord(currentInput);
      if (!cleared && currentInput.trim().length > 0) {
        sound.playError();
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
      sound.playKeyClick();
      setCorrectKeystrokes(c => c + 1);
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
    <div id="falling-words-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top HUD */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <ArrowDown className="w-3 h-3 text-white/50" />
            <span>Cascade Reflex</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Falling Words</h1>
          <p className="text-xs text-white/40 mt-0.5">Type descending words before they collide with the ground boundary.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-falling-words-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Start Cascade</span>
            </button>
          )}

          <button
            id="exit-falling-words-btn"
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
          <div className="mt-1 flex items-center justify-center gap-1.5 text-base">
            {Array.from({ length: 3 }).map((_, i) => (
              <span key={i} className={i < lives ? 'opacity-100' : 'opacity-20'}>❤️</span>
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
            <Layers className="w-3 h-3 text-white/60" />
            <span>Speed Level</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">Lv {level}</div>
        </div>

        {/* Combo */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Combo</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-cyan-400 font-mono">{combo}x</div>
        </div>
      </div>

      {/* Main Falling Arena */}
      <div
        id="falling-words-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative h-96 rounded-xl bg-[#080808] border border-white/10 overflow-hidden shadow-2xl cursor-text"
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

        {/* Grid Background Lines */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />

        {/* Bottom Ground Threshold */}
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-rose-500/10 border-t border-rose-500/30 flex items-center justify-center pointer-events-none">
          <span className="text-[9px] uppercase tracking-widest text-rose-400/70 font-mono flex items-center gap-2">
            <span>⚠️</span> Impact Zone (Avoid Ground Collision) <span>⚠️</span>
          </span>
        </div>

        {/* Descending Words with Letter-by-Letter Highlight */}
        {fallingWords.map(w => {
          const lowerWord = w.word.toLowerCase();
          const lowerInput = currentInput.trim().toLowerCase();
          const isTargeted = lowerInput && lowerWord.startsWith(lowerInput);
          const matchedLen = isTargeted ? lowerInput.length : 0;

          return (
            <div
              key={w.id}
              className={`absolute px-3 py-1.5 rounded-md border shadow-lg font-mono text-sm tracking-wider transition-all duration-75 select-none pointer-events-none ${
                isTargeted
                  ? 'bg-emerald-950/80 border-emerald-400/70 text-emerald-300 ring-2 ring-emerald-400/30 scale-105'
                  : 'bg-[#141414] border-white/20 text-white'
              }`}
              style={{
                left: `${w.x}%`,
                top: `${w.y}%`,
                transform: 'translateX(-50%)'
              }}
            >
              {isTargeted ? (
                <span>
                  <span className="text-emerald-400 font-bold underline underline-offset-2">
                    {w.word.slice(0, matchedLen)}
                  </span>
                  <span className="text-white/80">{w.word.slice(matchedLen)}</span>
                </span>
              ) : (
                <span>{w.word}</span>
              )}
            </div>
          );
        })}

        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-20">
            <div className="text-center space-y-3 p-6">
              <span className="text-4xl">🌠</span>
              <h3 className="font-editorial text-2xl font-light text-white">Words Falling from Sky</h3>
              <p className="text-xs text-white/40 max-w-xs mx-auto">
                Type words as they fall. They will pop automatically when fully typed!
              </p>
              <button
                onClick={startGame}
                className="px-6 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
              >
                Play Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Input Display Bar */}
      {isPlaying && (
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-1.5 cursor-text hover:border-white/20 transition-colors"
        >
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/40 font-mono">
            <span>Live Keystroke Buffer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-emerald-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">type any falling word...</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <h2 className="font-editorial text-3xl font-light text-white">Cascade Ended</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Words Saved: <strong className="text-white">{wordsCleared}</strong></span>
            <span>Final Score: <strong className="text-white">{score}</strong></span>
            <span>Level Reached: <strong className="text-white">Lv {level}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Play Again</span>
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
