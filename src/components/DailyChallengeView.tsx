import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CalendarCheck,
  Target,
  Zap,
  Award,
  Sparkles,
  CheckCircle2,
  Play,
  RotateCcw
} from 'lucide-react';
import { AppStateData } from '../types';
import { sound } from '../utils/sound';

interface DailyChallengeViewProps {
  state: AppStateData;
  onStartChallengeTest: () => void;
}

export const DailyChallengeView: React.FC<DailyChallengeViewProps> = ({
  state,
  onStartChallengeTest
}) => {
  const challenge = state.dailyChallenge;

  return (
    <div id="daily-challenge-view" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="p-8 rounded-xl bg-[#0a0a0a] border border-white/5 text-center space-y-4 shadow-xl relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
          <CalendarCheck className="w-3.5 h-3.5 text-white/50" />
          <span>Daily Trial • {challenge.dateKey}</span>
        </div>

        <h1 className="font-editorial text-4xl font-light text-white tracking-wide">{challenge.title}</h1>
        <p className="text-xs text-white/40 max-w-lg mx-auto leading-relaxed">
          {challenge.description}
        </p>

        <div className="flex justify-center gap-3 pt-2">
          <div className="px-5 py-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center min-w-[120px]">
            <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Target Speed</span>
            <p className="font-editorial text-2xl font-light text-white font-mono mt-0.5">{challenge.targetWpm} WPM</p>
          </div>

          <div className="px-5 py-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center min-w-[120px]">
            <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Target Accuracy</span>
            <p className="font-editorial text-2xl font-light text-white font-mono mt-0.5">{challenge.targetAccuracy}%</p>
          </div>

          <div className="px-5 py-3 rounded-lg bg-[#0d0d0d] border border-white/5 text-center min-w-[120px]">
            <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">XP Bounty</span>
            <p className="font-editorial text-2xl font-light text-white font-mono mt-0.5">+{challenge.xpReward} XP</p>
          </div>
        </div>

        <div className="pt-4">
          {challenge.completed ? (
            <div className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white text-xs uppercase tracking-wider font-mono">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Trial Completed (+{challenge.xpReward} XP Claimed)</span>
            </div>
          ) : (
            <button
              id="start-daily-challenge-btn"
              onClick={() => {
                sound.playKeyClick();
                onStartChallengeTest();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-white/90 text-black font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Attempt Daily Trial (60s Test)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
