import React from 'react';
import {
  Brain,
  Clock,
  Edit3,
  Play,
  Repeat,
  Trash2,
  Volume2,
} from 'lucide-react';
import { formatAlarmTime, formatCountdown, formatRepeatLabel } from '../utils/timeUtils';
import { ALARM_TONES } from '../utils/audioManager';

const CATEGORY_LABELS = {
  mixed: 'Mixed',
  math: 'Mathematics',
  english: 'English',
  logic: 'Logic',
};

const DIFFICULTY_STYLES = {
  easy: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  medium: 'bg-blue-500/15 text-blue-300 ring-blue-500/30',
  hard: 'bg-violet-500/15 text-violet-300 ring-violet-500/30',
};

export default function AlarmCard({
  alarm,
  nextDate,
  remainingMs,
  use24Hour,
  onToggle,
  onEdit,
  onDelete,
  onTestAlarm,
}) {
  const toneObj = ALARM_TONES.find((t) => t.id === alarm.tone);

  return (
    <div
      className={`group rounded-2xl border p-5 transition-all ${
        alarm.enabled
          ? 'border-slate-800 bg-[#111827] hover:border-slate-700'
          : 'border-slate-800/60 bg-[#0d1320]/70 opacity-75'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        {/* Time & Label */}
        <div>
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {formatAlarmTime(alarm.hour24, alarm.minute, use24Hour)}
            </span>
            {alarm.enabled && nextDate && Number.isFinite(remainingMs) && (
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-300 ring-1 ring-blue-500/30">
                in {formatCountdown(remainingMs)}
              </span>
            )}
          </div>
          <p className="mt-1 text-base font-medium text-slate-200">{alarm.label}</p>
        </div>

        {/* Enable Toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={alarm.enabled}
          aria-label={`Toggle ${alarm.label}`}
          onClick={() => onToggle(alarm.id)}
          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
            alarm.enabled ? 'bg-violet-600' : 'bg-slate-700'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
              alarm.enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Metadata Badges */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1 text-slate-300">
          <Repeat className="h-3.5 w-3.5 text-slate-400" />
          {formatRepeatLabel(alarm)}
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1 text-slate-300">
          <Brain className="h-3.5 w-3.5 text-violet-400" />
          {CATEGORY_LABELS[alarm.category] || 'Mixed'}
        </span>

        <span
          className={`inline-flex items-center rounded-lg px-2.5 py-1 font-medium capitalize ring-1 ${
            DIFFICULTY_STYLES[alarm.difficulty] || DIFFICULTY_STYLES.easy
          }`}
        >
          {alarm.difficulty}
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1 text-slate-300">
          <Volume2 className="h-3.5 w-3.5 text-slate-400" />
          {toneObj ? toneObj.name : 'Classic Beep'} ({Math.round(alarm.volume * 100)}%)
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1 text-slate-300">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          Max {alarm.maxDuration}s
        </span>
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-800/80 pt-3">
        <button
          type="button"
          onClick={() => onTestAlarm(alarm)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-blue-300 transition-colors hover:bg-slate-700"
          title="Test this alarm immediately"
        >
          <Play className="h-3.5 w-3.5" />
          Test Now
        </button>

        <button
          type="button"
          onClick={() => onEdit(alarm)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(alarm.id)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
}
