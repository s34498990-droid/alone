import React from 'react';
import {
  LayoutDashboard,
  Keyboard,
  Layers,
  BookOpen,
  Gamepad2,
  CalendarCheck,
  TrendingUp,
  Award,
  Grid3X3,
  Settings,
  Flame,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Sparkles,
  Hand,
  CheckSquare
} from 'lucide-react';
import { AppStateData, UserProfile } from '../types';
import { getXpProgressInLevel } from '../utils/metrics';
import { sound } from '../utils/sound';

export type ActiveTab =
  | 'dashboard'
  | 'select-keys'
  | 'test'
  | 'levels'
  | 'practice'
  | 'games'
  | 'daily-challenge'
  | 'progress'
  | 'achievements'
  | 'heatmap'
  | 'fingers'
  | 'analytics'
  | 'challenge'
  | 'settings';

interface NavigationProps {
  activeTab: ActiveTab;
  setActiveTab?: (tab: ActiveTab) => void;
  onTabChange?: (tab: any) => void;
  state?: AppStateData;
  profile?: UserProfile;
  dailyStreak?: number;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onUpdateState?: (updater: (prev: AppStateData) => AppStateData) => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  onTabChange,
  state,
  profile,
  dailyStreak,
  soundEnabled,
  onToggleSound,
  onUpdateState
}) => {
  const currentXp = state?.xp || 0;
  const xpInfo = getXpProgressInLevel(currentXp);
  const streakCount = dailyStreak ?? state?.streak?.current ?? 1;
  const isSoundOn = soundEnabled ?? state?.profile?.soundEnabled ?? true;

  const handleSelectTab = (tabId: ActiveTab) => {
    sound.playKeyClick();
    if (setActiveTab) setActiveTab(tabId);
    if (onTabChange) onTabChange(tabId);
  };

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'select-keys' as const, label: 'Select Keys', icon: CheckSquare },
    { id: 'levels' as const, label: 'Key Levels (1–28)', icon: Layers },
    { id: 'test' as const, label: 'Typing Test', icon: Keyboard },
    { id: 'practice' as const, label: 'Practice & Drills', icon: BookOpen },
    { id: 'fingers' as const, label: 'Finger Guide', icon: Hand },
    { id: 'games' as const, label: 'Arcade Suite', icon: Gamepad2 },
    { id: 'challenge' as const, label: 'Daily Challenge', icon: CalendarCheck },
    { id: 'heatmap' as const, label: 'Key Heatmap', icon: Grid3X3 },
    { id: 'analytics' as const, label: 'Analytics', icon: TrendingUp },
    { id: 'achievements' as const, label: 'Achievements', icon: Award },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  const handleToggleSound = () => {
    if (onToggleSound) {
      onToggleSound();
    } else if (onUpdateState) {
      onUpdateState(prev => {
        const next = !prev.profile.soundEnabled;
        sound.setConfig(next, prev.profile.soundVolume, prev.profile.soundType);
        return {
          ...prev,
          profile: { ...prev.profile, soundEnabled: next }
        };
      });
      sound.playKeyClick();
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        id="desktop-sidebar"
        className="hidden md:flex flex-col w-64 border-r border-white/5 bg-[#080808] text-[#d1d1d1] shrink-0 h-screen sticky top-0 z-30 select-none justify-between"
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-white/5 relative">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.4em] font-semibold text-white/40">
                Archive
              </span>
              <span className="text-[10px] font-mono text-white/40">Vol. 0042</span>
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <h1 className="font-editorial text-2xl font-light text-white tracking-wide">
                Alone
              </h1>
              <span className="text-[9px] uppercase tracking-[0.25em] text-white/30">
                Speed & Focus
              </span>
            </div>
          </div>

          {/* User Level & XP Bar */}
          <div className="mt-5 p-3 rounded-lg bg-[#0d0d0d] border border-white/5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <div className="flex items-center gap-1.5 font-medium text-white/80">
                <span className="text-[10px] uppercase tracking-wider text-white/50">Level</span>
                <span className="font-mono text-white text-xs">{xpInfo.currentLevel}</span>
              </div>
              <span className="text-[10px] font-mono text-white/40">
                {xpInfo.xpInThisLevel}/{xpInfo.xpNeededForNextLevel} XP
              </span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/60 rounded-full transition-all duration-500"
                style={{ width: `${xpInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id || (item.id === 'challenge' && activeTab === 'daily-challenge') || (item.id === 'analytics' && activeTab === 'progress');
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs tracking-wide transition-all text-left cursor-pointer ${
                  isSelected
                    ? 'bg-white/5 text-white border border-white/10 font-medium'
                    : 'text-white/40 hover:text-white/90 hover:bg-white/[0.02]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-white/40'}`} />
                <span className="uppercase tracking-[0.15em] text-[11px]">{item.label}</span>
                {item.id === 'challenge' && state?.dailyChallenge && !state.dailyChallenge.completed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400/80 animate-pulse" />
                )}
                {item.id === 'heatmap' && (
                  <span className="ml-auto text-[9px] px-1.5 py-0.2 rounded bg-white/5 text-white/50 font-mono">
                    LIVE
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Toggles Footer */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/5 text-white/70 text-[10px] uppercase tracking-wider font-mono">
              <Flame className="w-3 h-3 text-amber-400/80" />
              <span>{streakCount}d Streak</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              id="sidebar-sound-toggle"
              onClick={handleToggleSound}
              className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              title={isSoundOn ? 'Mute Keystroke Audio' : 'Enable Keystroke Audio'}
              aria-label="Toggle sound"
            >
              {isSoundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-white/30" />}
            </button>
            <div className="flex items-center gap-1.5 ml-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400/70" />
              <span className="text-[9px] uppercase tracking-widest text-white/30">Offline</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top & Bottom Navigation */}
      <div id="mobile-top-bar" className="md:hidden flex items-center justify-between p-3.5 bg-[#080808]/95 backdrop-blur-md border-b border-white/5 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="font-editorial text-lg font-light text-white tracking-wide">Alone</span>
          <span className="text-[9px] uppercase tracking-widest text-white/30 ml-1">Archive</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 text-white/70 font-mono text-[10px] border border-white/5">
            <Flame className="w-3 h-3 text-amber-400" />
            <span>{streakCount}d</span>
          </div>
          <div className="px-2 py-0.5 rounded bg-white/5 text-white/60 font-mono text-[10px] border border-white/5">
            Lv. {xpInfo.currentLevel}
          </div>
        </div>
      </div>

      <nav id="mobile-bottom-nav" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#080808]/95 backdrop-blur-md border-t border-white/5 flex items-center justify-around py-2 px-1">
        {[
          { id: 'dashboard' as const, label: 'Home', icon: LayoutDashboard },
          { id: 'test' as const, label: 'Test', icon: Keyboard },
          { id: 'practice' as const, label: 'Practice', icon: BookOpen },
          { id: 'games' as const, label: 'Games', icon: Gamepad2 },
          { id: 'analytics' as const, label: 'Stats', icon: TrendingUp },
          { id: 'settings' as const, label: 'Config', icon: Settings },
        ].map(item => {
          const Icon = item.icon;
          const isSelected = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`mobile-nav-${item.id}`}
              onClick={() => handleSelectTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg text-[9px] uppercase tracking-wider transition-colors ${
                isSelected ? 'text-white font-semibold' : 'text-white/40'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${isSelected ? 'text-white' : 'text-white/40'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
