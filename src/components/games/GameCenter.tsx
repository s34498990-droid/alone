import React, { useState } from 'react';
import {
  Gamepad2,
  Car,
  Skull,
  ArrowDown,
  Rocket,
  Zap,
  Sword,
  Eye,
  Play,
  Trophy,
  Award,
  Sparkles
} from 'lucide-react';
import { AppStateData, GameScoreRecord } from '../../types';
import { sound } from '../../utils/sound';
import { TypingRaceGame } from './TypingRaceGame';
import { ZombieAttackGame } from './ZombieAttackGame';
import { FallingWordsGame } from './FallingWordsGame';
import { SpaceShooterGame } from './SpaceShooterGame';
import { WordRushGame } from './WordRushGame';
import { BossBattleGame } from './BossBattleGame';
import { KeyboardNinjaGame } from './KeyboardNinjaGame';

interface GameCenterProps {
  state: AppStateData;
  onRecordGameScore: (record: GameScoreRecord, xpEarned: number) => void;
}

export type SelectedGame = 'race' | 'zombie' | 'falling' | 'space' | 'rush' | 'boss' | 'ninja' | null;

export const GameCenter: React.FC<GameCenterProps> = ({ state, onRecordGameScore }) => {
  const [activeGame, setActiveGame] = useState<SelectedGame>(null);

  const gamesList = [
    {
      id: 'race',
      title: 'Typing Race GP',
      description: 'Nitro-charged high-speed track racing against intelligent AI competitors.',
      icon: Car,
      color: 'from-cyan-500/20 to-blue-600/10 border-cyan-500/30 text-cyan-400',
      difficulty: 'Medium',
      bestScore: state.personalRecords.bestRaceRank ? `Best Rank: #${state.personalRecords.bestRaceRank}` : 'No score yet'
    },
    {
      id: 'zombie',
      title: 'Zombie Attack',
      description: 'Defend your barricade against advancing waves of undead by typing overhead words.',
      icon: Skull,
      color: 'from-emerald-500/20 to-teal-600/10 border-emerald-500/30 text-emerald-400',
      difficulty: 'Hard',
      bestScore: state.personalRecords.bestZombieScore ? `Score: ${state.personalRecords.bestZombieScore}` : 'No score yet'
    },
    {
      id: 'falling',
      title: 'Falling Words',
      description: 'Cascade defense: type descending words before they crash through the floor perimeter.',
      icon: ArrowDown,
      color: 'from-blue-500/20 to-indigo-600/10 border-blue-500/30 text-blue-400',
      difficulty: 'Medium',
      bestScore: state.personalRecords.bestFallingScore ? `Score: ${state.personalRecords.bestFallingScore}` : 'No score yet'
    },
    {
      id: 'space',
      title: 'Space Shooter',
      description: 'Arcade laser combat: vaporize hostile alien space cruisers and protect starfleet.',
      icon: Rocket,
      color: 'from-violet-500/20 to-purple-600/10 border-violet-500/30 text-violet-400',
      difficulty: 'Hard',
      bestScore: state.personalRecords.bestSpaceScore ? `Score: ${state.personalRecords.bestSpaceScore}` : 'No score yet'
    },
    {
      id: 'rush',
      title: 'Word Rush 30s',
      description: 'High-octane 30-second rapid sprint. Maximize raw WPM and build combos.',
      icon: Zap,
      color: 'from-amber-500/20 to-orange-600/10 border-amber-500/30 text-amber-400',
      difficulty: 'Easy',
      bestScore: state.personalRecords.bestRushScore ? `Score: ${state.personalRecords.bestRushScore}` : 'No score yet'
    },
    {
      id: 'boss',
      title: 'Boss Battle Titan',
      description: 'RPG typing battle: cast elemental attack spells to defeat the 100 HP Titan.',
      icon: Sword,
      color: 'from-rose-500/20 to-pink-600/10 border-rose-500/30 text-rose-400',
      difficulty: 'Expert',
      bestScore: state.personalRecords.bestBossScore ? `Score: ${state.personalRecords.bestBossScore}` : 'No score yet'
    },
    {
      id: 'ninja',
      title: 'Keyboard Ninja',
      description: 'Split-second neurological reflex trial. Slice flash prompts with sub-millisecond precision.',
      icon: Eye,
      color: 'from-teal-500/20 to-emerald-600/10 border-teal-500/30 text-teal-400',
      difficulty: 'Medium',
      bestScore: state.personalRecords.bestNinjaScore ? `Score: ${state.personalRecords.bestNinjaScore}` : 'No score yet'
    }
  ] as const;

  const handleGameOver = (record: GameScoreRecord, xp: number) => {
    onRecordGameScore(record, xp);
  };

  if (activeGame === 'race') return <TypingRaceGame onGameOver={handleGameOver} onExit={() => setActiveGame(null)} />;
  if (activeGame === 'zombie') return <ZombieAttackGame onGameOver={handleGameOver} onExit={() => setActiveGame(null)} />;
  if (activeGame === 'falling') return <FallingWordsGame onGameOver={handleGameOver} onExit={() => setActiveGame(null)} />;
  if (activeGame === 'space') return <SpaceShooterGame onGameOver={handleGameOver} onExit={() => setActiveGame(null)} />;
  if (activeGame === 'rush') return <WordRushGame onGameOver={handleGameOver} onExit={() => setActiveGame(null)} />;
  if (activeGame === 'boss') return <BossBattleGame onGameOver={handleGameOver} onExit={() => setActiveGame(null)} />;
  if (activeGame === 'ninja') return <KeyboardNinjaGame onGameOver={handleGameOver} onExit={() => setActiveGame(null)} />;

  return (
    <div id="game-center-view" className="max-w-6xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Gamepad2 className="w-3 h-3 text-white/50" />
            <span>7 Tactile Arcade Games</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Typing Games</h1>
          <p className="text-xs text-white/40 mt-1 max-w-lg">
            Build reaction speed and motor precision through interactive gamified drills.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-xs font-mono text-white/60">
            <Trophy className="w-3.5 h-3.5 text-white/40" />
            <span>{state.todayStats.gamesPlayed} games today</span>
          </div>
        </div>
      </div>

      {/* Game Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {gamesList.map(game => {
          const Icon = game.icon;
          return (
            <div
              key={game.id}
              id={`game-card-${game.id}`}
              className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 hover:border-white/20 transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded bg-white/5 text-white/50 border border-white/5">
                    {game.difficulty}
                  </span>
                </div>

                <div>
                  <h3 className="font-editorial text-xl font-light text-white group-hover:text-white transition-colors">
                    {game.title}
                  </h3>
                  <p className="text-xs text-white/40 mt-1 leading-relaxed">{game.description}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-white/30 font-mono">
                  {game.bestScore}
                </span>

                <button
                  id={`play-game-${game.id}`}
                  onClick={() => {
                    sound.playKeyClick();
                    setActiveGame(game.id as SelectedGame);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-black text-xs uppercase tracking-wider transition-all cursor-pointer font-medium"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Play</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
