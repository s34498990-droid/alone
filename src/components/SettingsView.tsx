import React, { useState } from 'react';
import {
  Settings,
  Volume2,
  Palette,
  Download,
  Upload,
  RotateCcw,
  User,
  ShieldAlert,
  Keyboard,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { AccentColor, AppStateData, KeyboardSoundType, ThemeMode, UserProfile } from '../types';
import { sound } from '../utils/sound';

interface SettingsViewProps {
  state: AppStateData;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onExportData: () => void;
  onImportData: (jsonData: string) => boolean;
  onResetAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onUpdateProfile,
  onExportData,
  onImportData,
  onResetAllData
}) => {
  const [nameInput, setNameInput] = useState<string>(state.profile.name);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const profile = state.profile;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      onUpdateProfile({ name: nameInput.trim() });
      sound.playSuccess();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const success = onImportData(content);
        if (success) {
          setImportStatus('Data imported successfully!');
          sound.playSuccess();
        } else {
          setImportStatus('Failed to parse backup JSON file.');
          sound.playError();
        }
      }
    };
    reader.readAsText(file);
  };

  const accentColors: { name: string; key: AccentColor; hex: string }[] = [
    { name: 'Cyan Blue', key: 'cyan', hex: '#06b6d4' },
    { name: 'Emerald', key: 'emerald', hex: '#10b981' },
    { name: 'Amber Gold', key: 'amber', hex: '#f59e0b' },
    { name: 'Violet Neon', key: 'violet', hex: '#a855f7' },
    { name: 'Rose Red', key: 'rose', hex: '#f43f5e' },
    { name: 'Blue Ocean', key: 'blue', hex: '#3b82f6' }
  ];

  return (
    <div id="settings-view" className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Settings className="w-3 h-3 text-white/50" />
            <span>Preferences & System</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">System Settings</h1>
          <p className="text-xs text-white/40 mt-1">
            Configure audio synthesis, typography scale, and local backup storage.
          </p>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-white/70 flex items-center gap-2 font-mono">
          <User className="w-3.5 h-3.5 text-white/40" />
          <span>Typist Handle</span>
        </h3>

        <form onSubmit={handleProfileSave} className="flex flex-col sm:flex-row gap-3">
          <input
            id="profile-name-input"
            type="text"
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            placeholder="Your typist handle"
            className="flex-1 px-4 py-2.5 rounded-lg bg-[#0d0d0d] border border-white/10 text-sm text-white focus:outline-none focus:border-white/30 font-mono"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Save Handle
          </button>
        </form>
      </div>

      {/* Sound & Audio Synthesizer Controls */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-5">
        <h3 className="text-xs uppercase tracking-wider text-white/70 flex items-center gap-2 font-mono">
          <Volume2 className="w-3.5 h-3.5 text-white/40" />
          <span>Audio Synthesis</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Sound Toggle */}
          <div className="flex items-center justify-between p-4 rounded-lg bg-[#0d0d0d] border border-white/5">
            <div>
              <span className="text-xs uppercase tracking-wider text-white block">Key Sound</span>
              <p className="text-[10px] text-white/40">Synthesized mechanical feedback</p>
            </div>
            <button
              id="sound-toggle-btn"
              onClick={() => {
                const next = !profile.soundEnabled;
                onUpdateProfile({ soundEnabled: next });
                sound.setEnabled(next);
                if (next) sound.playKeyClick();
              }}
              className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                profile.soundEnabled ? 'bg-white' : 'bg-white/10'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full transition-transform ${
                  profile.soundEnabled ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white/40'
                }`}
              />
            </button>
          </div>

          {/* Sound Type Selection */}
          <div className="p-4 rounded-lg bg-[#0d0d0d] border border-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-white">Profile</span>
              <button
                onClick={() => sound.playKeyClick()}
                className="text-[10px] uppercase font-mono text-white/50 hover:text-white cursor-pointer"
              >
                Test Sound
              </button>
            </div>
            <select
              value={profile.soundType}
              onChange={e => {
                const val = e.target.value as KeyboardSoundType;
                onUpdateProfile({ soundType: val });
                sound.setSoundType(val);
                sound.playKeyClick();
              }}
              className="w-full px-3 py-1.5 rounded bg-[#141414] border border-white/10 text-xs text-white/80"
            >
              <option value="mechanical-blue">Cherry MX Blue (Crisp Click)</option>
              <option value="mechanical-brown">Cherry MX Brown (Deep Thock)</option>
              <option value="typewriter">Vintage Royal Typewriter</option>
              <option value="soft">Soft Gentle Bubble</option>
              <option value="beep">Retro Cyber Terminal</option>
              <option value="off">Mute Sound</option>
            </select>
          </div>
        </div>

        {/* Volume Slider */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] uppercase tracking-wider text-white/40">Master Output</span>
            <span className="text-white font-mono font-bold text-xs">{Math.round(profile.soundVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={profile.soundVolume}
            onChange={e => {
              const val = parseFloat(e.target.value);
              onUpdateProfile({ soundVolume: val });
              sound.setVolume(val);
            }}
            className="w-full accent-white cursor-pointer"
          />
        </div>
      </div>

      {/* Visuals & Theme */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-white/70 flex items-center gap-2 font-mono">
          <Palette className="w-3.5 h-3.5 text-white/40" />
          <span>Display & Typography</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Font Scale */}
          <div className="p-3.5 rounded-lg bg-[#0d0d0d] border border-white/5 space-y-2">
            <span className="text-xs uppercase tracking-wider text-white block">Font Scale</span>
            <select
              value={profile.fontSize}
              onChange={e => onUpdateProfile({ fontSize: e.target.value as any })}
              className="w-full px-3 py-1.5 rounded bg-[#141414] border border-white/10 text-xs text-white/80"
            >
              <option value="sm">Small (24px)</option>
              <option value="md">Standard (28px)</option>
              <option value="lg">Large (32px)</option>
              <option value="xl">Extra Large (36px)</option>
            </select>
          </div>

          {/* Smooth Cursor */}
          <div className="p-3.5 rounded-lg bg-[#0d0d0d] border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-white block">Smooth Caret</span>
              <p className="text-[10px] text-white/40">Animated cursor gliding</p>
            </div>
            <button
              onClick={() => onUpdateProfile({ smoothCursor: !profile.smoothCursor })}
              className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                profile.smoothCursor ? 'bg-white' : 'bg-white/10'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full transition-transform ${
                  profile.smoothCursor ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white/40'
                }`}
              />
            </button>
          </div>

          {/* Error Highlighting */}
          <div className="p-3.5 rounded-lg bg-[#0d0d0d] border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-white block">Error Glow</span>
              <p className="text-[10px] text-white/40">Highlight mistakes</p>
            </div>
            <button
              onClick={() => onUpdateProfile({ highlightErrors: !profile.highlightErrors })}
              className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                profile.highlightErrors ? 'bg-white' : 'bg-white/10'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full transition-transform ${
                  profile.highlightErrors ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white/40'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Cheatsheet */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-3">
        <h3 className="text-xs uppercase tracking-wider text-white/70 flex items-center gap-2 font-mono">
          <Keyboard className="w-3.5 h-3.5 text-white/40" />
          <span>Keyboard Shortcuts</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0d0d0d] border border-white/5">
            <span className="text-white/60">Quick Test Restart</span>
            <kbd className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-white text-[11px]">
              Tab
            </kbd>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0d0d0d] border border-white/5">
            <span className="text-white/60">Focus Typing Input</span>
            <kbd className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-white text-[11px]">
              Click Area
            </kbd>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0d0d0d] border border-white/5">
            <span className="text-white/60">Submit Word (Arcade)</span>
            <kbd className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-white text-[11px]">
              Space / Enter
            </kbd>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#0d0d0d] border border-white/5">
            <span className="text-white/60">Close Modals / Pause</span>
            <kbd className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-white text-[11px]">
              Esc
            </kbd>
          </div>
        </div>
      </div>

      {/* Data Backup & Reset */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-white/70 flex items-center gap-2 font-mono">
          <Download className="w-3.5 h-3.5 text-white/40" />
          <span>Offline Data Backup & Portability</span>
        </h3>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              sound.playSuccess();
              onExportData();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-white text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-white/60" />
            <span>Export JSON</span>
          </button>

          <label className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-white text-xs uppercase tracking-wider transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-white/60" />
            <span>Import JSON</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Telemetry</span>
          </button>
        </div>

        {importStatus && (
          <p className="text-xs font-mono text-white/70 animate-fadeIn">{importStatus}</p>
        )}

        {/* Reset Confirmation Modal */}
        {showResetConfirm && (
          <div className="p-5 rounded-lg bg-rose-950/20 border border-rose-500/30 space-y-3">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4" />
              <span>Are you sure you want to erase all test history and achievements?</span>
            </div>
            <p className="text-xs text-white/50">
              This action cannot be undone. All your stats, heatmap telemetry, and personal records will be reset to defaults.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={() => {
                  setShowResetConfirm(false);
                  onResetAllData();
                  sound.playError();
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs uppercase tracking-wider cursor-pointer"
              >
                Yes, Reset Everything
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-lg bg-white/5 text-white/70 text-xs uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
