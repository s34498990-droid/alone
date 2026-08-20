import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  RotateCcw,
  Play,
  Car,
  Flame,
  Zap,
  Clock,
  Sparkles
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface TypingRaceGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

const RACE_WORDS = [
  'accelerate', 'velocity', 'champion', 'circuit', 'overdrive', 'turbo',
  'speedometer', 'traction', 'engine', 'ignition', 'finish', 'victory',
  'pavement', 'horizon', 'steer', 'gearbox', 'momentum', 'highway',
  'throttle', 'drift', 'cylinder', 'rapid', 'lightning', 'asphalt',
  'apex', 'podium', 'formula', 'supercharger', 'exhaust', 'telemetry'
];

interface CarRacer {
  id: string;
  name: string;
  color: string;
  progress: number; // 0 to 100
  speed: number;
  isPlayer: boolean;
}

export const TypingRaceGame: React.FC<TypingRaceGameProps> = ({ onGameOver, onExit }) => {
  const [raceLength, setRaceLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const [promptWords, setPromptWords] = useState<string[]>([]);
  const [currentWordIdx, setCurrentWordIdx] = useState<number>(0);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [combo, setCombo] = useState<number>(0);

  const [racers, setRacers] = useState<CarRacer[]>([]);
  const [playerRank, setPlayerRank] = useState<number>(1);
  const [startTime, setStartTime] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const aiIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const wordCountTarget = raceLength === 'short' ? 15 : raceLength === 'medium' ? 25 : 35;

  const startRace = useCallback(() => {
    const generated: string[] = [];
    for (let i = 0; i < wordCountTarget; i++) {
      generated.push(RACE_WORDS[Math.floor(Math.random() * RACE_WORDS.length)]);
    }
    setPromptWords(generated);
    setCurrentWordIdx(0);
    setCurrentInput('');
    setCombo(0);
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setIsFinished(false);
    setIsPlaying(true);
    setStartTime(Date.now());

    const initialRacers: CarRacer[] = [
      { id: 'p1', name: 'You (Player)', color: '#06b6d4', progress: 0, speed: 0, isPlayer: true },
      { id: 'ai1', name: 'Apex Nitro', color: '#f43f5e', progress: 0, speed: 0, isPlayer: false },
      { id: 'ai2', name: 'Veloce Viper', color: '#fb923c', progress: 0, speed: 0, isPlayer: false },
      { id: 'ai3', name: 'Ghost Rider', color: '#a855f7', progress: 0, speed: 0, isPlayer: false }
    ];
    setRacers(initialRacers);
    setPlayerRank(1);

    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, [wordCountTarget]);

  // Finish Race Handler
  const completeRace = useCallback((finalRank: number) => {
    if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    setIsFinished(true);
    setIsPlaying(false);

    const duration = Math.max(1, (Date.now() - startTime) / 1000);
    const finalWpm = calculateWpm(correctKeystrokes, duration);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const xpReward = finalRank === 1 ? 150 : finalRank === 2 ? 100 : 60;

    if (finalRank === 1) {
      confetti({ particleCount: 70, spread: 60 });
      sound.playLevelUp();
    } else {
      sound.playSuccess();
    }

    const record: GameScoreRecord = {
      id: `race-${Date.now()}`,
      gameId: 'race',
      timestamp: Date.now(),
      score: Math.round((100 / finalRank) * 10 + finalWpm * 5),
      wpm: finalWpm,
      accuracy: finalAcc,
      level: finalRank === 1 ? 3 : 1,
      details: `${finalRank === 1 ? '🏆 1st Place' : `${finalRank}th Place`} • ${finalWpm} WPM`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, onGameOver]);

  // AI Opponents progression loop
  useEffect(() => {
    if (isPlaying && !isFinished) {
      const baseAiSpeed = difficulty === 'easy' ? 0.45 : difficulty === 'medium' ? 0.75 : 1.1;

      aiIntervalRef.current = setInterval(() => {
        setRacers(prev => {
          const updated = prev.map(racer => {
            if (racer.isPlayer) return racer;
            const delta = (baseAiSpeed + (Math.random() * 0.4 - 0.2));
            const newProg = Math.min(100, racer.progress + delta);
            return { ...racer, progress: newProg };
          });

          const sorted = [...updated].sort((a, b) => b.progress - a.progress);
          const pRank = sorted.findIndex(r => r.isPlayer) + 1;
          setPlayerRank(pRank);

          return updated;
        });
      }, 200);
    }
    return () => {
      if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    };
  }, [isPlaying, isFinished, difficulty]);

  const advanceWord = useCallback(() => {
    sound.playSuccess();
    const nextIdx = currentWordIdx + 1;
    setCurrentWordIdx(nextIdx);
    setCurrentInput('');
    setCombo(c => c + 1);

    const newPlayerProgress = Math.min(100, Math.round((nextIdx / promptWords.length) * 100));

    setRacers(prev => {
      const nextRacers = prev.map(r => r.isPlayer ? { ...r, progress: newPlayerProgress } : r);
      const sorted = [...nextRacers].sort((a, b) => b.progress - a.progress);
      const rank = sorted.findIndex(r => r.isPlayer) + 1;
      setPlayerRank(rank);
      return nextRacers;
    });

    if (nextIdx >= promptWords.length) {
      completeRace(playerRank);
    }
  }, [currentWordIdx, promptWords.length, playerRank, completeRace]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const currentTarget = promptWords[currentWordIdx];
    if (!currentTarget) return;

    if (val.trim().toLowerCase() === currentTarget.toLowerCase()) {
      advanceWord();
    } else {
      setCurrentInput(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isFinished) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const currentTarget = promptWords[currentWordIdx];
      if (currentInput.trim().toLowerCase() === currentTarget?.toLowerCase()) {
        advanceWord();
      } else {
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
      const currentTarget = promptWords[currentWordIdx];
      const expectedChar = currentTarget?.[currentInput.length];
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
    if (!isPlaying || isFinished) return;

    const handleGlobalKey = (e: KeyboardEvent) => {
      if (document.activeElement !== inputRef.current) {
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isPlaying, isFinished]);

  const targetWord = promptWords[currentWordIdx] || '';

  return (
    <div id="typing-race-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Game Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Car className="w-3 h-3 text-cyan-400" />
            <span>Multiplayer AI Race</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Typing Race GP</h1>
          <p className="text-xs text-white/40 mt-0.5">Type words accurately to accelerate past rivals on the circuit.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <>
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-[#0d0d0d] border border-white/10 text-xs font-mono uppercase tracking-wider text-white"
              >
                <option value="easy">Easy AI</option>
                <option value="medium">Pro AI</option>
                <option value="hard">Master AI</option>
              </select>

              <select
                value={raceLength}
                onChange={e => setRaceLength(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-[#0d0d0d] border border-white/10 text-xs font-mono uppercase tracking-wider text-white"
              >
                <option value="short">Short (15 words)</option>
                <option value="medium">Standard (25 words)</option>
                <option value="long">Grand Prix (35 words)</option>
              </select>

              <button
                id="start-race-btn"
                onClick={startRace}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>Start Race</span>
              </button>
            </>
          )}

          <button
            id="exit-race-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-4 gap-3">
        {/* Rank */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Trophy className="w-3 h-3 text-cyan-400" />
            <span>Position</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-cyan-400 font-mono">
            #{playerRank} <span className="text-xs text-white/40">/ 4</span>
          </div>
        </div>

        {/* Progress */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Zap className="w-3 h-3 text-white/60" />
            <span>Lap Progress</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">
            {currentWordIdx} <span className="text-xs text-white/40">/ {promptWords.length || wordCountTarget}</span>
          </div>
        </div>

        {/* Combo */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Flame className="w-3 h-3 text-orange-400" />
            <span>Nitro Combo</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-orange-400 font-mono">{combo}x</div>
        </div>

        {/* Accuracy */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>Accuracy</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-emerald-400 font-mono">
            {calculateAccuracy(correctKeystrokes, totalKeystrokes)}%
          </div>
        </div>
      </div>

      {/* Race Track Lanes */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/10 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between text-xs text-white/40 font-mono border-b border-white/5 pb-2">
          <span>🏁 START LINE</span>
          <span>CHECKPOINT (50%)</span>
          <span>🏆 FINISH LINE</span>
        </div>

        <div className="space-y-3">
          {racers.map(r => (
            <div key={r.id} className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className={r.isPlayer ? 'text-cyan-400 font-bold' : 'text-white/60'}>
                  {r.name}
                </span>
                <span className="text-white/40">{Math.round(r.progress)}%</span>
              </div>
              <div className="relative h-6 bg-white/5 rounded-lg overflow-hidden border border-white/5">
                <div
                  className="absolute top-0 bottom-0 left-0 transition-all duration-200 rounded-lg flex items-center justify-end pr-2"
                  style={{
                    width: `${Math.max(6, r.progress)}%`,
                    backgroundColor: r.color,
                    opacity: r.isPlayer ? 0.9 : 0.6
                  }}
                >
                  <Car className="w-3.5 h-3.5 text-black -rotate-90" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Typing Track Prompt Box */}
      <div
        id="race-typing-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-6 shadow-2xl cursor-text min-h-[200px] flex flex-col items-center justify-center"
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
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              Word #{currentWordIdx + 1} of {promptWords.length}
            </div>

            {/* Target Word with Letter Highlighting */}
            <div className="font-mono text-5xl font-bold tracking-wider">
              {targetWord.split('').map((char, i) => {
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
                          ? 'text-cyan-400 font-bold'
                          : 'text-rose-400 underline decoration-rose-500'
                        : isCurrent
                        ? 'text-white border-b-2 border-cyan-400'
                        : 'text-white/40'
                    }`}
                  >
                    {char}
                  </span>
                );
              })}
            </div>

            {/* Upcoming Next Words Preview */}
            <div className="flex items-center justify-center gap-2 text-xs font-mono text-white/30 pt-2">
              <span>Next:</span>
              {promptWords.slice(currentWordIdx + 1, currentWordIdx + 5).map((w, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded bg-white/5 text-white/50">{w}</span>
              ))}
            </div>
          </div>
        )}

        {!isPlaying && !isFinished && (
          <div className="space-y-3">
            <div className="text-4xl">🏎️</div>
            <h3 className="font-editorial text-2xl font-light text-white">Grand Prix Circuit</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Select difficulty and length above, then start race to overtake AI opponents!
            </p>
            <button
              onClick={startRace}
              className="px-6 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Start Race
            </button>
          </div>
        )}
      </div>

      {/* Input Display Bar */}
      {isPlaying && (
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-1.5 cursor-text hover:border-cyan-500/30 transition-colors"
        >
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/40 font-mono">
            <span>Throttle Input Buffer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-cyan-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">type target word to accelerate...</span>
            )}
          </div>
        </div>
      )}

      {/* Finish Screen */}
      {isFinished && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <h2 className="font-editorial text-3xl font-light text-white">Race Concluded!</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Final Rank: <strong className="text-cyan-400 font-bold">#{playerRank}</strong></span>
            <span>Speed: <strong className="text-white">{calculateWpm(correctKeystrokes, Math.max(1, (Date.now() - startTime) / 1000))} WPM</strong></span>
            <span>Accuracy: <strong className="text-white">{calculateAccuracy(correctKeystrokes, totalKeystrokes)}%</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startRace}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Race Again</span>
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
