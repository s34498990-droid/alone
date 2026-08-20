import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Zap,
  Target,
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { sound } from '../utils/sound';

interface OnboardingModalProps {
  onComplete: (name: string, targetWpm: number) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ onComplete }) => {
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>('Typist');
  const [goalWpm, setGoalWpm] = useState<number>(75);

  const handleFinish = () => {
    confetti({ particleCount: 80, spread: 70 });
    sound.playLevelUp();
    onComplete(name.trim() || 'Typist', goalWpm);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg p-8 rounded-xl bg-[#0a0a0a] border border-white/10 shadow-2xl space-y-6 text-center">
        {/* Step 1: Welcome to Alone */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xl mx-auto text-white">
              ⚡
            </div>

            <div className="space-y-1">
              <h2 className="font-editorial text-3xl font-light text-white tracking-wide">Welcome to Alone</h2>
              <p className="text-xs text-white/40">
                Precision offline typing mastery and speed discipline.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#0d0d0d] border border-white/5 text-left space-y-2.5 text-xs text-white/70">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white/80 shrink-0" />
                <span>100% Offline-first with local storage persistence</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white/80 shrink-0" />
                <span>Telemetry analytics and tactile keystroke heatmaps</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-white/80 shrink-0" />
                <span>7 arcade challenge modes & curated lesson drills</span>
              </div>
            </div>

            <button
              onClick={() => {
                sound.playKeyClick();
                setStep(2);
              }}
              className="w-full py-3 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              Get Started
            </button>
          </div>
        )}

        {/* Step 2: Configure Typist Profile & Goal */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-editorial text-3xl font-light text-white tracking-wide">Set Your Target</h2>
              <p className="text-xs text-white/40">
                Personalize your training baseline and target threshold.
              </p>
            </div>

            <div className="space-y-3.5 text-left">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-white/40 font-mono mb-1">
                  Typist Call-Sign / Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Alone"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider text-white/40 font-mono mb-1">
                  Target Speed Goal (WPM)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[50, 75, 100, 130].map(speed => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => {
                        sound.playKeyClick();
                        setGoalWpm(speed);
                      }}
                      className={`py-2 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                        goalWpm === speed
                          ? 'bg-white text-black font-bold'
                          : 'bg-[#0d0d0d] border border-white/5 text-white/40 hover:text-white/80'
                      }`}
                    >
                      {speed} WPM
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full py-3 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              Launch Platform
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
