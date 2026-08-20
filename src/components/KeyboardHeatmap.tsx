import React, { useState } from 'react';
import {
  Grid3X3,
  Target,
  Sparkles,
  Info,
  Zap,
  TrendingDown,
  Clock,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { AppStateData, KeyStats } from '../types';
import { sound } from '../utils/sound';

interface KeyboardHeatmapProps {
  state: AppStateData;
  onTrainWeakKeys: (weakKeys: string[]) => void;
}

export const KeyboardHeatmap: React.FC<KeyboardHeatmapProps> = ({
  state,
  onTrainWeakKeys
}) => {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const keyboardLayout = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
    ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
    ['CapsLock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\'', 'Enter'],
    ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
    ['Space']
  ];

  // Helper to determine key color based on actual user data
  const getKeyPerformance = (keyChar: string): { bg: string; border: string; text: string; label: string; acc: number; stats?: KeyStats } => {
    const lower = keyChar.toLowerCase();
    const stats = state.keyboardStats[lower] || state.keyboardStats[keyChar];

    if (!stats || stats.attempts < 3) {
      return {
        bg: '#0d0d0d',
        border: 'rgba(255, 255, 255, 0.05)',
        text: 'rgba(255, 255, 255, 0.4)',
        label: 'Untested',
        acc: 100,
        stats
      };
    }

    const accuracy = Math.round((stats.correct / Math.max(1, stats.attempts)) * 100);

    if (accuracy >= 94) {
      return {
        bg: 'rgba(255, 255, 255, 0.15)',
        border: 'rgba(255, 255, 255, 0.3)',
        text: '#ffffff',
        label: 'Strong',
        acc: accuracy,
        stats
      };
    }

    if (accuracy >= 85) {
      return {
        bg: 'rgba(245, 158, 11, 0.12)',
        border: 'rgba(245, 158, 11, 0.3)',
        text: '#fbbf24',
        label: 'Average',
        acc: accuracy,
        stats
      };
    }

    return {
      bg: 'rgba(244, 63, 94, 0.15)',
      border: 'rgba(244, 63, 94, 0.35)',
      text: '#f87171',
      label: 'Weak Key',
      acc: accuracy,
      stats
    };
  };

  // Find all weak keys
  const weakKeysList = (Object.entries(state.keyboardStats) as [string, KeyStats][])
    .filter(([_, s]) => s && s.attempts >= 4 && (s.correct / s.attempts) < 0.90)
    .sort((a, b) => (a[1].correct / a[1].attempts) - (b[1].correct / b[1].attempts))
    .map(([k]) => k);

  const selectedStats = selectedKey ? getKeyPerformance(selectedKey) : null;

  return (
    <div id="keyboard-heatmap-view" className="max-w-5xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Grid3X3 className="w-3 h-3 text-white/50" />
            <span>Tactile Diagnostics</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Key Heatmap</h1>
          <p className="text-xs text-white/40 mt-1">
            Real-time visual map calculated from your actual keystroke telemetry and accuracy.
          </p>
        </div>

        {weakKeysList.length > 0 && (
          <button
            id="heatmap-train-weak-btn"
            onClick={() => {
              sound.playKeyClick();
              onTrainWeakKeys(weakKeysList);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-white/90 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Drill {weakKeysList.length} Weak Keys</span>
          </button>
        )}
      </div>

      {/* Heatmap Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-[#0a0a0a] border border-white/5 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-white/20 border border-white/40" />
            <span className="text-white/70 text-xs">Strong (94%+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500/40" />
            <span className="text-white/70 text-xs">Average (85-93%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-rose-500/20 border border-rose-500/40" />
            <span className="text-white/70 text-xs">Weak Key (&lt;85%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-[#0d0d0d] border border-white/5" />
            <span className="text-white/40 text-xs">Untested</span>
          </div>
        </div>

        <span className="text-white/40 text-[11px]">Click any key for diagnostics</span>
      </div>

      {/* Heatmap Keyboard Interactive Grid */}
      <div className="p-4 md:p-8 rounded-xl bg-[#080808] border border-white/5 overflow-x-auto shadow-xl">
        <div className="min-w-[660px] space-y-1.5 flex flex-col items-center">
          {keyboardLayout.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1.5">
              {row.map((k, kIdx) => {
                const perf = getKeyPerformance(k);
                const isSpace = k === 'Space';
                const isSelected = selectedKey?.toLowerCase() === k.toLowerCase();

                let widthClass = 'w-11 h-12';
                if (isSpace) widthClass = 'w-72 h-12';
                else if (k === 'Backspace' || k === 'Enter') widthClass = 'w-22 h-12';
                else if (k === 'CapsLock' || k === 'Tab') widthClass = 'w-18 h-12';
                else if (k === 'Shift') widthClass = 'w-24 h-12';

                return (
                  <button
                    key={kIdx}
                    id={`heatmap-key-${k}`}
                    onClick={() => {
                      sound.playKeyClick();
                      setSelectedKey(k);
                    }}
                    className={`flex flex-col items-center justify-center rounded-lg text-xs font-mono transition-all duration-150 relative cursor-pointer group ${widthClass} ${
                      isSelected
                        ? 'ring-1 ring-white scale-105 z-10'
                        : 'hover:scale-105'
                    }`}
                    style={{
                      backgroundColor: perf.bg,
                      border: `1px solid ${perf.border}`,
                      color: perf.text
                    }}
                  >
                    <span>{k}</span>
                    {perf.stats && perf.stats.attempts >= 3 && !isSpace && (
                      <span className="text-[9px] opacity-70">{perf.acc}%</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Key Diagnostic Modal / Inspection Card */}
      {selectedKey && selectedStats && (
        <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/10 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center font-mono text-base text-white shadow-sm"
                style={{ backgroundColor: selectedStats.bg, border: `1px solid ${selectedStats.border}`, color: selectedStats.text }}
              >
                {selectedKey.toUpperCase()}
              </div>
              <div>
                <h3 className="font-editorial text-xl font-light text-white">
                  Key Diagnostics: <span className="font-mono">"{selectedKey}"</span>
                </h3>
                <span className={`text-xs ${selectedStats.text}`}>
                  Status: {selectedStats.label} ({selectedStats.acc}% Accuracy)
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedKey(null)}
              className="text-xs text-white/50 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 cursor-pointer uppercase tracking-wider font-mono"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Attempts</span>
              <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">
                {selectedStats.stats?.attempts || 0}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Correct</span>
              <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">
                {selectedStats.stats?.correct || 0}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Errors</span>
              <p className="font-editorial text-xl font-light text-rose-400 font-mono mt-0.5">
                {selectedStats.stats?.errors || 0}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
              <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Latency</span>
              <p className="font-editorial text-xl font-light text-white font-mono mt-0.5">
                {selectedStats.stats && selectedStats.stats.attempts > 0
                  ? `${Math.round(selectedStats.stats.totalTimeMs / selectedStats.stats.attempts)}ms`
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
