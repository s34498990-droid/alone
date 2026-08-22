import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Rocket,
  RotateCcw,
  Play,
  Shield,
  Flame,
  Award,
  Zap,
  Sparkles
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface SpaceShooterGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

interface AlienShip {
  id: string;
  word: string;
  x: number; // 10 to 80 %
  y: number; // 0 to 100 %
  speed: number;
  isBoss?: boolean;
}

const SPACE_WORDS = [
  'pulsar', 'quasar', 'galaxy', 'meteor', 'nebula', 'cosmos', 'photon', 'vortex',
  'gravity', 'stellar', 'eclipse', 'supernova', 'cruiser', 'shuttle', 'plasma',
  'orbit', 'asteroid', 'starlight', 'interstellar', 'titan', 'quantum', 'apollo'
];

export const SpaceShooterGame: React.FC<SpaceShooterGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [shield, setShield] = useState<number>(100);
  const [score, setScore] = useState<number>(0);
  const [sector, setSector] = useState<number>(1);
  const [shipsDestroyed, setShipsDestroyed] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);

  const [enemies, setEnemies] = useState<AlienShip[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [laserBeam, setLaserBeam] = useState<{ x: number; y: number } | null>(null);

  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);

  const scoreRef = useRef(score);
  scoreRef.current = score;
  const shipsDestroyedRef = useRef(shipsDestroyed);
  shipsDestroyedRef.current = shipsDestroyed;
  const sectorRef = useRef(sector);
  sectorRef.current = sector;
  const comboRef = useRef(combo);
  comboRef.current = combo;

  const finishGame = useCallback(() => {
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);

    setIsPlaying(false);
    setIsGameOver(true);

    const duration = Math.max(1, (Date.now() - startTime) / 1000);
    const finalWpm = calculateWpm(correctKeystrokes, duration);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const currentScore = scoreRef.current;
    const currentDestroyed = shipsDestroyedRef.current;
    const currentSector = sectorRef.current;
    const xpReward = Math.round(50 + currentScore * 0.12 + (currentDestroyed * 5));

    if (currentScore >= 1200) {
      confetti({ particleCount: 80, spread: 60 });
      sound.playLevelUp();
    } else {
      sound.playError();
    }

    const record: GameScoreRecord = {
      id: `space-${Date.now()}`,
      gameId: 'space',
      timestamp: Date.now(),
      score: currentScore,
      wpm: finalWpm,
      accuracy: finalAcc,
      level: currentSector,
      details: `Sector ${currentSector} • ${currentDestroyed} Ships Destroyed • Score: ${currentScore}`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, onGameOver]);

  const spawnAlien = useCallback(() => {
    const word = SPACE_WORDS[Math.floor(Math.random() * SPACE_WORDS.length)];
    const isBoss = Math.random() < 0.15;
    const currentSec = sectorRef.current;
    const speed = 0.45 + currentSec * 0.15 + (isBoss ? 0.2 : 0);
    const xPos = 12 + Math.floor(Math.random() * 70);

    const newShip: AlienShip = {
      id: `ship-${Date.now()}-${Math.random()}`,
      word,
      x: xPos,
      y: 0,
      speed,
      isBoss
    };

    setEnemies(prev => {
      if (prev.length >= 6) return prev;
      return [...prev, newShip];
    });
  }, []);

  const startGame = useCallback(() => {
    setShield(100);
    setScore(0);
    setSector(1);
    setShipsDestroyed(0);
    setCombo(0);
    setEnemies([]);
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

  // Spawn loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      spawnAlien();
      const intervalMs = Math.max(1600, 3000 - sector * 250);
      spawnTimerRef.current = setInterval(() => {
        spawnAlien();
      }, intervalMs);
    }
    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [isPlaying, isGameOver, sector, spawnAlien]);

  // Movement & Shield Damage loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      gameLoopRef.current = setInterval(() => {
        setEnemies(prev => {
          let damageToShield = 0;
          const survivors: AlienShip[] = [];

          for (const ship of prev) {
            const nextY = ship.y + ship.speed * 0.5;
            if (nextY >= 86) {
              damageToShield += ship.isBoss ? 30 : 20;
              sound.playError();
            } else {
              survivors.push({ ...ship, y: nextY });
            }
          }

          if (damageToShield > 0) {
            setCombo(0);
            setShield(s => {
              const nextS = Math.max(0, s - damageToShield);
              if (nextS <= 0) {
                setTimeout(() => finishGame(), 20);
                return 0;
              }
              return nextS;
            });
          }

          return survivors;
        });
      }, 100);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPlaying, isGameOver, finishGame]);

  const checkAndDestroyShip = (typedWord: string) => {
    const cleaned = typedWord.trim().toLowerCase();
    if (!cleaned) return false;

    let matched = false;
    setEnemies(prev => {
      const matchIdx = prev.findIndex(s => s.word.toLowerCase() === cleaned);
      if (matchIdx !== -1) {
        matched = true;
        sound.playSuccess();
        const target = prev[matchIdx];
        const pts = (target.isBoss ? 280 : 120) + comboRef.current * 20;

        // Laser beam visual effect
        setLaserBeam({ x: target.x, y: target.y });
        setTimeout(() => setLaserBeam(null), 250);

        setScore(s => s + pts);
        setShipsDestroyed(sd => {
          const nextSd = sd + 1;
          if (nextSd % 8 === 0) {
            setSector(sec => sec + 1);
            sound.playLevelUp();
          }
          return nextSd;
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
    checkAndDestroyShip(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const matched = checkAndDestroyShip(currentInput);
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
      const hasPrefix = enemies.some(s => s.word.toLowerCase().startsWith(testBuffer));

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
    <div id="space-shooter-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5 shadow-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Rocket className="w-3 h-3" />
            <span>Starfleet Defense</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Space Shooter</h1>
          <p className="text-xs text-white/40 mt-0.5">Fire high-frequency plasma lasers to vaporize incoming alien cruisers.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-space-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Launch Starfighter</span>
            </button>
          )}

          <button
            id="exit-space-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-4 gap-3">
        {/* Shield */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Shield className="w-3 h-3 text-cyan-400" />
            <span>Shield Hull</span>
          </div>
          <div className={`mt-1 font-editorial text-2xl font-light font-mono ${shield <= 30 ? 'text-rose-400' : 'text-cyan-400'}`}>
            {shield}%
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

        {/* Sector */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Rocket className="w-3 h-3 text-violet-400" />
            <span>Sector</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-violet-400 font-mono">{sector}</div>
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

      {/* Deep Space Starfield Battlefield Arena */}
      <div
        id="space-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative p-6 rounded-xl bg-[#05040a] border border-violet-950/40 shadow-2xl cursor-text h-[360px] overflow-hidden flex flex-col justify-between"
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

        {/* Laser Bolt Line */}
        {laserBeam && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-30">
            <line
              x1="50%"
              y1="90%"
              x2={`${laserBeam.x + 4}%`}
              y2={`${laserBeam.y + 4}%`}
              stroke="#a855f7"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-pulse shadow-[0_0_12px_#a855f7]"
            />
          </svg>
        )}

        {/* Alien Fleet Space */}
        <div className="relative flex-1 w-full pointer-events-none">
          {enemies.map(ship => {
            const cleanedInput = currentInput.toLowerCase();
            const isMatchingPrefix = cleanedInput.length > 0 && ship.word.toLowerCase().startsWith(cleanedInput);
            const matchedPart = isMatchingPrefix ? ship.word.slice(0, cleanedInput.length) : '';
            const remainingPart = isMatchingPrefix ? ship.word.slice(cleanedInput.length) : ship.word;

            return (
              <div
                key={ship.id}
                className="absolute transition-all duration-100 flex items-center gap-1.5"
                style={{ top: `${ship.y}%`, left: `${ship.x}%` }}
              >
                <span className="text-2xl filter drop-shadow">
                  {ship.isBoss ? '🛸⚡' : '👾'}
                </span>
                <div
                  className={`px-2.5 py-0.5 rounded font-mono text-xs font-bold border transition-colors shadow-lg ${
                    isMatchingPrefix
                      ? 'bg-violet-500/30 border-violet-400 text-white shadow-[0_0_12px_#8b5cf6]'
                      : ship.isBoss
                      ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                      : 'bg-black/80 border-white/20 text-white/90'
                  }`}
                >
                  {isMatchingPrefix ? (
                    <>
                      <span className="text-violet-300 underline">{matchedPart}</span>
                      <span className="text-white/80">{remainingPart}</span>
                    </>
                  ) : (
                    <span>{ship.word}</span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Player Starfighter at bottom center */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <span className="text-3xl animate-bounce">🚀</span>
            <div className="w-16 h-1 bg-cyan-400 rounded-full shadow-[0_0_8px_#22d3ee]" />
          </div>
        </div>

        {/* Non-playing Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center space-y-3 p-6 text-center">
            <div className="text-4xl">🚀</div>
            <h3 className="font-editorial text-2xl font-light text-white">Deep Space Defense</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Type incoming alien ship identifiers to fire targeted plasma lasers and defend starfleet.
            </p>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-lg bg-violet-500 hover:bg-violet-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Launch Mission
            </button>
          </div>
        )}
      </div>

      {/* Input Display Bar */}
      {isPlaying && (
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-1.5 cursor-text hover:border-violet-500/30 transition-colors"
        >
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/40 font-mono">
            <span>Plasma Cannon Aim Lock</span>
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-violet-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">typing targeted starship...</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <div className="text-4xl">💥</div>
          <h2 className="font-editorial text-3xl font-light text-white">Shield Depleted</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Ships Destroyed: <strong className="text-white">{shipsDestroyed}</strong></span>
            <span>Sector Reached: <strong className="text-white">{sector}</strong></span>
            <span>Final Score: <strong className="text-white">{score}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-500 hover:bg-violet-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Launch Again</span>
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
