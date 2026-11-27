import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Brain,
  Check,
  Clock,
  Play,
  Repeat,
  Save,
  Square,
  Volume2,
} from 'lucide-react';
import {
  ALLOWED_DURATIONS,
  createDefaultAlarmDraft,
  validateAlarmInput,
} from '../logic/alarmManager';
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS } from '../logic/adaptiveDifficulty';
import { QUESTION_CATEGORIES } from '../logic/questionGenerator';
import { ALARM_TONES, previewTone, stopAlarmSound } from '../utils/audioManager';
import {
  DAYS_OF_WEEK,
  calculateNextOccurrence,
  formatAlarmTime,
  formatCountdown,
  padTwo,
} from '../utils/timeUtils';

const REPEAT_OPTIONS = [
  { id: 'once', label: 'Once' },
  { id: 'everyday', label: 'Every day' },
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'weekends', label: 'Weekends' },
  { id: 'custom', label: 'Custom days' },
];

const QUICK_LABELS = ['Morning Lecture', 'Exam Prep', 'Morning Run', 'Lab Session'];

export default function AlarmForm({
  editingAlarm,
  settings,
  onSave,
  onCancel,
  onUnlockAudio,
}) {
  const initialDraft = useMemo(() => {
    if (editingAlarm) {
      return { ...editingAlarm };
    }
    return createDefaultAlarmDraft(settings);
  }, [editingAlarm, settings]);

  const [formData, setFormData] = useState(initialDraft);
  const [use24HourInput, setUse24HourInput] = useState(Boolean(settings.use24HourClock));
  const [errors, setErrors] = useState({});
  const [isPreviewing, setIsPreviewing] = useState(false);

  // Derived 12-hour values for AM/PM mode
  const hour12 = formData.hour24 % 12 || 12;
  const period = formData.hour24 >= 12 ? 'PM' : 'AM';

  const handleHour12Change = (newHour12, newPeriod = period) => {
    const h = Number(newHour12);
    let converted = h % 12;
    if (newPeriod === 'PM') {
      converted += 12;
    }
    setFormData((prev) => ({ ...prev, hour24: converted }));
  };

  const handlePeriodChange = (newPeriod) => {
    handleHour12Change(hour12, newPeriod);
  };

  const toggleCustomDay = (dayIndex) => {
    setFormData((prev) => {
      const exists = prev.customDays.includes(dayIndex);
      const nextDays = exists
        ? prev.customDays.filter((d) => d !== dayIndex)
        : [...prev.customDays, dayIndex].sort((a, b) => a - b);
      return { ...prev, customDays: nextDays };
    });
  };

  const handlePreviewTone = async () => {
    if (isPreviewing) {
      stopAlarmSound();
      setIsPreviewing(false);
      return;
    }
    await onUnlockAudio();
    setIsPreviewing(true);
    await previewTone(formData.tone, formData.volume, 1500);
    window.setTimeout(() => setIsPreviewing(false), 1550);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    stopAlarmSound();
    const validation = validateAlarmInput(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    onSave(formData);
  };

  const nextPreviewDate = useMemo(() => {
    return calculateNextOccurrence({ ...formData, enabled: true }, new Date());
  }, [formData]);

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-20 md:pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAlarmSound();
              onCancel();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-[#111827] text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              {editingAlarm ? 'Edit Alarm' : 'Create New Alarm'}
            </h1>
            <p className="text-sm text-slate-400">
              Configure schedule, audio, and cognitive wake-up challenge.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-800 bg-[#111827] p-6 shadow-xl"
      >
        {/* Time Picker Section */}
        <section className="space-y-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-white">
              <Clock className="h-4 w-4 text-violet-400" />
              Alarm Time
            </label>
            <div className="flex rounded-xl border border-slate-800 bg-[#0b101d] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setUse24HourInput(false)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  !use24HourInput ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                12-Hour (AM/PM)
              </button>
              <button
                type="button"
                onClick={() => setUse24HourInput(true)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  use24HourInput ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                24-Hour
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {use24HourInput ? (
              <select
                aria-label="Hour (24-hour)"
                value={formData.hour24}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, hour24: Number(e.target.value) }))
                }
                className="rounded-xl border border-slate-700 bg-[#0b101d] px-4 py-3 font-mono text-2xl font-bold text-white focus:border-violet-500 focus:outline-none"
              >
                {Array.from({ length: 24 }, (_, h) => (
                  <option key={h} value={h}>
                    {padTwo(h)}
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Hour (12-hour)"
                value={hour12}
                onChange={(e) => handleHour12Change(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#0b101d] px-4 py-3 font-mono text-2xl font-bold text-white focus:border-violet-500 focus:outline-none"
              >
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((h) => (
                  <option key={h} value={h}>
                    {padTwo(h)}
                  </option>
                ))}
              </select>
            )}

            <span className="font-mono text-2xl font-bold text-slate-400">:</span>

            <select
              aria-label="Minute"
              value={formData.minute}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, minute: Number(e.target.value) }))
              }
              className="rounded-xl border border-slate-700 bg-[#0b101d] px-4 py-3 font-mono text-2xl font-bold text-white focus:border-violet-500 focus:outline-none"
            >
              {Array.from({ length: 60 }, (_, m) => (
                <option key={m} value={m}>
                  {padTwo(m)}
                </option>
              ))}
            </select>

            {!use24HourInput && (
              <div className="flex rounded-xl border border-slate-700 bg-[#0b101d] p-1">
                {['AM', 'PM'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePeriodChange(p)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-bold transition-colors ${
                      period === p
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            <div className="ml-auto rounded-xl border border-blue-500/20 bg-blue-500/10 px-3.5 py-2 text-xs text-blue-200">
              {nextPreviewDate ? (
                <span>
                  Rings in{' '}
                  <strong className="text-white">
                    {formatCountdown(nextPreviewDate.getTime() - Date.now())}
                  </strong>{' '}
                  ({formatAlarmTime(formData.hour24, formData.minute, use24HourInput)})
                </span>
              ) : (
                <span>Select repeat days to preview next ring</span>
              )}
            </div>
          </div>
          {errors.time && <p className="text-xs text-rose-400">{errors.time}</p>}
        </section>

        {/* Alarm Label */}
        <section className="space-y-3 border-b border-slate-800 pb-6">
          <label htmlFor="alarm-label" className="block text-sm font-semibold text-white">
            Alarm Label
          </label>
          <input
            id="alarm-label"
            type="text"
            maxLength={50}
            value={formData.label}
            onChange={(e) => setFormData((prev) => ({ ...prev, label: e.target.value }))}
            placeholder="e.g., 8:00 AM Data Structures Lecture"
            className="w-full rounded-xl border border-slate-700 bg-[#0b101d] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            {QUICK_LABELS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, label: preset }))}
                className="rounded-lg border border-slate-700/80 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-violet-500/50 hover:text-white"
              >
                {preset}
              </button>
            ))}
          </div>
          {errors.label && <p className="text-xs text-rose-400">{errors.label}</p>}
        </section>

        {/* Repeat Options */}
        <section className="space-y-3 border-b border-slate-800 pb-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-white">
            <Repeat className="h-4 w-4 text-violet-400" />
            Repeat Schedule
          </label>

          <div className="flex flex-wrap gap-2">
            {REPEAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, repeatType: opt.id }))}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  formData.repeatType === opt.id
                    ? 'bg-violet-600 text-white'
                    : 'border border-slate-700 bg-[#0b101d] text-slate-300 hover:border-slate-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {formData.repeatType === 'custom' && (
            <div className="pt-2">
              <p className="mb-2 text-xs text-slate-400">Select active days:</p>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => {
                  const selected = formData.customDays.includes(day.index);
                  return (
                    <button
                      key={day.index}
                      type="button"
                      onClick={() => toggleCustomDay(day.index)}
                      className={`flex h-9 w-12 items-center justify-center rounded-xl text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-blue-600 text-white ring-1 ring-blue-400'
                          : 'border border-slate-700 bg-[#0b101d] text-slate-400 hover:text-white'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
              {errors.customDays && (
                <p className="mt-2 text-xs text-rose-400">{errors.customDays}</p>
              )}
            </div>
          )}
        </section>

        {/* Sound & Volume */}
        <section className="grid gap-5 border-b border-slate-800 pb-6 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="alarm-tone" className="flex items-center gap-2 text-sm font-semibold text-white">
              <Volume2 className="h-4 w-4 text-violet-400" />
              Alarm Tone
            </label>
            <div className="flex gap-2">
              <select
                id="alarm-tone"
                value={formData.tone}
                onChange={(e) => setFormData((prev) => ({ ...prev, tone: e.target.value }))}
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
                onClick={handlePreviewTone}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700"
              >
                {isPreviewing ? (
                  <>
                    <Square className="h-3.5 w-3.5 text-rose-400" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-emerald-400" />
                    Test
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="alarm-volume" className="text-sm font-semibold text-white">
                Volume
              </label>
              <span className="font-mono text-xs font-semibold text-violet-300">
                {Math.round(formData.volume * 100)}%
              </span>
            </div>
            <input
              id="alarm-volume"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={formData.volume}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, volume: Number(e.target.value) }))
              }
              className="mt-2 w-full accent-violet-500"
            />
            {errors.volume && <p className="text-xs text-rose-400">{errors.volume}</p>}
          </div>
        </section>

        {/* Challenge Configuration */}
        <section className="grid gap-5 sm:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="alarm-category" className="flex items-center gap-2 text-sm font-semibold text-white">
              <Brain className="h-4 w-4 text-violet-400" />
              Question Category
            </label>
            <select
              id="alarm-category"
              value={formData.category}
              onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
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
            <label htmlFor="alarm-difficulty" className="block text-sm font-semibold text-white">
              {settings.adaptiveDifficultyEnabled ? 'Starting Difficulty' : 'Difficulty'}
            </label>
            <select
              id="alarm-difficulty"
              value={formData.difficulty}
              onChange={(e) => setFormData((prev) => ({ ...prev, difficulty: e.target.value }))}
              className="w-full rounded-xl border border-slate-700 bg-[#0b101d] px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {DIFFICULTY_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {DIFFICULTY_LABELS[level]}
                </option>
              ))}
            </select>
            {settings.adaptiveDifficultyEnabled && (
              <p className="text-[11px] text-slate-400">
                Adaptive mode starts here and escalates or shifts format on misses.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="alarm-duration" className="block text-sm font-semibold text-white">
              Max Ring Duration
            </label>
            <select
              id="alarm-duration"
              value={formData.maxDuration}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, maxDuration: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-slate-700 bg-[#0b101d] px-3 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {ALLOWED_DURATIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec} seconds {sec === 90 ? '(Default)' : ''}
                </option>
              ))}
            </select>
            {errors.maxDuration && (
              <p className="text-xs text-rose-400">{errors.maxDuration}</p>
            )}
          </div>
        </section>

        {/* Form Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={() => {
              stopAlarmSound();
              onCancel();
            }}
            className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            {editingAlarm ? <Save className="h-4 w-4" /> : <Check className="h-4 w-4" />}
            {editingAlarm ? 'Save Changes' : 'Create Alarm'}
          </button>
        </div>
      </form>
    </div>
  );
}
