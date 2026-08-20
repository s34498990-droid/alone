import React, { useState, useMemo } from 'react';
import {
  HelpCircle,
  Sparkles,
  Zap,
  Hand,
  Keyboard,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  BookOpen,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  analyzeWordTypingPlan,
  getCharGuide,
  KeystrokeGuide,
  PUNCTUATION_EXPLORER_ITEMS,
  PUNCTUATION_MAP
} from '../utils/punctuationGuide';

interface PunctuationGuidePanelProps {
  currentWord?: string;
  targetText?: string;
  typedLength?: number;
  currentChar?: string;
  title?: string;
  isCompact?: boolean;
}

export const PunctuationGuidePanel: React.FC<PunctuationGuidePanelProps> = ({
  currentWord,
  targetText,
  typedLength = 0,
  currentChar,
  title = "Punctuation & Keystroke Guidance System",
  isCompact = false
}) => {
  const [activeTab, setActiveTab] = useState<'live-word' | 'explorer' | 'rules'>('live-word');
  const [selectedExplorerChar, setSelectedExplorerChar] = useState<string>('?');
  const [manualCharSelectIdx, setManualCharSelectIdx] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Derive the active word from targetText and typedLength if not explicitly passed
  const { derivedWord, charIndexInWord } = useMemo(() => {
    if (currentWord) {
      return { derivedWord: currentWord, charIndexInWord: 0 };
    }

    if (!targetText) {
      return { derivedWord: 'Ready, set, go!', charIndexInWord: 0 };
    }

    // Split targetText into words preserving positions
    const words = targetText.split(' ');
    let charCounter = 0;
    let targetWord = words[0] || '';
    let inWordIndex = 0;

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const wordStart = charCounter;
      const wordEnd = charCounter + w.length;

      if (typedLength >= wordStart && typedLength <= wordEnd) {
        targetWord = w;
        inWordIndex = Math.max(0, Math.min(w.length - 1, typedLength - wordStart));
        break;
      }

      charCounter += w.length + 1; // +1 for space
    }

    // Fallback if at the very end
    if (!targetWord && words.length > 0) {
      targetWord = words[words.length - 1];
      inWordIndex = targetWord.length - 1;
    }

    return { derivedWord: targetWord, charIndexInWord: inWordIndex };
  }, [currentWord, targetText, typedLength]);

  const wordPlan = useMemo(() => {
    return analyzeWordTypingPlan(derivedWord);
  }, [derivedWord]);

  // Determine which character guide to focus on
  const activeCharIdx = manualCharSelectIdx !== null ? manualCharSelectIdx : charIndexInWord;
  const activeGuide: KeystrokeGuide = useMemo(() => {
    if (currentChar) {
      return getCharGuide(currentChar);
    }
    if (wordPlan.characters.length > 0 && wordPlan.characters[activeCharIdx]) {
      return wordPlan.characters[activeCharIdx];
    }
    return getCharGuide(derivedWord[0] || '.');
  }, [currentChar, wordPlan, activeCharIdx, derivedWord]);

  // Explorer guide for selected symbol
  const explorerGuide = useMemo(() => {
    return getCharGuide(selectedExplorerChar);
  }, [selectedExplorerChar]);

  return (
    <div
      id="punctuation-guide-panel"
      className="p-5 rounded-xl bg-[#090a0a] border border-white/10 space-y-4 shadow-xl transition-all duration-200"
    >
      {/* Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400">
            <Keyboard className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs uppercase tracking-widest text-white font-mono font-medium">
                {title}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono uppercase tracking-wider">
                Live Typing Assistant
              </span>
            </div>
            <p className="text-[11px] text-white/40">
              Interactive guidance showing the optimal finger movements and Shift modifier sequences.
            </p>
          </div>
        </div>

        {/* View Mode Tabs & Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0f1112] border border-white/5 text-[10px] font-mono uppercase tracking-wider">
            <button
              id="guide-tab-live"
              onClick={() => setActiveTab('live-word')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                activeTab === 'live-word'
                  ? 'bg-white text-black font-semibold'
                  : 'text-white/40 hover:text-white/80'
              }`}
            >
              Active Word
            </button>
            <button
              id="guide-tab-explorer"
              onClick={() => setActiveTab('explorer')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                activeTab === 'explorer'
                  ? 'bg-white text-black font-semibold'
                  : 'text-white/40 hover:text-white/80'
              }`}
            >
              Symbol Explorer
            </button>
            <button
              id="guide-tab-rules"
              onClick={() => setActiveTab('rules')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-white text-black font-semibold'
                  : 'text-white/40 hover:text-white/80'
              }`}
            >
              Pro Rules
            </button>
          </div>

          <button
            onClick={() => setIsExpanded(p => !p)}
            className="p-1.5 rounded-lg bg-[#0f1112] border border-white/5 text-white/40 hover:text-white/80 text-xs transition-colors cursor-pointer"
            title={isExpanded ? 'Collapse Guidance Panel' : 'Expand Guidance Panel'}
          >
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <>
          {/* TAB 1: LIVE ACTIVE WORD TYPING GUIDE */}
          {activeTab === 'live-word' && (
            <div className="space-y-4">
              {/* Word Ribbon Display */}
              <div className="p-3.5 rounded-lg bg-[#0e1011] border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 mb-1 flex items-center gap-1.5">
                    <span>Target Word Structure</span>
                    {wordPlan.punctuationCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[9px]">
                        {wordPlan.punctuationCount} Punctuation Mark{wordPlan.punctuationCount > 1 ? 's' : ''}
                      </span>
                    )}
                    {wordPlan.shiftCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[9px]">
                        {wordPlan.shiftCount} Shift Modifier{wordPlan.shiftCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  {/* Character Tiles */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {wordPlan.characters.map((item, idx) => {
                      const isCurrentActive = idx === activeCharIdx;
                      const isPunct = Object.keys(PUNCTUATION_MAP).includes(item.char);

                      return (
                        <button
                          key={idx}
                          onClick={() => setManualCharSelectIdx(idx)}
                          className={`px-3 py-2 rounded-lg font-mono text-base font-medium transition-all duration-150 flex flex-col items-center justify-center min-w-[38px] cursor-pointer ${
                            isCurrentActive
                              ? 'bg-white text-black ring-2 ring-emerald-400 font-bold scale-105 shadow-lg'
                              : isPunct
                              ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/50'
                              : 'bg-white/5 border border-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span>{item.char === ' ' ? '␣' : item.char}</span>
                          <span
                            className="w-1.5 h-1.5 rounded-full mt-1"
                            style={{ backgroundColor: item.fingerColor }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Complexity & Tip Summary */}
                <div className="md:max-w-xs text-right md:text-left text-xs bg-white/5 p-3 rounded-lg border border-white/5">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[10px] uppercase tracking-wider mb-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Tactile Strategy</span>
                  </div>
                  <p className="text-[11px] text-white/70 leading-relaxed">
                    {wordPlan.summaryTip}
                  </p>
                </div>
              </div>

              {/* Step-by-Step Keystroke Recipe Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Left Box: Key Combination Recipe */}
                <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 space-y-3 flex flex-col justify-center">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 flex items-center justify-between">
                    <span>Keystroke Formula</span>
                    <span className="text-white/60">Char #{activeCharIdx + 1}</span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {activeGuide.isShiftRequired && (
                      <>
                        <div className="px-3 py-1.5 rounded-md bg-cyan-950 border border-cyan-500/50 text-cyan-300 font-mono text-xs uppercase tracking-wider font-semibold shadow-sm flex items-center gap-1">
                          <span>⇧</span>
                          <span>{activeGuide.shiftHand?.toUpperCase()} SHIFT</span>
                        </div>
                        <span className="text-white/40 font-mono text-sm">+</span>
                      </>
                    )}
                    <div className="px-4 py-2 rounded-md bg-white text-black font-mono text-lg font-bold shadow-md">
                      {activeGuide.keyLabel}
                    </div>
                  </div>

                  <div className="text-[11px] text-white/60 font-mono">
                    Base Physical Key: <strong className="text-white">[{activeGuide.baseKey.toUpperCase()}]</strong>
                  </div>
                </div>

                {/* Middle Box: Finger & Hand Movement Instructions */}
                <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 space-y-2 flex flex-col justify-center">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                    <Hand className="w-3 h-3 text-emerald-400" />
                    <span>Anatomical Finger Guide</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-4 h-4 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: activeGuide.fingerColor }}
                    />
                    <div>
                      <h4 className="text-sm font-semibold text-white font-mono">
                        {activeGuide.targetFinger} ({activeGuide.targetHand.toUpperCase()} HAND)
                      </h4>
                      {activeGuide.isShiftRequired && (
                        <p className="text-[11px] text-cyan-300 font-mono">
                          Hold Shift with: {activeGuide.shiftFinger}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-white/70 leading-relaxed pt-1">
                    {activeGuide.description}
                  </p>
                </div>

                {/* Right Box: Pro Tip & Ergonomics */}
                <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 space-y-2 flex flex-col justify-center">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Zap className="w-3 h-3" />
                    <span>Pro Precision Tip</span>
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed">
                    {activeGuide.proTip || 'Maintain light finger curvature. Strike crisp and bounce straight back to home row position.'}
                  </p>
                  <div className="pt-1 flex items-center gap-2 text-[10px] text-white/40 font-mono">
                    <span>Anchor Points:</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-white/60">Left (F)</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-white/60">Right (J)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PUNCTUATION SYMBOL EXPLORER */}
          {activeTab === 'explorer' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-white/40 font-mono">
                <span>Select any punctuation mark below to inspect its exact keystroke recipe:</span>
                <span className="text-emerald-400">Total 18 Punctuation Marks</span>
              </div>

              {/* Grid of Punctuation Keys */}
              <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-12 gap-1.5">
                {PUNCTUATION_EXPLORER_ITEMS.map((item) => {
                  const isSelected = selectedExplorerChar === item.symbol;
                  return (
                    <button
                      key={item.symbol}
                      onClick={() => setSelectedExplorerChar(item.symbol)}
                      className={`h-11 rounded-lg font-mono text-base font-medium flex flex-col items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-400 text-black font-bold ring-2 ring-emerald-400 scale-105 shadow-lg'
                          : 'bg-[#111315] text-white/80 border border-white/5 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span>{item.symbol}</span>
                      <span className="text-[8px] opacity-60 truncate max-w-[28px]">{item.combo.replace('Shift + ', '⇧')}</span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Symbol Detail Card */}
              <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">Symbol & Combo</div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-mono font-bold text-white">{selectedExplorerChar}</span>
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-white font-mono">
                        {PUNCTUATION_EXPLORER_ITEMS.find(p => p.symbol === selectedExplorerChar)?.name}
                      </div>
                      <div className="text-[11px] text-emerald-400 font-mono">
                        {explorerGuide.isShiftRequired ? `Shift + ${explorerGuide.baseKey}` : `Direct Key [${explorerGuide.baseKey}]`}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">Target Finger & Hand</div>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: explorerGuide.fingerColor }}
                    />
                    <span className="text-xs font-semibold text-white font-mono">
                      {explorerGuide.targetFinger} ({explorerGuide.targetHand.toUpperCase()})
                    </span>
                  </div>
                  <p className="text-[11px] text-white/60">
                    {explorerGuide.description}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">Ergonomic Recommendation</div>
                  <p className="text-xs text-white/80 leading-relaxed">
                    {explorerGuide.proTip}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PRO RULES FOR PUNCTUATION */}
          {activeTab === 'rules' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-400 font-mono font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rule #1: The Opposite-Hand Shift Law</span>
                </div>
                <p className="text-white/70 leading-relaxed">
                  When typing punctuation with your right hand (like <code className="text-emerald-300">?</code>, <code className="text-emerald-300">:</code>, <code className="text-emerald-300">"</code>, or <code className="text-emerald-300">( )</code>), <strong>always press Shift with your Left Pinky</strong>. This keeps your right hand free to strike without twisting your wrist.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 space-y-1.5">
                <div className="flex items-center gap-2 text-cyan-400 font-mono font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rule #2: Anchor & Pivot on F & J</span>
                </div>
                <p className="text-white/70 leading-relaxed">
                  When reaching down for commas <code className="text-cyan-300">,</code> or periods <code className="text-cyan-300">.</code>, keep your Right Index finger anchored on <strong className="text-white">J</strong>. Never float your whole hand away from home row.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-400 font-mono font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rule #3: Never Look Down for Quotes or Semicolons</span>
                </div>
                <p className="text-white/70 leading-relaxed">
                  The semicolon <code className="text-amber-300">;</code> is the natural home resting spot for your Right Pinky. The single quote <code className="text-amber-300">'</code> is just one key directly to its right. Practice feeling the horizontal flick without glancing down.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0f1112] border border-white/5 space-y-1.5">
                <div className="flex items-center gap-2 text-rose-400 font-mono font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Rule #4: Fluid Spacebar Rhythm</span>
                </div>
                <p className="text-white/70 leading-relaxed">
                  Punctuation is almost always immediately followed by a Space. Treat <code className="text-rose-300">, + Space</code> or <code className="text-rose-300">. + Space</code> as a single rhythmic two-beat cadence for smooth, high WPM flow.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
