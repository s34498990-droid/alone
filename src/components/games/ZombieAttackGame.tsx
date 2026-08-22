import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Skull,
  RotateCcw,
  Play,
  Shield,
  Flame,
  Award,
  Sparkles,
  Zap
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
  position: number; // 0 (far away) to 100 (at barricade)
  lane: number; // 0, 1, 2, 3
  speed: number;
  isSpecial?: boolean;
}

const ZOMBIE_WORDS = [
  'braaiiins', 'undead', 'ghoul', 'shadow', 'crypt', 'grave', 'phantom', 'corpse',
  'darkness', 'decay', 'horde', 'shambler', 'terror', 'zombie', 'nightmare', 'creeper',
  'skeleton', 'midnight', 'haunt', 'vampire', 'curse', 'infection', 'outbreak', 'tomb'
];

export const ZombieAttackGame: React.FC<ZombieAttackGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [health, setHealth] = useState<number>(100);
  const [score, setScore] = useState<number>(0);
  const [wave, setWave] = useState<number>(1);
  const [combo, setCombo] = useState<number>(0);
  const [zombiesDefeated, setZombiesDefeated] = useState<number>(0);

  const [zombies, setZombies] = useState<Zombie[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');

  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Keep score and stats in refs for callbacks
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const zombiesDefeatedRef = useRef(zombiesDefeated);
  zombiesDefeatedRef.current = zombiesDefeated;
  const waveRef = useRef(wave);
  waveRef.current = wave;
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
    const currentDefeated = zombiesDefeatedRef.current;
    const currentWave = waveRef.current;
    const xpReward = Math.round(40 + currentScore * 0.12 + (currentDefeated * 5));

    if (currentScore >= 1000) {
      confetti({ particleCount: 70, spread: 60 });
      sound.playLevelUp();
    } else {
      sound.playError();
    }

    const record: GameScoreRecord = {
      id: `zombie-${Date.now()}`,
      gameId: 'zombie',
      timestamp: Date.now(),
      score: currentScore,
      wpm: finalWpm,
      accuracy: finalAcc,
      level: currentWave,
      details: `Wave ${currentWave} • ${currentDefeated} Defeated • Score: ${currentScore}`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, onGameOver]);

  const spawnZombie = useCallback(() => {
    const word = ZOMBIE_WORDS[Math.floor(Math.random() * ZOMBIE_WORDS.length)];
    const lane = Math.floor(Math.random() * 4);
    const isSpecial = Math.random() < 0.15;
    const currentWave = waveRef.current;
    const baseSpeed = 0.5 + currentWave * 0.15 + (isSpecial ? 0.25 : 0);

    const newZombie: Zombie = {
      id: `z-${Date.now()}-${Math.random()}`,
      word,
      position: 0,
      lane,
      speed: baseSpeed,
      isSpecial
    };

    setZombies(prev => {
      // Limit on-screen zombies to 6 max to avoid visual clutter
      if (prev.length >= 6) return prev;
      return [...prev, newZombie];
    });
  }, []);

  const startGame = useCallback(() => {
    setHealth(100);
    setScore(0);
    setWave(1);
    setCombo(0);
    setZombiesDefeated(0);
    setZombies([]);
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
      spawnZombie();
      const intervalMs = Math.max(1800, 3200 - wave * 250);
      spawnTimerRef.current = setInterval(() => {
        spawnZombie();
      }, intervalMs);
    }
    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [isPlaying, isGameOver, wave, spawnZombie]);

  // Movement & Barricade Collision Game Loop
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      gameLoopRef.current = setInterval(() => {
        setZombies(prev => {
          let damageDealt = 0;
          const survivors: Zombie[] = [];

          for (const z of prev) {
            const nextPos = z.position + z.speed * 0.45;
            if (nextPos >= 90) {
              // Zombie hit barricade!
              damageDealt += z.isSpecial ? 25 : 15;
              sound.playError();
            } else {
              survivors.push({ ...z, position: nextPos });
            }
          }

          if (damageDealt > 0) {
            setCombo(0);
            setHealth(h => {
              const nextH = Math.max(0, h - damageDealt);
              if (nextH <= 0) {
                setTimeout(() => finishGame(), 20);
                return 0;
              }
              return nextH;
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

  // Word matching logic
  const checkAndDefeatZombie = (typedWord: string) => {
    const cleaned = typedWord.trim().toLowerCase();
    if (!cleaned) return false;

    let matched = false;
    setZombies(prev => {
      const matchIdx = prev.findIndex(z => z.word.toLowerCase() === cleaned);
      if (matchIdx !== -1) {
        matched = true;
        sound.playSuccess();
        const targetZombie = prev[matchIdx];
        const pts = (targetZombie.isSpecial ? 250 : 100) + comboRef.current * 20;

        setScore(s => s + pts);
        setZombiesDefeated(d => {
          const nextD = d + 1;
          if (nextD % 8 === 0) {
            setWave(w => w + 1);
            sound.playLevelUp();
          }
          return nextD;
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
    checkAndDefeatZombie(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const matched = checkAndDefeatZombie(currentInput);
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
      // Check if any zombie begins with currentInput + key
      const testBuffer = (currentInput + e.key).toLowerCase();
      const hasPrefix = zombies.some(z => z.word.toLowerCase().startsWith(testBuffer));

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

  const currentWpm = isPlaying
    ? calculateWpm(correctKeystrokes, Math.max(1, (Date.now() - startTime) / 1000))
    : 0;

  return (
    <div id="zombie-attack-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5 shadow-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Skull className="w-3 h-3" />
            <span>Barricade Defense</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Zombie Attack</h1>
          <p className="text-xs text-white/40 mt-0.5">Defend the defense line by typing approaching horde words.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-zombie-btn"
              onClick={startGame}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Defend Barricade</span>
            </button>
          )}

          <button
            id="exit-zombie-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Health & Wave Gauges */}
      <div className="grid grid-cols-4 gap-3">
        {/* Health */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Shield className="w-3 h-3 text-emerald-400" />
            <span>Barricade HP</span>
          </div>
          <div className={`mt-1 font-editorial text-2xl font-light font-mono ${health <= 30 ? 'text-rose-400' : 'text-emerald-400'}`}>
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
            <Skull className="w-3 h-3 text-white/50" />
            <span>Wave</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-white font-mono">{wave}</div>
        </div>

        {/* Combo */}
        <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
          <div className="flex items-center justify-center gap-1 text-white/40 text-[10px] uppercase tracking-wider font-mono">
            <Flame className="w-3 h-3 text-orange-400" />
            <span>Streak Combo</span>
          </div>
          <div className="mt-1 font-editorial text-2xl font-light text-orange-400 font-mono">{combo}x</div>
        </div>
      </div>

      {/* Main Zombie Horde Battlefield Canvas */}
      <div
        id="zombie-battlefield"
        onClick={() => inputRef.current?.focus()}
        className="relative p-6 rounded-xl bg-[#060807] border border-emerald-950/40 shadow-2xl cursor-text h-[340px] overflow-hidden flex flex-col justify-between"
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

        {/* 4 Approach Lanes */}
        <div className="relative flex-1 w-full flex flex-col justify-around pointer-events-none">
          {[0, 1, 2, 3].map(laneIdx => (
            <div key={laneIdx} className="relative h-14 border-b border-white/[0.03] flex items-center">
              {/* Approaching Zombies on this lane */}
              {zombies
                .filter(z => z.lane === laneIdx)
                .map(z => {
                  const cleanedInput = currentInput.toLowerCase();
                  const isMatchingPrefix = cleanedInput.length > 0 && z.word.toLowerCase().startsWith(cleanedInput);
                  const matchedPart = isMatchingPrefix ? z.word.slice(0, cleanedInput.length) : '';
                  const remainingPart = isMatchingPrefix ? z.word.slice(cleanedInput.length) : z.word;

                  return (
                    <div
                      key={z.id}
                      className="absolute flex items-center gap-2 transition-all duration-100"
                      style={{ left: `${Math.min(84, z.position)}%` }}
                    >
                      <span className="text-2xl filter drop-shadow">
                        {z.isSpecial ? '🧟‍♂️⚡' : '🧟'}
                      </span>
                      <div
                        className={`px-2 py-0.5 rounded font-mono text-xs font-bold border transition-colors ${
                          isMatchingPrefix
                            ? 'bg-emerald-400/20 border-emerald-400 text-white shadow-[0_0_10px_#10b981]'
                            : z.isSpecial
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                            : 'bg-black/80 border-white/20 text-white/90'
                        }`}
                      >
                        {isMatchingPrefix ? (
                          <>
                            <span className="text-emerald-400 underline">{matchedPart}</span>
                            <span className="text-white/80">{remainingPart}</span>
                          </>
                        ) : (
                          <span>{z.word}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          ))}

          {/* Defense Barricade Line on the right */}
          <div className="absolute right-0 top-0 bottom-0 w-8 border-l-2 border-emerald-500/40 bg-emerald-950/20 flex items-center justify-center">
            <span className="rotate-90 font-mono text-[9px] uppercase tracking-widest text-emerald-400/60 font-bold whitespace-nowrap">
              DEFENSE PERIMETER
            </span>
          </div>
        </div>

        {/* Overlay when game not running */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center space-y-3 p-6 text-center">
            <div className="text-4xl">🧟</div>
            <h3 className="font-editorial text-2xl font-light text-white">Zombie Defense</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Type the word floating next to each approaching zombie to vaporize them before they breach the perimeter.
            </p>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Start Defense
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
            <span>Laser Rifle Buffer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-emerald-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">type target zombie word...</span>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <div className="text-4xl">💀</div>
          <h2 className="font-editorial text-3xl font-light text-white">Barricade Breached</h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Wave Reached: <strong className="text-white">{wave}</strong></span>
            <span>Zombies Eliminated: <strong className="text-white">{zombiesDefeated}</strong></span>
            <span>Final Score: <strong className="text-white">{score}</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Defend Again</span>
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
