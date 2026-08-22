import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Car,
  RotateCcw,
  Play,
  Trophy,
  Gauge,
  Sparkles,
  Zap,
  Flag,
  Flame
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface TypingRaceGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

const RACE_WORDS = [
  'velocity', 'turbo', 'engine', 'circuit', 'driver', 'champion', 'piston', 'ignition',
  'speedway', 'accelerate', 'traction', 'aerodynamic', 'corner', 'apex', 'overtake',
  'asphalt', 'gearshift', 'formula', 'throttle', 'horsepower', 'drift', 'finish',
  'boost', 'sector', 'telemetry', 'grid', 'monaco', 'podium', 'grandprix', 'steer'
];

interface Competitor {
  id: string;
  name: string;
  avatar: string;
  color: string;
  progress: number; // 0 to 100
  speedWpm: number;
}

export const TypingRaceGame: React.FC<TypingRaceGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [raceLevel, setRaceLevel] = useState<number>(1); // 1 = Club, 2 = Pro, 3 = Grand Prix

  const [promptWords, setPromptWords] = useState<string[]>([]);
  const [currentWordIdx, setCurrentWordIdx] = useState<number>(0);
  const [currentInput, setCurrentInput] = useState<string>('');

  const [playerProgress, setPlayerProgress] = useState<number>(0);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [playerRank, setPlayerRank] = useState<number>(1);

  const [startTime, setStartTime] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const aiIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Setup prompt words
  const setupWords = useCallback(() => {
    const shuffled = [...RACE_WORDS].sort(() => 0.5 - Math.random());
    const count = raceLevel === 1 ? 16 : raceLevel === 2 ? 22 : 28;
    const selected = shuffled.slice(0, count);
    setPromptWords(selected);
    setCurrentWordIdx(0);
    setCurrentInput('');
    setPlayerProgress(0);
  }, [raceLevel]);

  // Setup AI competitors
  const setupCompetitors = useCallback(() => {
    const aiBaseSpeed = raceLevel === 1 ? 40 : raceLevel === 2 ? 65 : 85;
    const botList: Competitor[] = [
      {
        id: 'bot-1',
        name: 'Veloce AI',
        avatar: '🏎️',
        color: 'from-amber-500 to-red-500',
        progress: 0,
        speedWpm: aiBaseSpeed + (Math.random() * 8 - 4)
      },
      {
        id: 'bot-2',
        name: 'Apex Bot',
        avatar: '⚡',
        color: 'from-blue-500 to-cyan-400',
        progress: 0,
        speedWpm: aiBaseSpeed - 5 + (Math.random() * 8 - 4)
      },
      {
        id: 'bot-3',
        name: 'Phantom Driver',
        avatar: '🔥',
        color: 'from-purple-500 to-pink-500',
        progress: 0,
        speedWpm: aiBaseSpeed - 12 + (Math.random() * 8 - 4)
      }
    ];
    setCompetitors(botList);
  }, [raceLevel]);

  const startRace = useCallback(() => {
    setupWords();
    setupCompetitors();
    setIsGameOver(false);
    setIsPlaying(true);
    setStartTime(Date.now());
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setPlayerRank(1);

    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, [setupWords, setupCompetitors]);

  const completeRace = useCallback((finalRank: number) => {
    if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    setIsPlaying(false);
    setIsGameOver(true);

    const durationSec = Math.max(1, (Date.now() - startTime) / 1000);
    const finalWpm = calculateWpm(correctKeystrokes, durationSec);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const score = Math.max(10, Math.round(finalWpm * 10 + (finalRank === 1 ? 500 : finalRank === 2 ? 300 : 150)));
    const xpReward = Math.round(40 + finalWpm * 1.2 + (finalRank === 1 ? 80 : 30));

    if (finalRank === 1) {
      confetti({ particleCount: 90, spread: 70 });
      sound.playLevelUp();
    } else {
      sound.playSuccess();
    }

    const record: GameScoreRecord = {
      id: `race-${Date.now()}`,
      gameId: 'race',
      timestamp: Date.now(),
      score,
      wpm: finalWpm,
      accuracy: finalAcc,
      level: raceLevel,
      details: `Rank #${finalRank} • ${finalWpm} WPM • Lv ${raceLevel}`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, raceLevel, onGameOver]);

  // AI loop
  useEffect(() => {
    if (isPlaying && !isGameOver && promptWords.length > 0) {
      aiIntervalRef.current = setInterval(() => {
        setCompetitors(prev => {
          return prev.map(bot => {
            if (bot.progress >= 100) return bot;
            const inc = (bot.speedWpm / 60) * 0.45 * (100 / Math.max(1, promptWords.length * 5));
            const nextProgress = Math.min(100, bot.progress + inc);
            return { ...bot, progress: nextProgress };
          });
        });
      }, 250);
    }
    return () => {
      if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    };
  }, [isPlaying, isGameOver, promptWords.length]);

  // Rank tracker
  useEffect(() => {
    if (!isPlaying) return;
    const allProgresses = [
      { id: 'player', progress: playerProgress },
      ...competitors.map(c => ({ id: c.id, progress: c.progress }))
    ].sort((a, b) => b.progress - a.progress);

    const myRank = allProgresses.findIndex(p => p.id === 'player') + 1;
    setPlayerRank(myRank);

    // Check if player reached finish line
    if (playerProgress >= 100 && isPlaying && !isGameOver) {
      completeRace(myRank);
    }
  }, [playerProgress, competitors, isPlaying, isGameOver, completeRace]);

  const advanceWord = () => {
    sound.playSuccess();
    const nextIdx = currentWordIdx + 1;
    setCurrentWordIdx(nextIdx);
    setCurrentInput('');

    const newProg = Math.min(100, Math.round((nextIdx / promptWords.length) * 100));
    setPlayerProgress(newProg);

    if (nextIdx >= promptWords.length) {
      setPlayerProgress(100);
      completeRace(playerRank);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const currentTarget = promptWords[currentWordIdx];
    if (!currentTarget) return;

    // Check if full word matches
    if (val.trim().toLowerCase() === currentTarget.toLowerCase()) {
      advanceWord();
    } else {
      setCurrentInput(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;
    const currentTarget = promptWords[currentWordIdx];
    if (!currentTarget) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (currentInput.trim().toLowerCase() === currentTarget.toLowerCase()) {
        advanceWord();
      } else {
        sound.playError();
      }
      return;
    }

    if (e.key === 'Backspace') {
      sound.playKeyClick();
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      setTotalKeystrokes(t => t + 1);
      const expectedChar = currentTarget[currentInput.length];
      if (e.key.toLowerCase() === expectedChar?.toLowerCase()) {
        sound.playKeyClick();
        setCorrectKeystrokes(c => c + 1);
      } else {
        sound.playError();
      }
    }
  };

  // Window focus keeper while race is live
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

  const currentWpm = isPlaying
    ? calculateWpm(correctKeystrokes, Math.max(1, (Date.now() - startTime) / 1000))
    : 0;

  return (
    <div id="typing-race-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5 shadow-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Car className="w-3 h-3" />
            <span>Circuit Grand Prix</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Typing Race GP</h1>
          <p className="text-xs text-white/40 mt-0.5">Compete against dynamic AI racers on the high-speed track.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <div className="flex items-center gap-1 p-1 bg-[#0d0d0d] border border-white/5 rounded-lg text-xs font-mono">
              {[
                { lvl: 1, label: 'Club' },
                { lvl: 2, label: 'Pro' },
                { lvl: 3, label: 'GP' }
              ].map(item => (
                <button
                  key={item.lvl}
                  onClick={() => setRaceLevel(item.lvl)}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    raceLevel === item.lvl ? 'bg-white text-black font-semibold' : 'text-white/40 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {!isPlaying && (
            <button
              id="start-race-btn"
              onClick={startRace}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Start Race</span>
            </button>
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

      {/* Race Track Canvas Container */}
      <div className="p-6 rounded-xl bg-[#080808] border border-white/10 space-y-4 shadow-2xl">
        {/* Leaderboard status banner */}
        <div className="flex items-center justify-between text-xs font-mono text-white/50 border-b border-white/5 pb-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-white">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Current Position: <strong className="text-cyan-400 text-sm">P{playerRank}</strong> / 4</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-white/40" />
              <span>Speed: <strong className="text-white">{currentWpm} WPM</strong></span>
            </span>
            <span className="flex items-center gap-1">
              <Flag className="w-3.5 h-3.5 text-emerald-400" />
              <span>Lap: <strong className="text-white">{playerProgress}%</strong></span>
            </span>
          </div>
        </div>

        {/* 4 Race Lanes */}
        <div className="space-y-3 py-2">
          {/* Player Lane */}
          <div className="relative p-2.5 rounded-lg bg-cyan-950/20 border border-cyan-500/30 overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300 mb-1">
              <span className="font-bold flex items-center gap-1">🏎️ YOU (Player)</span>
              <span>{playerProgress}%</span>
            </div>
            <div className="h-4 bg-black/50 rounded-full overflow-hidden border border-white/10 relative">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-all duration-200 rounded-full"
                style={{ width: `${Math.max(4, playerProgress)}%` }}
              />
            </div>
          </div>

          {/* AI Competitor Lanes */}
          {competitors.map(bot => (
            <div key={bot.id} className="relative p-2.5 rounded-lg bg-white/[0.02] border border-white/5 overflow-hidden">
              <div className="flex items-center justify-between text-[11px] font-mono text-white/50 mb-1">
                <span>{bot.avatar} {bot.name} ({Math.round(bot.speedWpm)} WPM)</span>
                <span>{Math.round(bot.progress)}%</span>
              </div>
              <div className="h-3 bg-black/40 rounded-full overflow-hidden border border-white/5 relative">
                <div
                  className={`h-full bg-gradient-to-r ${bot.color} opacity-70 transition-all duration-300 rounded-full`}
                  style={{ width: `${Math.max(4, bot.progress)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Word Typing Arena */}
      <div
        id="race-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative p-10 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-6 shadow-2xl cursor-text min-h-[220px] flex flex-col items-center justify-center"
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

        {isPlaying && promptWords.length > 0 && (
          <div className="space-y-4 pointer-events-none">
            <div className="flex items-center justify-center gap-2 flex-wrap max-w-2xl mx-auto">
              {promptWords.map((word, idx) => {
                const isPassed = idx < currentWordIdx;
                const isCurrent = idx === currentWordIdx;

                return (
                  <span
                    key={idx}
                    className={`font-mono text-lg transition-colors px-2 py-1 rounded ${
                      isPassed
                        ? 'text-white/20 line-through'
                        : isCurrent
                        ? 'text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/30 text-2xl'
                        : 'text-white/40'
                    }`}
                  >
                    {word}
                  </span>
                );
              })}
            </div>

            {/* Sub text input buffer indicator */}
            <div className="font-mono text-sm text-white/50 pt-2">
              Type: <strong className="text-cyan-300">{promptWords[currentWordIdx]}</strong>
              <span className="ml-3 text-white/30">Buffer: "{currentInput}"</span>
            </div>
          </div>
        )}

        {!isPlaying && !isGameOver && (
          <div className="space-y-3">
            <div className="text-4xl">🏎️</div>
            <h3 className="font-editorial text-2xl font-light text-white">Circuit Grand Prix</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Type the stream of racing terms accurately to accelerate your vehicle and take P1!
            </p>
            <button
              onClick={startRace}
              className="px-6 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Start Race Now
            </button>
          </div>
        )}
      </div>

      {/* Game Over Modal / Result */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <div className="text-4xl">
            {playerRank === 1 ? '🥇' : playerRank === 2 ? '🥈' : playerRank === 3 ? '🥉' : '🏁'}
          </div>
          <h2 className="font-editorial text-3xl font-light text-white">
            {playerRank === 1 ? 'Victory! P1 Champion' : `Race Finished - Position P${playerRank}`}
          </h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Speed: <strong className="text-white">{calculateWpm(correctKeystrokes, Math.max(1, (Date.now() - startTime) / 1000))} WPM</strong></span>
            <span>Accuracy: <strong className="text-white">{calculateAccuracy(correctKeystrokes, totalKeystrokes)}%</strong></span>
            <span>Difficulty: <strong className="text-white">Tier {raceLevel}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startRace}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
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
