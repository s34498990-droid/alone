import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Eye,
  RotateCcw,
  Play,
  Zap,
  Flame,
  Award,
  Sparkles,
  Sword
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { sound } from '../../utils/sound';

interface KeyboardNinjaGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

const NINJA_PROMPTS = [
  'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p',
  'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l',
  'z', 'x', 'c', 'v', 'b', 'n', 'm',
  'cut', 'slash', 'blade', 'strike', 'shadow', 'ninja', 'shuriken', 'reflex', 'katana', 'swift'
];

export const KeyboardNinjaGame: React.FC<KeyboardNinjaGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const [roundsLeft, setRoundsLeft] = useState<number>(20);
  const [score, setScore] = useState<number>(0);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [promptSpawnTime, setPromptSpawnTime] = useState<number>(0);
  const [slashActive, setSlashActive] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const spawnPrompt = () => {
    const p = NINJA_PROMPTS[Math.floor(Math.random() * NINJA_PROMPTS.length)];
    setCurrentPrompt(p);
    setCurrentInput('');
    setPromptSpawnTime(Date.now());
  };

  const startGame = useCallback(() => {
    setRoundsLeft(20);
    setScore(0);
    setReactionTimes([]);
    setIsGameOver(false);
    setIsPlaying(true);
    spawnPrompt();

    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, []);

  const finishGame = useCallback((finalReactionTimes: number[], finalScore: number) => {
    setIsPlaying(false);
    setIsGameOver(true);

    const avgReaction = finalReactionTimes.length > 0
      ? Math.round(finalReactionTimes.reduce((a, b) => a + b, 0) / finalReactionTimes.length)
      : 500;

    const finalWpm = Math.round(60000 / Math.max(100, avgReaction * 5));
    const xpReward = Math.round(60 + finalScore * 0.1);

    if (finalScore >= 1200) {
      confetti({ particleCount: 70, spread: 60 });
      sound.playLevelUp();
    } else {
      sound.playSuccess();
    }

    const record: GameScoreRecord = {
      id: `ninja-${Date.now()}`,
      gameId: 'ninja',
      timestamp: Date.now(),
      score: finalScore,
      wpm: finalWpm,
      accuracy: 98,
      level: 1,
      details: `Avg Reaction: ${avgReaction}ms • Score: ${finalScore}`
    };

    onGameOver(record, xpReward);
  }, [onGameOver]);

  const triggerSlash = useCallback((timeTaken: number) => {
    setSlashActive(true);
    setTimeout(() => setSlashActive(false), 200);

    sound.playSuccess();
    const pts = Math.max(20, Math.round(1500 - timeTaken * 1.5));
    const nextScores = score + pts;
    const nextTimes = [...reactionTimes, timeTaken];

    setScore(nextScores);
    setReactionTimes(nextTimes);
    setCurrentInput('');

    if (roundsLeft <= 1) {
      finishGame(nextTimes, nextScores);
    } else {
      setRoundsLeft(r => r - 1);
      spawnPrompt();
    }
  }, [score, reactionTimes, roundsLeft, finishGame]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCurrentInput(val);

    if (val.trim().toLowerCase() === currentPrompt.toLowerCase()) {
      const timeTaken = Date.now() - promptSpawnTime;
      triggerSlash(timeTaken);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (currentPrompt.length === 1) {
      if (e.key.toLowerCase() === currentPrompt.toLowerCase()) {
        e.preventDefault();
        const timeTaken = Date.now() - promptSpawnTime;
        triggerSlash(timeTaken);
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        sound.playError();
      }
      return;
    }

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (currentInput.trim().toLowerCase() === currentPrompt.toLowerCase()) {
        const timeTaken = Date.now() - promptSpawnTime;
        triggerSlash(timeTaken);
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

  const avgReactionSoFar = reactionTimes.length > 0
    ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
    : 0;

  return (
    <div id="keyboard-ninja-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Eye className="w-3 h-3 text-emerald-400" />
            <span>Reflex Slicing Dojo</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Keyboard Ninja</h1>
          <p className="text-xs text-white/40 mt-0.5">Slice flash reflex prompts with split-second neural precision.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-ninja-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Enter Dojo</span>
            </button>
          )}

          <button
            id="exit-ninja-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-3 gap-3">
        {/* Targets Left */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Sword className="w-3 h-3 text-emerald-400" />
            <span>Targets Left</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">{roundsLeft}</div>
        </div>

        {/* Score */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Score</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">{score}</div>
        </div>

        {/* Avg Reaction */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Avg Reaction</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-cyan-400 font-mono">
            {avgReactionSoFar ? `${avgReactionSoFar}ms` : '--'}
          </div>
        </div>
      </div>

      {/* Ninja Slicing Arena */}
      <div
        id="ninja-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative p-16 rounded-xl bg-[#080808] border border-white/10 text-center space-y-6 shadow-2xl cursor-text min-h-[300px] flex flex-col items-center justify-center overflow-hidden"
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

        {/* Blade Slash Line Animation */}
        {slashActive && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-30">
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent rotate-[-25deg] shadow-[0_0_20px_#10b981] animate-pulse" />
          </div>
        )}

        {isPlaying && (
          <div className="space-y-4 pointer-events-none">
            <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest">
              Strike Target Immediately
            </div>

            <div className="font-mono text-6xl md:text-7xl font-bold tracking-wider text-white">
              {currentPrompt.split('').map((char, i) => {
                const typedChar = currentInput[i];
                const isTyped = i < currentInput.length;
                const isCorrect = isTyped && typedChar.toLowerCase() === char.toLowerCase();

                return (
                  <span
                    key={i}
                    className={`transition-colors ${
                      isTyped
                        ? isCorrect
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                        : 'text-white'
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
            <div className="text-4xl">⚔️</div>
            <h3 className="font-editorial text-2xl font-light text-white">Reflex Slicing Trial</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Single characters and words will flash onto the screen. Strike your keyboard as fast as humanly possible.
            </p>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Start Dojo Trial
            </button>
          </div>
        )}
      </div>

      {/* Input Display Bar */}
      {isPlaying && (
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-1.5 cursor-text hover:border-emerald-500/30 transition-colors"
        >
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/40 font-mono">
            <span>Katana Reflex Ready</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-emerald-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">press target key now!</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <h2 className="font-editorial text-3xl font-light text-white">Trial Completed</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Average Reaction: <strong className="text-emerald-400">{avgReactionSoFar}ms</strong></span>
            <span>Final Score: <strong className="text-white">{score}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Trial</span>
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
