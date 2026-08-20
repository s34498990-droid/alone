import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Sword,
  RotateCcw,
  Play,
  Shield,
  Heart,
  Flame,
  Crown,
  Sparkles,
  Zap
} from 'lucide-react';
import { GameScoreRecord } from '../../types';
import { calculateAccuracy, calculateWpm } from '../../utils/metrics';
import { sound } from '../../utils/sound';

interface BossBattleGameProps {
  onGameOver: (record: GameScoreRecord, xpEarned: number) => void;
  onExit: () => void;
}

interface AttackSpell {
  word: string;
  damage: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

const EASY_SPELLS = ['slash', 'strike', 'spark', 'bolt', 'blade', 'arrow', 'ember'];
const MED_SPELLS = ['cyclone', 'inferno', 'lightning', 'avalanche', 'tempest', 'blizzard', 'volcano'];
const HARD_SPELLS = ['cataclysm', 'supernova', 'annihilation', 'ragnarok', 'oblivion', 'devastation', 'apocalypse'];

export const BossBattleGame: React.FC<BossBattleGameProps> = ({ onGameOver, onExit }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isVictory, setIsVictory] = useState<boolean>(false);

  const [bossHp, setBossHp] = useState<number>(100);
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [bossAttackTimer, setBossAttackTimer] = useState<number>(6);
  const [currentSpell, setCurrentSpell] = useState<AttackSpell | null>(null);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [combo, setCombo] = useState<number>(0);
  const [bossLevel, setBossLevel] = useState<number>(1);

  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const bossTimerRef = useRef<NodeJS.Timeout | null>(null);

  const generateSpell = useCallback(() => {
    const roll = Math.random();
    let word: string;
    let damage: number;
    let difficulty: 'easy' | 'medium' | 'hard';

    if (roll < 0.4) {
      word = EASY_SPELLS[Math.floor(Math.random() * EASY_SPELLS.length)];
      damage = 12;
      difficulty = 'easy';
    } else if (roll < 0.8) {
      word = MED_SPELLS[Math.floor(Math.random() * MED_SPELLS.length)];
      damage = 22;
      difficulty = 'medium';
    } else {
      word = HARD_SPELLS[Math.floor(Math.random() * HARD_SPELLS.length)];
      damage = 36;
      difficulty = 'hard';
    }

    setCurrentSpell({ word, damage, difficulty });
    setCurrentInput('');
    setBossAttackTimer(Math.max(3, 7 - bossLevel));
  }, [bossLevel]);

  const finishBattle = useCallback((won: boolean) => {
    if (bossTimerRef.current) clearInterval(bossTimerRef.current);
    setIsPlaying(false);
    setIsGameOver(true);
    setIsVictory(won);

    const duration = Math.max(1, (Date.now() - startTime) / 1000);
    const finalWpm = calculateWpm(correctKeystrokes, duration);
    const finalAcc = calculateAccuracy(correctKeystrokes, totalKeystrokes);
    const score = won ? 200 + Math.round(playerHp * 2) : 50;
    const xpReward = won ? 200 : 50;

    if (won) {
      confetti({ particleCount: 80, spread: 70 });
      sound.playLevelUp();
    } else {
      sound.playError();
    }

    const record: GameScoreRecord = {
      id: `boss-${Date.now()}`,
      gameId: 'boss',
      timestamp: Date.now(),
      score,
      wpm: finalWpm,
      accuracy: finalAcc,
      level: bossLevel,
      details: won ? `🏆 Defeated Titan Boss (Lv ${bossLevel})` : `Fallen in Battle (Lv ${bossLevel})`
    };

    onGameOver(record, xpReward);
  }, [correctKeystrokes, totalKeystrokes, startTime, playerHp, bossLevel, onGameOver]);

  const startBattle = useCallback(() => {
    setBossHp(100);
    setPlayerHp(100);
    setCombo(0);
    setIsGameOver(false);
    setIsVictory(false);
    setIsPlaying(true);
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setStartTime(Date.now());
    generateSpell();

    sound.playKeyClick();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  }, [generateSpell]);

  // Boss Attack Countdown Timer
  useEffect(() => {
    if (isPlaying && !isGameOver) {
      bossTimerRef.current = setInterval(() => {
        setBossAttackTimer(t => {
          if (t <= 1) {
            // Boss attacks player!
            sound.playError();
            setCombo(0);
            setPlayerHp(hp => {
              const nextHp = Math.max(0, hp - 20);
              if (nextHp <= 0) {
                setTimeout(() => finishBattle(false), 10);
                return 0;
              }
              return nextHp;
            });
            generateSpell();
            return Math.max(3, 7 - bossLevel);
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (bossTimerRef.current) clearInterval(bossTimerRef.current);
    };
  }, [isPlaying, isGameOver, bossLevel, generateSpell, finishBattle]);

  const castSpell = useCallback(() => {
    if (!currentSpell) return;
    sound.playSuccess();

    const mult = combo >= 5 ? 1.5 : 1;
    const finalDamage = Math.round(currentSpell.damage * mult);

    setCombo(c => {
      const nextC = c + 1;
      sound.playCombo(nextC);
      return nextC;
    });

    setBossHp(hp => {
      const nextHp = Math.max(0, hp - finalDamage);
      if (nextHp <= 0) {
        setTimeout(() => finishBattle(true), 10);
        return 0;
      }
      return nextHp;
    });

    generateSpell();
  }, [currentSpell, combo, finishBattle, generateSpell]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!currentSpell) return;

    if (val.trim().toLowerCase() === currentSpell.word.toLowerCase()) {
      castSpell();
    } else {
      setCurrentInput(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isPlaying || isGameOver || !currentSpell) return;

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (currentInput.trim().toLowerCase() === currentSpell.word.toLowerCase()) {
        castSpell();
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
      const expectedChar = currentSpell.word[currentInput.length];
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
    <div id="boss-battle-game" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Crown className="w-3 h-3 text-rose-400" />
            <span>Titan Boss Encounter</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Titan Boss Battle</h1>
          <p className="text-xs text-white/40 mt-0.5">Chant elemental spell formulas to defeat the 100 HP Titan.</p>
        </div>

        <div className="flex items-center gap-2.5">
          {!isPlaying && (
            <button
              id="start-boss-battle-btn"
              onClick={startBattle}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Engage Titan</span>
            </button>
          )}

          <button
            id="exit-boss-battle-btn"
            onClick={onExit}
            className="px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            Exit Game
          </button>
        </div>
      </div>

      {/* Duel Health Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Boss HP */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-rose-900/30 space-y-2 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-rose-400" />
              <span className="text-xs font-mono uppercase tracking-wider text-rose-400 font-bold">
                Kronos Titan (Boss)
              </span>
            </div>
            <span className="font-mono text-sm text-white/60">{bossHp} / 100 HP</span>
          </div>
          <div className="h-4 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-300 rounded-full"
              style={{ width: `${bossHp}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-white/40">
            <span>Boss Attack in: <strong className="text-rose-400">{bossAttackTimer}s</strong></span>
            <span>Difficulty: <strong className="text-white">Titan Lv {bossLevel}</strong></span>
          </div>
        </div>

        {/* Player HP */}
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-cyan-900/30 space-y-2 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                Mage Champion (You)
              </span>
            </div>
            <span className="font-mono text-sm text-white/60">{playerHp} / 100 HP</span>
          </div>
          <div className="h-4 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-300 rounded-full"
              style={{ width: `${playerHp}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-white/40">
            <span>Spell Combo: <strong className="text-cyan-400">{combo}x</strong></span>
            <span>Cast Speed: <strong className="text-white">{calculateWpm(correctKeystrokes, Math.max(1, (Date.now() - startTime) / 1000))} WPM</strong></span>
          </div>
        </div>
      </div>

      {/* Main Spell Chanting Altar */}
      <div
        id="boss-arena"
        onClick={() => inputRef.current?.focus()}
        className="relative p-12 rounded-xl bg-[#090608] border border-rose-900/20 text-center space-y-6 shadow-2xl cursor-text min-h-[260px] flex flex-col items-center justify-center"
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

        {isPlaying && currentSpell && (
          <div className="space-y-4 pointer-events-none">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
              <Flame className="w-3.5 h-3.5" />
              <span>Cast {currentSpell.difficulty.toUpperCase()} Spell ({currentSpell.damage} DMG)</span>
            </div>

            {/* Target Spell Chant */}
            <div className="font-mono text-5xl font-bold tracking-wider text-white">
              {currentSpell.word.split('').map((char, i) => {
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
                          ? 'text-rose-400 font-bold'
                          : 'text-white underline decoration-rose-500'
                        : isCurrent
                        ? 'text-white border-b-2 border-rose-400'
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
            <div className="text-4xl">👹</div>
            <h3 className="font-editorial text-2xl font-light text-white">Titan Awakening</h3>
            <p className="text-xs text-white/40 max-w-xs mx-auto">
              Type elemental spells to damage Kronos before his rage attack strikes you!
            </p>
            <button
              onClick={startBattle}
              className="px-6 py-2.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg mt-2"
            >
              Start Battle
            </button>
          </div>
        )}
      </div>

      {/* Input Display Bar */}
      {isPlaying && (
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-1.5 cursor-text hover:border-rose-500/30 transition-colors"
        >
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-wider text-white/40 font-mono">
            <span>Spell Incantation Buffer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
          </div>
          <div className="font-mono text-2xl text-white tracking-widest min-h-[32px] flex items-center justify-center">
            {currentInput ? (
              <span className="text-rose-400 font-semibold">{currentInput}<span className="animate-ping inline-block ml-0.5">|</span></span>
            ) : (
              <span className="text-white/20 text-base">chanting spell runes...</span>
            )}
          </div>
        </div>
      )}

      {/* Battle Concluded Screen */}
      {isGameOver && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/10 text-center space-y-4 shadow-2xl">
          <h2 className="font-editorial text-3xl font-light text-white">
            {isVictory ? '👑 Titan Defeated!' : '💀 Fallen in Battle'}
          </h2>
          <div className="flex justify-center gap-6 text-xs text-white/60 font-mono">
            <span>Result: <strong className={isVictory ? 'text-emerald-400' : 'text-rose-400'}>{isVictory ? 'VICTORY' : 'DEFEAT'}</strong></span>
            <span>Speed: <strong className="text-white">{calculateWpm(correctKeystrokes, Math.max(1, (Date.now() - startTime) / 1000))} WPM</strong></span>
            <span>Accuracy: <strong className="text-white">{calculateAccuracy(correctKeystrokes, totalKeystrokes)}%</strong></span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={startBattle}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Battle Again</span>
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
