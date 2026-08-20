import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Skull,
  RotateCcw,
  Play,
  Heart,
  Zap,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface ZombieAttackGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

interface Zombie {
  id: string;
  word: string;
  x: number; // 10 to 80% position
  y: number; // 0% (top) to 80% (barricade)
  speed: number;
}

const ZOMBIE_WORDS_EASY = ['bite', 'dead', 'claw', 'dark', 'fear', 'flesh', 'grave', 'tomb', 'blood', 'gloom', 'crypt', 'fang'];
const ZOMBIE_WORDS_MED = ['zombie', 'shadow', 'terror', 'creeper', 'corpse', 'undead', 'spooky', 'plague', 'specter', 'ghoul', 'stalker'];
const ZOMBIE_WORDS_HARD = ['apocalypse', 'necromancer', 'infestation', 'quarantine', 'abomination', 'nightmare', 'cataclysm', 'resurrection'];

export const ZombieAttackGame: React.FC<ZombieAttackGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const [health, setHealth] = useState<number>(100);
  const [score, setScore] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [combo, setCombo] = useState<number>(0);
  const [zombiesDestroyed, setZombiesDestroyed] = useState<number>(0);

  const [zombies, setZombies] = useState<Zombie[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');

  const [startTime, setStartTime] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);

  const spawnZombie = useCallback(() => {
    setZombies(prev => {
      if (prev.length >= 6) return prev;
      const wordPool = level === 1 ? ZOMBIE_WORDS_EASY : level === 2 ? ZOMBIE_WORDS_MED : ZOMBIE_WORDS_HARD;
      const available = wordPool.filter(w => !prev.some(p => p.word === w));
      const randomWord = available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : wordPool[Math.floor(Math.random() * wordPool.length)];

      const newZombie: Zombie = {
        id: `zombie-${Date.now()}-${Math.random()}`,
        word: randomWord,
        x: 12 + Math.random() * 72,
        y: 2,
        speed: 0.65 + (level * 0.22) + Math.random() * 0.2
      };
      return [...prev, newZombie];
    });
  }, [level]);

  const startGame = useCallback(() => {
    setHealth(100);
    setScore(0);
    setLevel(1);
    setCombo(0);
    setZombiesDestroyed(0);
    setZombies([]);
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
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    setIsPlaying(false);
    setIsGameOver(true);

    const duration = Math.max(1, (Date.now() - startTime) / 1000);
    const finalWpm = calculateWpm(correctKeystrokes, duration);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const xpReward = Math.round(50 + finalScore * 0.15 + (level * 25));

    sound.playError();

    const record: GameScoreRecord = {
      id: `zombie-${Date.now()}`,
      gameId: 'zombie',
      timestamp: Date.now(),
      score: finalScore,
      wpm: finalWpm,
      accuracy: finalAcc,
      level,
      details: `${zombiesDestroyed} Zombies Destroyed • Wave ${level}`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, level, zombiesDestroyed, onGameOver]);

  // Main Game Animation Loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      gameLoopRef.current = setInterval(() => {
        setZombies(prev => {
          let damageTaken = 0;
          const remaining: Zombie[] = [];

          for (const z of prev) {
            const nextY = z.y + z.speed;
            if (nextY >= 80) {
              // Zombie attacked the barricade!
              damageTaken += 15;
            } else {
              remaining.push({ ...z, y: nextY });
            }
          }

          if (damageTaken > 0) {
            sound.playError();
            setCombo(0);
            setHealth(h => {
              const nextHealth = Math.max(0, h - damageTaken);
              if (nextHealth <= 0) {
                setTimeout(() => finishGame(score), 10);
                return 0;
              }
              return nextHealth;
            });
          }

          return remaining;
        });
      }, 100);

      // Zombie Spawner
      const spawnInterval = Math.max(1100, 2600 - (level * 300));
      spawnTimerRef.current = setInterval(() => {
        spawnZombie();
      }, spawnInterval);

      spawnZombie();
    }

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [isPlaying, isGameOver, level, score, spawnZombie, finishGame]);

  const checkAndDefeatZombie = useCallback((input: string) => {
    const cleaned = input.trim().toLowerCase();
    if (!cleaned) return false;

    const matchIdx = zombies.findIndex(z => z.word.toLowerCase() === cleaned);
    if (matchIdx !== -1) {
      const target = zombies[matchIdx];
      sound.playSuccess();

      const mult = combo >= 10 ? 3 : combo >= 5 ? 2 : 1;
      const pts = target.word.length * 25 * mult * level;

      setScore(s => s + pts);
      setCombo(c => {
        const nextC = c + 1;
        sound.playCombo(nextC);
        return nextC;
      });

      setZombiesDestroyed(c => {
        const next = c + 1;
        if (next % 7 === 0) {
          setLevel(lvl => lvl + 1);
          sound.playLevelUp();
        }
        return next;
      });

      setZombies(prev => prev.filter((_, idx) => idx !== matchIdx));
      setCurrentInput('');
      return true;
    }
    return false;
  }, [zombies, combo, level]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCurrentInput(val);
    checkAndDefeatZombie(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const defeated = checkAndDefeatZombie(currentInput);
      if (!defeated && currentInput.trim().length > 0) {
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
    <div id="zombie-attack-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Skull className="w-3 h-3 text-emerald-400" />
            <span>Undead Siege Defense</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Zombie Attack</h1>
          <p className="text-xs text-white/40 mt-0.5">Defend your fortified perimeter by typing encroaching zombie words.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-zombie-attack-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Defend Perimeter</span>
            </button>
          )}

          <button
            id="exit-zombie-attack-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Gauges */}
      <div className="grid grid-cols-4 gap-3">
        {/* Barricade Health */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Heart className="w-3 h-3 text-rose-400" />
            <span>Barricade HP</span>
          </div>
          <div className={`mt-1 font-editorial text-2xl font-light font-mono ${health <= 35 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
            {health}%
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

        {/* Wave */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <ShieldAlert className="w-3 h-3 text-white/60" />
            <span>Undead Wave</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">Wave {level}</div>
        </div>

        {/* Combo */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>Combo</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-emerald-400 font-mono">{combo}x</div>
        </div>
      </div>

      {/* Main Zombie Battleground */}
      <div
        id="zombie-attack-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative h-96 rounded-xl bg-[#080c09] border border-emerald-900/30 overflow-hidden shadow-2xl cursor-text"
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

        {/* Fog / Dark Ambience */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]" />

        {/* Bottom Barricade Wall */}
        <div className="absolute bottom-0 left-0 right-0 h-11 bg-emerald-950/40 border-t border-emerald-500/40 flex items-center justify-center pointer-events-none">
          <span className="text-[9px] uppercase tracking-widest text-emerald-400 font-mono flex items-center gap-2">
            <span>🛡️</span> Barricade Defense Line ({health}% Integrity) <span>🛡️</span>
          </span>
        </div>

        {/* Zombies Advancing */}
        {zombies.map(z => {
          const lowerWord = z.word.toLowerCase();
          const lowerInput = currentInput.trim().toLowerCase();
          const isTargeted = lowerInput && lowerWord.startsWith(lowerInput);
          const matchedLen = isTargeted ? lowerInput.length : 0;

          return (
            <div
              key={z.id}
              className={`absolute flex flex-col items-center pointer-events-none transition-all duration-75 ${
                isTargeted ? 'scale-110 z-20' : 'z-10'
              }`}
              style={{
                left: `${z.x}%`,
                top: `${z.y}%`,
                transform: 'translateX(-50%)'
              }}
            >
              <div className="text-xl mb-0.5 filter drop-shadow">🧟</div>
              <div className={`px-3 py-1 rounded-md border font-mono text-sm tracking-wider shadow-lg ${
                isTargeted
                  ? 'bg-emerald-950 border-emerald-400 text-white ring-2 ring-emerald-400/50'
                  : 'bg-[#101411] border-emerald-900/50 text-emerald-100'
              }`}>
                {isTargeted ? (
                  <span>
                    <span className="text-emerald-400 font-bold underline underline-offset-2">
                      {z.word.slice(0, matchedLen)}
                    </span>
                    <span className="text-white/80">{z.word.slice(matchedLen)}</span>
                  </span>
                ) : (
                  <span>{z.word}</span>
                )}
              </div>
            </div>
          );
        })}

        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/85 backdrop-blur-sm z-20">
            <div className="text-center space-y-3 p-6">
              <span className="text-4xl">🧟‍♂️</span>
              <h3 className="font-editorial text-2xl font-light text-white">Undead Outbreak</h3>
              <p className="text-xs text-white/40 max-w-xs mx-auto">
                Zombies are swarming the defense line. Type their names accurately to headshot them!
              </p>
              <button
                onClick={startGame}
                className="px-6 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
              >
                Defend Now
              </button>
            </div>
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
            <span>Sniper Crosshair Lock</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-emerald-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">type zombie word...</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <h2 className="font-editorial text-3xl font-light text-white">Barricade Overrun</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Zombies Neutralized: <strong className="text-white">{zombiesDestroyed}</strong></span>
            <span>Final Score: <strong className="text-white">{score}</strong></span>
            <span>Wave Reached: <strong className="text-white">Wave {level}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Defense</span>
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
