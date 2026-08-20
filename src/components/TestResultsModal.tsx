import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  RotateCcw,
  Play,
  ArrowRight,
  TrendingUp,
  Target,
  Sparkles,
  Zap,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { TypingSessionResult } from '../types';
import { getWpmRating, calculatePerformanceScore } from '../utils/metrics';
import { sound } from '../utils/sound';

interface TestResultsModalProps {
  result: TypingSessionResult;
  onRestart: () => void;
  onNextDrill: () => void;
  onClose: () => void;
}

export const TestResultsModal: React.FC<TestResultsModalProps> = ({
  result,
  onRestart,
  onNextDrill,
  onClose
}) => {
  const rating = getWpmRating(result.wpm);
  const performance = calculatePerformanceScore(result.wpm, result.accuracy, result.consistency);

  useEffect(() => {
    sound.playSuccess();
    if (result.isPersonalBest || result.wpm >= 60) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [result]);

  // Timeline SVG Graph generator
  const timeline = result.wpmTimeline;
  const maxWpm = Math.max(40, ...timeline.map(t => Math.max(t.wpm, t.rawWpm))) + 10;
  const svgWidth = 500;
  const svgHeight = 120;

  const points = timeline.map((pt, idx) => {
    const x = (idx / Math.max(1, timeline.length - 1)) * svgWidth;
    const y = svgHeight - (pt.wpm / maxWpm) * svgHeight;
    return `${x},${y}`;
  }).join(' ');

  const rawPoints = timeline.map((pt, idx) => {
    const x = (idx / Math.max(1, timeline.length - 1)) * svgWidth;
    const y = svgHeight - (pt.rawWpm / maxWpm) * svgHeight;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div id="test-results-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-scaleUp">
        {/* Header Banner */}
        <div className="relative p-6 bg-[#0d0d0d] border-b border-white/5 text-center">
          {result.isPersonalBest && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 rounded-full bg-white/10 border border-white/20 text-white text-[10px] uppercase tracking-widest font-mono">
              <Sparkles className="w-3 h-3 text-white" />
              <span>NEW RECORD</span>
            </div>
          )}
          <h2 className="font-editorial text-3xl font-light text-white tracking-wide">Test Summary</h2>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="text-xs uppercase tracking-wider text-white/70">
              {rating.label}
            </span>
            <span className="text-xs text-white/30">•</span>
            <span className="text-xs font-mono text-white/50">Rating {performance}/100</span>
          </div>
        </div>

        {/* Primary Scores Grid */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5 text-center">
              <span className="text-[10px] uppercase tracking-wider text-white/40">Net Speed</span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="font-editorial text-3xl font-light text-white">{result.wpm}</span>
                <span className="text-[10px] uppercase font-mono text-white/40">WPM</span>
              </div>
              <span className="text-[10px] font-mono text-white/30">Raw: {result.rawWpm}</span>
            </div>

            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5 text-center">
              <span className="text-[10px] uppercase tracking-wider text-white/40">Accuracy</span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="font-editorial text-3xl font-light text-white">{result.accuracy}%</span>
              </div>
              <span className="text-[10px] font-mono text-white/30">{result.errors} errors</span>
            </div>

            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5 text-center">
              <span className="text-[10px] uppercase tracking-wider text-white/40">Consistency</span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="font-editorial text-3xl font-light text-white">{result.consistency}%</span>
              </div>
              <span className="text-[10px] font-mono text-white/30">Pace stability</span>
            </div>

            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5 text-center">
              <span className="text-[10px] uppercase tracking-wider text-white/40">XP Earned</span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="font-editorial text-3xl font-light text-white">+{result.xpEarned}</span>
              </div>
              <span className="text-[10px] font-mono text-white/30">Progression</span>
            </div>
          </div>

          {/* Speed Graph (WPM over time) */}
          {timeline.length > 1 && (
            <div className="p-4 rounded-xl bg-[#080808] border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs text-white/70">
                <div className="flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-white/50" />
                  <span className="text-[11px] uppercase tracking-wider">Velocity Curve</span>
                </div>
                <div className="flex items-center gap-3 text-[10px] uppercase tracking-wider font-mono">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-white" />
                    <span className="text-white/60">Net WPM</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-white/30" />
                    <span className="text-white/40">Raw WPM</span>
                  </div>
                </div>
              </div>

              <div className="h-28 w-full pt-2">
                <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
                  {/* Grid Lines */}
                  <line x1="0" y1={svgHeight * 0.25} x2={svgWidth} y2={svgHeight * 0.25} stroke="#222" strokeDasharray="3 3" />
                  <line x1="0" y1={svgHeight * 0.5} x2={svgWidth} y2={svgHeight * 0.5} stroke="#222" strokeDasharray="3 3" />
                  <line x1="0" y1={svgHeight * 0.75} x2={svgWidth} y2={svgHeight * 0.75} stroke="#222" strokeDasharray="3 3" />

                  {/* Raw WPM Line */}
                  <polyline
                    fill="none"
                    stroke="#555"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                    points={rawPoints}
                  />

                  {/* Net WPM Line */}
                  <polyline
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                </svg>
              </div>
            </div>
          )}

          {/* Deep Character Breakdown */}
          <div className="grid grid-cols-4 gap-2 text-center text-xs py-2 border-y border-white/5">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-white/40">Correct Chars</span>
              <p className="font-mono font-medium text-white text-sm mt-0.5">{result.correctChars}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-white/40">Incorrect Chars</span>
              <p className="font-mono font-medium text-rose-400 text-sm mt-0.5">{result.incorrectChars}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-white/40">Backspaces</span>
              <p className="font-mono font-medium text-white/70 text-sm mt-0.5">{result.backspaces}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-white/40">Duration</span>
              <p className="font-mono font-medium text-white text-sm mt-0.5">{result.durationSeconds}s</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              id="result-close-btn"
              onClick={() => {
                sound.playKeyClick();
                onClose();
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-white/40 hover:text-white text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Back to Menu
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                id="result-restart-btn"
                onClick={() => {
                  sound.playKeyClick();
                  onRestart();
                }}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry (R)</span>
              </button>

              <button
                id="result-next-btn"
                onClick={() => {
                  sound.playKeyClick();
                  onNextDrill();
                }}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black font-semibold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <span>Next Test</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
