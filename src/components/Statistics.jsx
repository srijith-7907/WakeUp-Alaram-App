import React from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Flame,
  Target,
  XCircle,
} from 'lucide-react';
import { getDerivedStats } from '../logic/statisticsManager';
import { formatDurationSeconds } from '../utils/timeUtils';

export default function Statistics({ stats, activeAlarmsCount }) {
  const derived = getDerivedStats(stats);

  const statCards = [
    {
      label: 'Total Alarms Scheduled',
      value: stats.totalScheduled,
      sub: `${activeAlarmsCount} currently enabled`,
      icon: Target,
      accent: 'text-blue-400 bg-blue-500/15',
    },
    {
      label: 'Successful Wake-Ups',
      value: stats.successfulWakeups,
      sub: `${derived.successRate}% completion rate`,
      icon: CheckCircle2,
      accent: 'text-emerald-400 bg-emerald-500/15',
    },
    {
      label: 'Timed-Out Alarms',
      value: stats.timedOutAlarms,
      sub: 'Exceeded max ring time',
      icon: AlertTriangle,
      accent: 'text-amber-400 bg-amber-500/15',
    },
    {
      label: 'Missed Alarms',
      value: stats.missedAlarms,
      sub: 'Tab closed or suspended',
      icon: XCircle,
      accent: 'text-rose-400 bg-rose-500/15',
    },
    {
      label: 'Avg Solve Time',
      value: `${derived.avgSolveTimeSeconds}s`,
      sub: 'Across solved challenges',
      icon: Clock,
      accent: 'text-violet-400 bg-violet-500/15',
    },
    {
      label: 'Avg Incorrect Attempts',
      value: derived.avgIncorrectAttempts,
      sub: 'Per alarm trigger',
      icon: BarChart3,
      accent: 'text-sky-400 bg-sky-500/15',
    },
    {
      label: 'Current Wake-Up Streak',
      value: stats.currentStreak,
      sub: 'Consecutive solved alarms',
      icon: Flame,
      accent: 'text-orange-400 bg-orange-500/15',
    },
    {
      label: 'Longest Wake-Up Streak',
      value: stats.longestStreak,
      sub: 'Personal record',
      icon: Award,
      accent: 'text-amber-300 bg-amber-500/15',
    },
  ];

  // Outcome breakdown bars
  const breakdownItems = [
    { label: 'Successful', count: stats.successfulWakeups, color: 'bg-emerald-500' },
    { label: 'Timed Out', count: stats.timedOutAlarms, color: 'bg-amber-500' },
    { label: 'Missed', count: stats.missedAlarms, color: 'bg-rose-500' },
    { label: 'Overridden', count: stats.overriddenAlarms, color: 'bg-slate-500' },
  ];
  const maxBreakdown = Math.max(1, ...breakdownItems.map((i) => i.count));

  // Recent solved challenges for solve-time chart
  const recentSolved = stats.history
    .filter((item) => item.outcome === 'success' && typeof item.solveTimeSeconds === 'number')
    .slice(0, 8)
    .reverse();
  const maxSolveTime = Math.max(10, ...recentSolved.map((item) => item.solveTimeSeconds));

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Wake-Up Statistics</h1>
        <p className="text-sm text-slate-400">
          Only alarms dismissed by answering the challenge correctly count as successful wake-ups.
        </p>
      </div>

      {/* 8 Core Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-800 bg-[#111827] p-5 transition-colors hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-mono text-3xl font-bold text-white">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Outcome Breakdown Chart */}
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
          <h2 className="text-base font-bold text-white">Alarm Outcome Breakdown</h2>
          <p className="text-xs text-slate-400">
            Distribution across {derived.totalAttemptsRecorded} recorded alarm events
          </p>

          <div className="mt-5 space-y-4">
            {breakdownItems.map((item) => {
              const widthPct = Math.round((item.count / maxBreakdown) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">{item.label}</span>
                    <span className="font-mono font-semibold text-white">{item.count}</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${item.count === 0 ? 0 : Math.max(4, widthPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Solve Time Trend Chart */}
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
          <h2 className="text-base font-bold text-white">Recent Solve Time Trend</h2>
          <p className="text-xs text-slate-400">
            Time taken to answer the challenge in recent successful wake-ups
          </p>

          {recentSolved.length === 0 ? (
            <div className="flex h-44 items-center justify-center text-center text-sm text-slate-500">
              Complete an alarm challenge to see your solve-time chart.
            </div>
          ) : (
            <div className="mt-6 flex h-44 items-end gap-3 border-b border-slate-800 pb-2">
              {recentSolved.map((item) => {
                const heightPct = Math.max(12, Math.round((item.solveTimeSeconds / maxSolveTime) * 100));
                return (
                  <div
                    key={item.id}
                    className="flex flex-1 flex-col items-center justify-end gap-2"
                    title={`${item.alarmLabel}: ${item.solveTimeSeconds}s`}
                  >
                    <span className="font-mono text-[11px] font-semibold text-violet-300">
                      {item.solveTimeSeconds}s
                    </span>
                    <div
                      className="w-full max-w-[36px] rounded-t-lg bg-violet-600/80 transition-all hover:bg-violet-500"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="max-w-full truncate text-[10px] text-slate-400">
                      {new Date(item.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Recent Activity Log */}
      <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <h2 className="text-base font-bold text-white">Recent Activity Log</h2>
        {stats.history.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No wake-up activity recorded yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-800/80">
            {stats.history.slice(0, 10).map((evt) => {
              const badgeMap = {
                success: 'bg-emerald-500/15 text-emerald-300',
                timeout: 'bg-amber-500/15 text-amber-300',
                missed: 'bg-rose-500/15 text-rose-300',
                override: 'bg-slate-700 text-slate-300',
              };
              return (
                <div
                  key={evt.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-white">{evt.alarmLabel}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(evt.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    {evt.solveTimeSeconds !== null && (
                      <span className="font-mono text-slate-300">
                        Solved in {formatDurationSeconds(evt.solveTimeSeconds)}
                      </span>
                    )}
                    <span className="text-slate-400">
                      {evt.incorrectAttempts} wrong
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                        badgeMap[evt.outcome] || badgeMap.override
                      }`}
                    >
                      {evt.outcome}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
