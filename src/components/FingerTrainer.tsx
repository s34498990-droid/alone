import React from 'react';
import { FINGER_MAPPINGS, getFingerForKey } from '../data/lessons';

interface FingerTrainerProps {
  activeKey?: string;
}

export const FingerTrainer: React.FC<FingerTrainerProps> = ({ activeKey = 'f' }) => {
  const activeFinger = getFingerForKey(activeKey);

  const keyboardRows = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
    ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
    ['CapsLock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\'', 'Enter'],
    ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
    ['Space']
  ];

  return (
    <div id="finger-trainer-view" className="space-y-6">
      {/* Active Finger Hint Banner */}
      <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-medium text-white text-xs border border-white/10"
            style={{ backgroundColor: '#171717' }}
          >
            {activeKey.toUpperCase()}
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-white">
              {activeFinger ? `${activeFinger.hand.toUpperCase()} HAND: ${activeFinger.finger}` : 'Touch Typing Stance'}
            </h4>
            <p className="text-[11px] text-white/40">
              Anchor index fingers on F & J keys.
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[10px] uppercase tracking-wider font-mono">
          <span className="px-2.5 py-1 rounded bg-white/5 border border-white/5 text-white/60">
            F & J Tactile Anchors
          </span>
        </div>
      </div>

      {/* Visual Keyboard with Finger Color Coding */}
      <div className="p-4 md:p-6 rounded-xl bg-[#080808] border border-white/5 overflow-x-auto shadow-inner">
        <div className="min-w-[640px] space-y-1.5 flex flex-col items-center">
          {keyboardRows.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1.5">
              {row.map((k, kIdx) => {
                const isSpace = k === 'Space';
                const isTarget = k.toLowerCase() === activeKey.toLowerCase() || (isSpace && activeKey === ' ');
                const finger = getFingerForKey(k);

                let widthClass = 'w-10 h-10';
                if (isSpace) widthClass = 'w-64 h-10';
                else if (k === 'Backspace' || k === 'Enter') widthClass = 'w-20 h-10';
                else if (k === 'CapsLock' || k === 'Tab') widthClass = 'w-16 h-10';
                else if (k === 'Shift') widthClass = 'w-24 h-10';

                return (
                  <div
                    key={kIdx}
                    className={`flex items-center justify-center rounded-lg text-xs font-mono transition-all duration-150 relative ${widthClass} ${
                      isTarget
                        ? 'bg-white text-black font-bold scale-105 z-10 shadow-lg'
                        : 'bg-[#111111] text-white/50 border border-white/5'
                    }`}
                  >
                    <span>{k}</span>
                    {/* Anchor bumps for F & J */}
                    {(k === 'f' || k === 'j') && (
                      <span className="absolute bottom-1 w-2 h-0.5 bg-white/40 rounded-full" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Finger Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2 text-xs">
        {FINGER_MAPPINGS.map((f, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-lg bg-[#0a0a0a] border transition-colors flex items-center gap-2 ${
              activeFinger?.finger === f.finger ? 'border-white/30 bg-white/5' : 'border-white/5'
            }`}
          >
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: f.color }}
            />
            <div className="overflow-hidden">
              <span className="text-xs uppercase tracking-wider text-white/80 block truncate">{f.finger}</span>
              <span className="text-[10px] font-mono text-white/30 truncate block">{f.keys.slice(0, 4).join(', ')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
