import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import {
  TrendingUp,
  Trash2,
  Calendar,
  Clock,
  Zap,
  Target,
  Flame,
  Award
} from 'lucide-react';
import { AppStateData } from '../types';
import { sound } from '../utils/sound';

interface ProgressAnalyticsProps {
  state: AppStateData;
  onDeleteSession: (sessionId: string) => void;
}

type TimeRangeFilter = 'today' | '7d' | '30d' | 'all';

export const ProgressAnalytics: React.FC<ProgressAnalyticsProps> = ({
  state,
  onDeleteSession
}) => {
  const [filter, setFilter] = useState<TimeRangeFilter>('all');

  const now = Date.now();
  const history = state.typingHistory || [];

  const filteredSessions = history.filter(s => {
    if (filter === 'today') return now - s.timestamp <= 86400000;
    if (filter === '7d') return now - s.timestamp <= 7 * 86400000;
    if (filter === '30d') return now - s.timestamp <= 30 * 86400000;
    return true;
  });

  // Prepare WPM line chart data
  const chartData = filteredSessions.slice(-20).map((s, idx) => ({
    name: `#${idx + 1}`,
    wpm: s.wpm,
    rawWpm: s.rawWpm,
    accuracy: s.accuracy,
    date: new Date(s.timestamp).toLocaleDateString([], { month: 'numeric', day: 'numeric' })
  }));

  const pr = state.personalRecords;
  const totalMinutes = Math.round((state.todayStats?.practiceSeconds || 0) / 60);

  return (
    <div id="progress-analytics-view" className="max-w-6xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] uppercase tracking-widest font-mono mb-2">
            <TrendingUp className="w-3 h-3 text-white/50" />
            <span>Telemetry & Records</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Performance</h1>
          <p className="text-xs text-white/40 mt-1">
            Detailed insights into your speed velocity, accuracy drift, and practice milestones.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d0d0d] border border-white/5">
          {(['today', '7d', '30d', 'all'] as TimeRangeFilter[]).map(tab => (
            <button
              key={tab}
              id={`analytics-filter-${tab}`}
              onClick={() => {
                sound.playKeyClick();
                setFilter(tab);
              }}
              className={`px-3 py-1 rounded text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-white text-black font-semibold'
                  : 'text-white/40 hover:text-white/80'
              }`}
            >
              {tab === 'today' ? 'Today' : tab === '7d' ? '7 Days' : tab === '30d' ? '30 Days' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {/* Personal Records Bento Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5">
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Best 15s</span>
          <p className="font-editorial text-2xl font-light text-white font-mono mt-1">{pr.bestWpm15 || 0} WPM</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5">
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Best 30s</span>
          <p className="font-editorial text-2xl font-light text-white font-mono mt-1">{pr.bestWpm30 || 0} WPM</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5">
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Best 60s</span>
          <p className="font-editorial text-2xl font-light text-white font-mono mt-1">{pr.bestWpm60 || 0} WPM</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5">
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Peak Acc</span>
          <p className="font-editorial text-2xl font-light text-white font-mono mt-1">{pr.bestAccuracy || 100}%</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5">
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Streak Peak</span>
          <p className="font-editorial text-2xl font-light text-white font-mono mt-1">{state.streak?.longest || 1} Days</p>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5">
          <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">Today</span>
          <p className="font-editorial text-2xl font-light text-white font-mono mt-1">{totalMinutes}m</p>
        </div>
      </div>

      {/* Speed & Accuracy Progress Line Chart */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-xl font-light text-white">Speed Trajectory</h3>
            <p className="text-xs text-white/40">Net WPM vs Raw WPM over recent practice tests</p>
          </div>
        </div>

        <div className="h-64 w-full">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#666" fontSize={10} />
                <YAxis stroke="#666" fontSize={10} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0a0a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="wpm" name="Net WPM" stroke="#ffffff" strokeWidth={2} dot={{ r: 3, fill: '#fff' }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="rawWpm" name="Raw WPM" stroke="#666666" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-white/30 text-xs">
              Complete at least 2 typing tests to view progression trajectory chart.
            </div>
          )}
        </div>
      </div>

      {/* Session History Table */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-xl font-light text-white">Test History</h3>
            <p className="text-xs text-white/40">
              Showing {filteredSessions.length} recorded session{filteredSessions.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/5 text-white/40 uppercase text-[10px] tracking-wider">
                <th className="pb-3 px-2">Date</th>
                <th className="pb-3 px-2">Duration</th>
                <th className="pb-3 px-2">Net WPM</th>
                <th className="pb-3 px-2">Raw WPM</th>
                <th className="pb-3 px-2">Accuracy</th>
                <th className="pb-3 px-2">Errors</th>
                <th className="pb-3 px-2">XP</th>
                <th className="pb-3 px-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredSessions.length > 0 ? (
                filteredSessions.slice(-15).reverse().map(session => (
                  <tr key={session.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-2 text-white/70">
                      {new Date(session.timestamp).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-3 px-2 text-white/50 capitalize">
                      {session.durationSeconds}s
                    </td>
                    <td className="py-3 px-2 text-white font-medium">
                      {session.wpm}
                    </td>
                    <td className="py-3 px-2 text-white/40">
                      {session.rawWpm}
                    </td>
                    <td className="py-3 px-2 text-white/80">
                      {session.accuracy}%
                    </td>
                    <td className="py-3 px-2 text-rose-400">
                      {session.errors}
                    </td>
                    <td className="py-3 px-2 text-white/60">
                      +{session.xpEarned}
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => {
                          sound.playKeyClick();
                          onDeleteSession(session.id);
                        }}
                        className="p-1 rounded text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Delete Session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-white/30">
                    No sessions found. Start a typing test to log telemetry.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
