import React, { useMemo } from 'react';
import {
  AlarmClock,
  AlertCircle,
  BellRing,
  Flame,
  Plus,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatAlarmTime,
  formatCountdown,
  formatDigitalTime,
  formatFullDate,
  formatRepeatLabel,
} from '../utils/timeUtils';
import AlarmCard from './AlarmCard';

const MOTIVATIONAL_QUOTES = [
  'Win the first 10 minutes of your morning and the rest of the day follows.',
  'Discipline is choosing between what you want now and what you want most.',
  'Your future self is thanking you for getting up on the first ring.',
  'Solve the challenge, sharpen your mind, and own your schedule.',
  'Small consistent mornings build extraordinary semesters.',
];

export default function Dashboard({
  now,
  alarmsWithSchedule,
  nextAlarmInfo,
  settings,
  stats,
  audioStatus,
  missedBanner,
  onDismissMissedBanner,
  onUnlockAudio,
  onCreateNew,
  onToggleAlarm,
  onEditAlarm,
  onDeleteAlarm,
  onTestAlarm,
}) {
  const digital = formatDigitalTime(now, settings.use24HourClock);
  const fullDate = formatFullDate(now);
  const audioReady = audioStatus === 'ready' || audioStatus === 'playing';

  const dailyQuote = useMemo(() => {
    const dayIndex = now.getDate() % MOTIVATIONAL_QUOTES.length;
    return MOTIVATIONAL_QUOTES[dayIndex];
  }, [now.getDate()]);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Browser Reliability / Audio Warning */}
      {!audioReady && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <div className="flex items-center gap-2.5">
            <VolumeX className="h-5 w-5 shrink-0 text-amber-400" />
            <span>
              Alarm audio is currently locked by browser autoplay policy. Click{' '}
              <strong>Enable Audio</strong> so alarms can ring aloud.
            </span>
          </div>
          <button
            type="button"
            onClick={onUnlockAudio}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Enable Audio
          </button>
        </div>
      )}

      {/* Missed Alarm Recovery Alert */}
      {missedBanner && missedBanner.length > 0 && (
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="font-semibold text-white">
                Missed Alarm{missedBanner.length > 1 ? 's' : ''} Detected
              </p>
              <p className="mt-0.5 text-xs text-rose-200/90">
                While WakeUp! was closed or inactive, {missedBanner.length} scheduled alarm
                {missedBanner.length > 1 ? 's' : ''} passed:{' '}
                {missedBanner
                  .map((m) => `${m.alarm.label} (${formatAlarmTime(m.alarm.hour24, m.alarm.minute, settings.use24HourClock)})`)
                  .join(', ')}
                . Keep this tab open for reliable live ringing.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissMissedBanner}
            className="rounded-lg bg-rose-500/20 px-3 py-1 text-xs font-medium text-rose-200 hover:bg-rose-500/30"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Hero Row: Live Clock + Next Scheduled Alarm */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live Clock Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827] p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Local System Time
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-300 ring-1 ring-violet-500/30">
                <Flame className="h-3.5 w-3.5" />
                Streak: {stats.currentStreak}
              </span>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-mono text-5xl font-bold tracking-tight text-white sm:text-6xl">
                {digital.timeText}
              </span>
              <div className="flex flex-col">
                <span className="font-mono text-xl font-semibold text-slate-400 sm:text-2xl">
                  :{digital.secondsText}
                </span>
                {digital.period && (
                  <span className="text-sm font-bold tracking-wider text-violet-400">
                    {digital.period}
                  </span>
                )}
              </div>
            </div>

            <p className="mt-2 text-base font-medium text-slate-300">{fullDate}</p>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-[#0b101d] p-3.5 text-sm text-slate-300">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <p className="italic text-slate-300">“{dailyQuote}”</p>
          </div>
        </section>

        {/* Next Scheduled Alarm Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
          {nextAlarmInfo ? (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-400">
                    <BellRing className="h-4 w-4" />
                    Next Scheduled Alarm
                  </span>
                  <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                    {formatRepeatLabel(nextAlarmInfo.alarm)}
                  </span>
                </div>

                <div className="mt-4">
                  <p className="font-mono text-4xl font-bold text-white">
                    {formatAlarmTime(
                      nextAlarmInfo.alarm.hour24,
                      nextAlarmInfo.alarm.minute,
                      settings.use24HourClock
                    )}
                  </p>
                  <p className="mt-1 text-base font-medium text-slate-200">
                    {nextAlarmInfo.alarm.label}
                  </p>
                </div>

                <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/10 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-blue-300">
                    Time Remaining
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">
                    {formatCountdown(nextAlarmInfo.remainingMs)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
                >
                  <Plus className="h-4 w-4" />
                  New Alarm
                </button>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center py-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-400">
                <AlarmClock className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">No Active Alarms</h2>
              <p className="mt-1 max-w-xs text-sm text-slate-400">
                Schedule an alarm with a mental challenge to guarantee you wake up sharp.
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                <Plus className="h-4 w-4" />
                Create First Alarm
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Upcoming Alarms Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Your Alarms</h2>
            <p className="text-sm text-slate-400">
              {alarmsWithSchedule.length === 0
                ? 'No alarms configured yet.'
                : `${alarmsWithSchedule.filter((item) => item.alarm.enabled).length} enabled of ${
                    alarmsWithSchedule.length
                  } total`}
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            <Plus className="h-4 w-4" />
            Add Alarm
          </button>
        </div>

        {alarmsWithSchedule.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111827]/60 p-10 text-center">
            <AlarmClock className="mx-auto h-10 w-10 text-slate-500" />
            <h3 className="mt-3 text-base font-semibold text-white">
              Ready to beat the snooze habit?
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
              Create your first WakeUp! alarm. You can customize the tone, repeat days, puzzle
              category (Math, English, or Logic), and maximum ringing duration.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
            >
              <Plus className="h-4 w-4" />
              Set an Alarm
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {alarmsWithSchedule.map(({ alarm, nextDate, remainingMs }) => (
              <AlarmCard
                key={alarm.id}
                alarm={alarm}
                nextDate={nextDate}
                remainingMs={remainingMs}
                use24Hour={settings.use24HourClock}
                onToggle={onToggleAlarm}
                onEdit={onEditAlarm}
                onDelete={onDeleteAlarm}
                onTestAlarm={onTestAlarm}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
