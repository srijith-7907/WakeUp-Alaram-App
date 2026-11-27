import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Play,
  RotateCcw,
  ShieldAlert,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { ALLOWED_DURATIONS } from '../logic/alarmManager';
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS } from '../logic/adaptiveDifficulty';
import { QUESTION_CATEGORIES } from '../logic/questionGenerator';
import { ALARM_TONES, previewTone, stopAlarmSound } from '../utils/audioManager';

export default function Settings({
  settings,
  onUpdateSettings,
  notificationPermission,
  onRequestNotifications,
  onUnlockAudio,
  onResetStats,
  onClearAlarms,
}) {
  const [confirmAction, setConfirmAction] = useState(null); // 'reset-stats' | 'clear-alarms' | null
  const [isPreviewing, setIsPreviewing] = useState(false);

  const handleToggle = (key) => {
    onUpdateSettings({ ...settings, [key]: !settings[key] });
  };

  const handlePreviewDefaultTone = async () => {
    if (isPreviewing) {
      stopAlarmSound();
      setIsPreviewing(false);
      return;
    }
    await onUnlockAudio();
    setIsPreviewing(true);
    await previewTone(settings.defaultTone, settings.defaultVolume, 1400);
    window.setTimeout(() => setIsPreviewing(false), 1450);
  };

  const handleNotificationToggle = async () => {
    if (!settings.notificationsEnabled) {
      await onRequestNotifications();
      onUpdateSettings({ ...settings, notificationsEnabled: true });
    } else {
      onUpdateSettings({ ...settings, notificationsEnabled: false });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-20 md:pb-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-400">
          Customize default alarm preferences, reliability options, and stored data.
        </p>
      </div>

      {/* Default Alarm Preferences */}
      <section className="space-y-5 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <h2 className="text-base font-bold text-white">Default Alarm Configuration</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="default-tone" className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Volume2 className="h-4 w-4 text-violet-400" />
              Default Alarm Sound
            </label>
            <div className="flex gap-2">
              <select
                id="default-tone"
                value={settings.defaultTone}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, defaultTone: e.target.value })
                }
                className="flex-1 rounded-xl border border-slate-700 bg-[#0b101d] px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {ALARM_TONES.map((tone) => (
                  <option key={tone.id} value={tone.id}>
                    {tone.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handlePreviewDefaultTone}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                {isPreviewing ? <Square className="h-3.5 w-3.5 text-rose-400" /> : <Play className="h-3.5 w-3.5 text-emerald-400" />}
                {isPreviewing ? 'Stop' : 'Test'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="default-volume" className="font-medium text-slate-200">
                Default Volume
              </label>
              <span className="font-mono text-xs font-semibold text-violet-300">
                {Math.round(settings.defaultVolume * 100)}%
              </span>
            </div>
            <input
              id="default-volume"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={settings.defaultVolume}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultVolume: Number(e.target.value) })
              }
              className="mt-2 w-full accent-violet-500"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="default-category" className="block text-sm font-medium text-slate-200">
              Default Question Category
            </label>
            <select
              id="default-category"
              value={settings.defaultCategory}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultCategory: e.target.value })
              }
              className="w-full rounded-xl border border-slate-700 bg-[#0b101d] px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {QUESTION_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="default-difficulty" className="block text-sm font-medium text-slate-200">
              Default Difficulty
            </label>
            <select
              id="default-difficulty"
              value={settings.defaultDifficulty}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultDifficulty: e.target.value })
              }
              className="w-full rounded-xl border border-slate-700 bg-[#0b101d] px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {DIFFICULTY_LABELS[lvl]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="default-duration" className="block text-sm font-medium text-slate-200">
              Default Maximum Ringing Duration
            </label>
            <select
              id="default-duration"
              value={settings.defaultDuration}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultDuration: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-slate-700 bg-[#0b101d] px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {ALLOWED_DURATIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec} seconds
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Behaviour Toggles */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <h2 className="text-base font-bold text-white">Behaviour & Safety Controls</h2>

        {/* 24-Hour Clock */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <p className="text-sm font-semibold text-white">Use 24-Hour Clock Format</p>
            <p className="text-xs text-slate-400">
              Display all dashboard clocks and alarm times in 24-hour format.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.use24HourClock}
            onClick={() => handleToggle('use24HourClock')}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              settings.use24HourClock ? 'bg-violet-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.use24HourClock ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Adaptive Difficulty */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <p className="text-sm font-semibold text-white">Adaptive Difficulty System</p>
            <p className="text-xs text-slate-400">
              Starts challenges at Easy and dynamically adapts after consecutive wrong attempts.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.adaptiveDifficultyEnabled}
            onClick={() => handleToggle('adaptiveDifficultyEnabled')}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              settings.adaptiveDifficultyEnabled ? 'bg-violet-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.adaptiveDifficultyEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Web Notifications */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Bell className="h-4 w-4 text-blue-400" />
              Supplementary Web Notifications
            </p>
            <p className="text-xs text-slate-400">
              Permission status: <strong className="text-slate-200">{notificationPermission}</strong>.
              Treated as a reminder only, not a replacement for keeping the tab open.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.notificationsEnabled}
            onClick={handleNotificationToggle}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              settings.notificationsEnabled ? 'bg-violet-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Emergency Override */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldAlert className="h-4 w-4 text-amber-400" />
              Enable Emergency Override Option
            </p>
            <p className="text-xs text-slate-400">
              Adds a guarded two-step confirmation override on the Active Alarm screen. Using it
              resets your wake-up streak.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.emergencyOverrideEnabled}
            onClick={() => handleToggle('emergencyOverrideEnabled')}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              settings.emergencyOverrideEnabled ? 'bg-violet-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.emergencyOverrideEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Destructive Data Actions */}
      <section className="space-y-4 rounded-2xl border border-rose-500/20 bg-[#111827] p-6">
        <h2 className="text-base font-bold text-rose-300">Data Management</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('reset-stats')}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Statistics
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clear-alarms')}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/20"
          >
            <Trash2 className="h-4 w-4" />
            Clear Stored Alarms
          </button>
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-400">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-lg font-bold text-white">
                {confirmAction === 'reset-stats'
                  ? 'Reset All Wake-Up Statistics?'
                  : 'Delete All Stored Alarms?'}
              </h3>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              {confirmAction === 'reset-stats'
                ? 'This will permanently erase your streaks, solve-time averages, and wake-up history.'
                : 'This will permanently remove every configured alarm from LocalStorage.'}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmAction === 'reset-stats') {
                    onResetStats();
                  } else {
                    onClearAlarms();
                  }
                  setConfirmAction(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
