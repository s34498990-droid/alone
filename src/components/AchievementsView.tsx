import React, { useState } from 'react';
import {
  Award,
  Lock,
  CheckCircle2,
  Sparkles,
  Trophy,
  Zap,
  Flame,
  Star
} from 'lucide-react';
import { AppStateData } from '../types';
import { sound } from '../utils/sound';

interface AchievementsViewProps {
  state: AppStateData;
}

type AchievementFilter = 'all' | 'unlocked' | 'locked';

export const AchievementsView: React.FC<AchievementsViewProps> = ({ state }) => {
  const [filter, setFilter] = useState<AchievementFilter>('all');

  const unlockedCount = state.achievements.filter(a => a.unlocked).length;
  const totalCount = state.achievements.length;
  const progressPercent = Math.round((unlockedCount / Math.max(1, totalCount)) * 100);

  const filtered = state.achievements.filter(a => {
    if (filter === 'unlocked') return a.unlocked;
    if (filter === 'locked') return !a.unlocked;
    return true;
  });

  const getTierBadgeStyle = (tier: string) => {
    switch (tier) {
      case 'platinum':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'gold':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'silver':
        return 'bg-slate-400/20 text-slate-200 border-slate-400/40';
      default:
        return 'bg-amber-800/20 text-amber-400 border-amber-800/40';
    }
  };

  return (
    <div id="achievements-view" className="max-w-5xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Trophy className="w-3 h-3 text-white/50" />
            <span>Mastery Milestones</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Badges & Honors</h1>
          <p className="text-xs text-white/40 mt-1">
            Unlock achievements across speed thresholds, accuracy benchmarks, and training stamina.
          </p>
        </div>

        {/* Unlocked Counter Pill */}
        <div className="flex flex-col items-end gap-1.5 p-4 rounded-lg bg-[#0d0d0d] border border-white/5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Claimed:</span>
            <span className="text-xs font-mono text-white">
              {unlockedCount} / {totalCount} ({progressPercent}%)
            </span>
          </div>
          <div className="w-36 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5">
        {(['all', 'unlocked', 'locked'] as AchievementFilter[]).map(tab => (
          <button
            key={tab}
            id={`achievements-filter-${tab}`}
            onClick={() => {
              sound.playKeyClick();
              setFilter(tab);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider transition-all cursor-pointer ${
              filter === tab
                ? 'bg-white text-black font-semibold'
                : 'bg-[#0a0a0a] border border-white/5 text-white/40 hover:text-white/80'
            }`}
          >
            {tab === 'all'
              ? `All (${totalCount})`
              : tab === 'unlocked'
              ? `Unlocked (${unlockedCount})`
              : `Locked (${totalCount - unlockedCount})`}
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(ach => (
          <div
            key={ach.id}
            id={`achievement-card-${ach.id}`}
            className={`p-5 rounded-xl border transition-all flex flex-col justify-between space-y-4 ${
              ach.unlocked
                ? 'bg-[#0a0a0a] border-white/10 shadow-sm'
                : 'bg-[#080808] border-white/5 opacity-50'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0 ${
                  ach.unlocked ? 'bg-white/5 border border-white/10' : 'bg-white/5 border border-white/5'
                }`}
              >
                {ach.unlocked ? ach.icon : <Lock className="w-4 h-4 text-white/30" />}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-editorial text-lg font-light text-white">{ach.title}</h3>
                </div>
                <p className="text-xs text-white/40 leading-relaxed">{ach.description}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-widest font-mono px-2 py-0.5 rounded bg-white/5 text-white/50 border border-white/5">
                {ach.tier}
              </span>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="text-white/60 text-[11px]">+{ach.xpReward} XP</span>
                {ach.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
