import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  RotateCcw,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDigitalTime, formatDurationSeconds } from '../utils/timeUtils';
import QuestionDisplay from './QuestionDisplay';

export default function ActiveAlarm({
  activeSession,
  now,
  use24Hour,
  audioStatus,
  audioError,
  emergencyOverrideEnabled,
  onUnlockAndPlayAudio,
  onChangeAnswer,
  onSubmitAnswer,
  onRetryAfterTimeout,
  onFinishSuccess,
  onExitAfterTimeout,
  onConfirmOverride,
}) {
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideInput, setOverrideInput] = useState('');

  // Block Escape key from closing the active alarm overlay
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  if (!activeSession) {
    return null;
  }

  const {
    alarm,
    phase, // 'ringing' | 'timeout' | 'success'
    triggeredAt,
    solvedAt,
    question,
    answerInput,
    adaptiveState,
    errorMessage,
  } = activeSession;

  const digital = formatDigitalTime(now, use24Hour);
  const maxDurationMs = (alarm.maxDuration || 90) * 1000;
  const elapsedMs = Math.max(0, now.getTime() - triggeredAt);
  const remainingSeconds = Math.max(0, Math.ceil((maxDurationMs - elapsedMs) / 1000));
  const progressPercent = Math.min(100, Math.max(0, (remainingSeconds / (alarm.maxDuration || 90)) * 100));

  const solveDurationSeconds = solvedAt ? Math.max(1, Math.round((solvedAt - triggeredAt) / 1000)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#050811] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Active Alarm Challenge"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-2xl space-y-5 py-4">
        {/* SUCCESS CELEBRATION SCREEN */}
        {phase === 'success' && (
          <div className="animate-fade-in-up rounded-3xl border border-emerald-500/40 bg-[#111827] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              MISSION ACCOMPLISHED! 🚀
            </h1>
            <p className="mt-2 text-base text-slate-300">
              You successfully defeated your alarm: <strong className="text-white">{alarm.label}</strong>
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-slate-800 bg-[#0b101d] p-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Time Taken
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">
                  {formatDurationSeconds(solveDurationSeconds)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Incorrect Attempts
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {adaptiveState.totalIncorrect}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onFinishSuccess}
              className="mt-6 w-full rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-emerald-500"
            >
              Return to Dashboard
            </button>
          </div>
        )}

        {/* TIMEOUT WARNING SCREEN */}
        {phase === 'timeout' && (
          <div className="animate-fade-in-up rounded-3xl border border-rose-500/40 bg-[#111827] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40">
              <AlertTriangle className="h-9 w-9" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-white sm:text-3xl">
              ALARM TIMED OUT
            </h1>
            <p className="mt-2 text-sm text-rose-200 sm:text-base">
              The maximum ringing duration ({alarm.maxDuration}s) expired before the challenge was
              solved.
            </p>

            <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-left text-xs text-rose-200 sm:text-sm">
              <strong>Important:</strong> Audio has been stopped automatically, and this event was
              recorded as a <strong>Timed-Out Alarm</strong> (your wake-up streak was reset). A
              timeout does <em>not</em> count as a successful dismissal.
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={onRetryAfterTimeout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-violet-500"
              >
                <RotateCcw className="h-4 w-4" />
                Try Again with Fresh Challenge
              </button>

              <button
                type="button"
                onClick={onExitAfterTimeout}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/60 px-5 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              >
                Acknowledge Timeout & Return to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* RINGING CHALLENGE SCREEN */}
        {phase === 'ringing' && (
          <div className="space-y-5 rounded-3xl border border-violet-500/30 bg-[#111827] p-5 shadow-2xl sm:p-8">
            {/* Top Alarm Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="animate-ring-shake flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40">
                  <BellRing className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-rose-400">
                    GOOD MORNING! TIME TO WAKE UP.
                  </p>
                  <h1 className="text-lg font-bold text-white">{alarm.label}</h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {audioStatus === 'playing' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30">
                    <Volume2 className="h-3.5 w-3.5 animate-pulse" />
                    Sound Ringing
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onUnlockAndPlayAudio}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-400"
                  >
                    <VolumeX className="h-3.5 w-3.5" />
                    Tap to Play Sound
                  </button>
                )}
              </div>
            </div>

            {audioError && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
                {audioError}
              </div>
            )}

            {/* Large Digital Clock & Countdown */}
            <div className="grid gap-4 rounded-2xl border border-slate-800 bg-[#0b101d] p-4 sm:grid-cols-2 sm:items-center">
              <div className="flex items-baseline justify-center gap-2 sm:justify-start">
                <span className="font-mono text-4xl font-bold text-white sm:text-5xl">
                  {digital.timeText}
                </span>
                <span className="font-mono text-lg text-slate-400">:{digital.secondsText}</span>
                {digital.period && (
                  <span className="text-sm font-bold text-violet-400">{digital.period}</span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    Remaining Alarm Time
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      remainingSeconds <= 15 ? 'text-rose-400' : 'text-blue-300'
                    }`}
                  >
                    {remainingSeconds}s
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${
                      remainingSeconds <= 15 ? 'bg-rose-500' : 'bg-violet-500'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Incorrect attempts:</span>
                  <span className="font-mono font-bold text-slate-200">
                    {adaptiveState.totalIncorrect}
                  </span>
                </div>
              </div>
            </div>

            {/* Active Question Challenge */}
            <QuestionDisplay
              question={question}
              answerInput={answerInput}
              onChangeAnswer={onChangeAnswer}
              onSubmitAnswer={onSubmitAnswer}
              adaptiveState={adaptiveState}
              errorMessage={errorMessage}
            />

            {/* Guarded Emergency Override */}
            {emergencyOverrideEnabled && (
              <div className="border-t border-slate-800/80 pt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setOverrideInput('');
                    setShowOverrideModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-amber-300"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Emergency Override (Not counted as wake-up)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Deliberate Two-Step Override Confirmation Modal */}
      {showOverrideModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[#111827] p-6 shadow-2xl">
            <div className="flex items-center gap-2.5 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="text-lg font-bold text-white">Confirm Emergency Override</h2>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Emergency override stops the alarm without solving the challenge. It will{' '}
              <strong className="text-rose-300">reset your streak</strong> and be logged as an
              override. Type <code className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300">OVERRIDE</code>{' '}
              below to confirm.
            </p>
            <input
              type="text"
              value={overrideInput}
              onChange={(e) => setOverrideInput(e.target.value)}
              placeholder="Type OVERRIDE"
              className="mt-4 w-full rounded-xl border border-slate-700 bg-[#0b101d] px-3.5 py-2.5 font-mono text-sm text-white focus:border-amber-500 focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowOverrideModal(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={overrideInput.trim().toUpperCase() !== 'OVERRIDE'}
                onClick={() => {
                  setShowOverrideModal(false);
                  onConfirmOverride();
                }}
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Force Stop Alarm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
