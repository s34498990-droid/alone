import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Rocket,
  RotateCcw,
  Play,
  Shield,
  Zap,
  Crosshair,
  Sparkles
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface SpaceShooterGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

interface EnemyShip {
  id: string;
  word: string;
  x: number; // 15-80%
  y: number; // 0-75%
  speed: number;
  shipType: 'scout' | 'fighter' | 'cruiser';
}

const SPACE_WORDS = [
  'galaxy', 'orbit', 'pulsar', 'cosmos', 'starlight', 'supernova',
  'quantum', 'asteroid', 'gravity', 'blaster', 'thruster', 'shield',
  'nebula', 'photon', 'vortex', 'warp', 'interstellar', 'eclipse',
  'specter', 'laser', 'hyperdrive', 'cruiser', 'meteor', 'zenith',
  'quasar', 'horizon', 'solaris', 'plasma', 'velocity', 'titan'
];

export const SpaceShooterGame: React.FC<SpaceShooterGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const [shield, setShield] = useState<number>(100);
  const [score, setScore] = useState<number>(0);
  const [wave, setWave] = useState<number>(1);
  const [combo, setCombo] = useState<number>(0);
  const [shipsDestroyed, setShipsDestroyed] = useState<number>(0);
  const [laserBeam, setLaserBeam] = useState<{ x: number; y: number } | null>(null);

  const [enemies, setEnemies] = useState<EnemyShip[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');

  const [startTime, setStartTime] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const loopRef = useRef<NodeJS.Timeout | null>(null);
  const spawnRef = useRef<NodeJS.Timeout | null>(null);

  const spawnEnemy = useCallback(() => {
    setEnemies(prev => {
      if (prev.length >= 6) return prev;
      const available = SPACE_WORDS.filter(w => !prev.some(p => p.word === w));
      const word = available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : SPACE_WORDS[Math.floor(Math.random() * SPACE_WORDS.length)];

      const newEnemy: EnemyShip = {
        id: `ship-${Date.now()}-${Math.random()}`,
        word,
        x: 15 + Math.random() * 70,
        y: 2,
        speed: 0.6 + wave * 0.22 + Math.random() * 0.15,
        shipType: wave >= 3 && Math.random() > 0.6 ? 'cruiser' : 'fighter'
      };
      return [...prev, newEnemy];
    });
  }, [wave]);

  const startGame = useCallback(() => {
    setShield(100);
    setScore(0);
    setWave(1);
    setCombo(0);
    setShipsDestroyed(0);
    setEnemies([]);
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
    const xpReward = Math.round(50 + finalScore * 0.15 + wave * 25);

    sound.playError();

    const record: GameScoreRecord = {
      id: `space-${Date.now()}`,
      gameId: 'space',
      timestamp: Date.now(),
      score: finalScore,
      wpm: finalWpm,
      accuracy: finalAcc,
      level: wave,
      details: `${shipsDestroyed} Enemy Ships Vaporized • Wave ${wave}`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, wave, shipsDestroyed, onGameOver]);

  // Main Loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      loopRef.current = setInterval(() => {
        setEnemies(prev => {
          let damage = 0;
          const remaining: EnemyShip[] = [];

          for (const ship of prev) {
            const nextY = ship.y + ship.speed;
            if (nextY >= 75) {
              // Enemy ship reached player threshold
              damage += 20;
            } else {
              remaining.push({ ...ship, y: nextY });
            }
          }

          if (damage > 0) {
            sound.playError();
            setCombo(0);
            setShield(s => {
              const nextShield = Math.max(0, s - damage);
              if (nextShield <= 0) {
                setTimeout(() => finishGame(score), 10);
                return 0;
              }
              return nextShield;
            });
          }

          return remaining;
        });
      }, 100);

      // Spawner
      const spawnInterval = Math.max(1200, 2800 - wave * 300);
      spawnRef.current = setInterval(() => {
        spawnEnemy();
      }, spawnInterval);

      spawnEnemy();
    }

    return () => {
      if (loopRef.current) clearInterval(loopRef.current);
      if (spawnRef.current) clearInterval(spawnRef.current);
    };
  }, [isPlaying, isGameOver, wave, score, spawnEnemy, finishGame]);

  const checkAndDestroyShip = useCallback((input: string) => {
    const cleaned = input.trim().toLowerCase();
    if (!cleaned) return false;

    const matchIdx = enemies.findIndex(ship => ship.word.toLowerCase() === cleaned);
    if (matchIdx !== -1) {
      const target = enemies[matchIdx];
      setLaserBeam({ x: target.x, y: target.y });
      setTimeout(() => setLaserBeam(null), 200);

      sound.playSuccess();
      const pts = target.word.length * 20 * wave * (combo >= 5 ? 2 : 1);
      setScore(s => s + pts);
      setCombo(c => {
        const nextC = c + 1;
        sound.playCombo(nextC);
        return nextC;
      });
      setShipsDestroyed(c => {
        const next = c + 1;
        if (next % 6 === 0) {
          setWave(w => w + 1);
          sound.playLevelUp();
        }
        return next;
      });
      setEnemies(prev => prev.filter((_, idx) => idx !== matchIdx));
      setCurrentInput('');
      return true;
    }
    return false;
  }, [enemies, wave, combo]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCurrentInput(val);
    checkAndDestroyShip(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const destroyed = checkAndDestroyShip(currentInput);
      if (!destroyed && currentInput.trim().length > 0) {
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
    <div id="space-shooter-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top HUD */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Rocket className="w-3 h-3 text-white/50" />
            <span>Starship Fleet Defense</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Space Shooter</h1>
          <p className="text-xs text-white/40 mt-0.5">Blast incoming alien cruisers by typing their identification codes.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-space-shooter-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Launch Starfighter</span>
            </button>
          )}

          <button
            id="exit-space-shooter-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-4 gap-3">
        {/* Shields */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Shield className="w-3 h-3 text-cyan-400" />
            <span>Hull Shield</span>
          </div>
          <div className={`mt-1 font-editorial text-2xl font-light font-mono ${shield <= 40 ? 'text-rose-400 animate-pulse' : 'text-cyan-400'}`}>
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

        {/* Sector Wave */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Crosshair className="w-3 h-3 text-white/60" />
            <span>Sector Wave</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">Wave {wave}</div>
        </div>

        {/* Combo */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Sparkles className="w-3 h-3 text-violet-400" />
            <span>Combo</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-violet-400 font-mono">{combo}x</div>
        </div>
      </div>

      {/* Space Battlefield Canvas/Box */}
      <div
        id="space-shooter-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative h-96 rounded-xl bg-[#05060b] border border-white/10 overflow-hidden shadow-2xl cursor-text"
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

        {/* Stars Background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:28px_28px]" />

        {/* Laser Line Effect */}
        {laserBeam && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            <line
              x1="50%"
              y1="85%"
              x2={`${laserBeam.x}%`}
              y2={`${laserBeam.y}%`}
              stroke="#06b6d4"
              strokeWidth="3"
              strokeDasharray="6 2"
              className="animate-pulse"
            />
          </svg>
        )}

        {/* Player Starship at Bottom Center */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-10">
          <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Rocket className="w-5 h-5 -rotate-45" />
          </div>
          <span className="text-[8px] uppercase tracking-widest text-cyan-400 font-mono mt-1">Player Ship</span>
        </div>

        {/* Enemy Ships */}
        {enemies.map(ship => {
          const lowerWord = ship.word.toLowerCase();
          const lowerInput = currentInput.trim().toLowerCase();
          const isTargeted = lowerInput && lowerWord.startsWith(lowerInput);
          const matchedLen = isTargeted ? lowerInput.length : 0;

          return (
            <div
              key={ship.id}
              className={`absolute flex flex-col items-center pointer-events-none transition-all duration-75 ${
                isTargeted ? 'scale-110 z-20' : 'z-10'
              }`}
              style={{
                left: `${ship.x}%`,
                top: `${ship.y}%`,
                transform: 'translateX(-50%)'
              }}
            >
              <div className={`px-2 py-0.5 rounded text-[10px] font-mono border uppercase tracking-wider mb-1 ${
                isTargeted
                  ? 'bg-cyan-950 border-cyan-400 text-cyan-300 ring-2 ring-cyan-400/50'
                  : 'bg-rose-950/70 border-rose-500/40 text-rose-300'
              }`}>
                {ship.shipType}
              </div>
              <div className={`px-3 py-1 rounded-md border font-mono text-sm tracking-wider shadow-lg ${
                isTargeted
                  ? 'bg-cyan-950/90 border-cyan-400 text-white ring-2 ring-cyan-400/50'
                  : 'bg-[#121217] border-white/20 text-white'
              }`}>
                {isTargeted ? (
                  <span>
                    <span className="text-cyan-400 font-bold underline underline-offset-2">
                      {ship.word.slice(0, matchedLen)}
                    </span>
                    <span className="text-white/80">{ship.word.slice(matchedLen)}</span>
                  </span>
                ) : (
                  <span>{ship.word}</span>
                )}
              </div>
            </div>
          );
        })}

        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-20">
            <div className="text-center space-y-3 p-6">
              <span className="text-4xl">🚀</span>
              <h3 className="font-editorial text-2xl font-light text-white">Starfighter Command</h3>
              <p className="text-xs text-white/40 max-w-xs mx-auto">
                Type enemy ship codes to lock laser cannons and vaporize hostile invaders.
              </p>
              <button
                onClick={startGame}
                className="px-6 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
              >
                Launch Defense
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
            <span>Laser Targeting System</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-cyan-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">type enemy ship code...</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <h2 className="font-editorial text-3xl font-light text-white">Fleet Defense Concluded</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Enemies Destroyed: <strong className="text-white">{shipsDestroyed}</strong></span>
            <span>Final Score: <strong className="text-white">{score}</strong></span>
            <span>Wave Reached: <strong className="text-white">Wave {wave}</strong></span>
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
