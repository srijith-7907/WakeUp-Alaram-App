import React, { useState } from 'react';
import { AlarmClock, AlertTriangle, Bell, CheckCircle2, Volume2 } from 'lucide-react';

export default function AudioSetupModal({
  onEnableAudio,
  onEnableNotifications,
  onContinueWithoutAudio,
  notificationPermission,
}) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleEnable = async () => {
    setBusy(true);
    setErrorMsg('');
    const audioResult = await onEnableAudio();
    if (!audioResult.ok) {
      setErrorMsg(audioResult.error || 'Could not unlock audio. Check browser audio permissions.');
      setBusy(false);
      return;
    }

    setStatusMsg('Audio unlocked! Testing is ready.');
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060911]/90 p-4 backdrop-blur-sm">
      <div className="animate-fade-in-up w-full max-w-lg rounded-2xl border border-slate-800 bg-[#111827] p-6 shadow-2xl sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-400 ring-1 ring-violet-500/30">
            <AlarmClock className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Welcome to WakeUp!</h1>
            <p className="text-sm text-slate-400">
              One quick interaction is needed to unlock alarm audio.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3 rounded-xl border border-slate-800 bg-[#0b101d] p-4 text-sm text-slate-300">
          <div className="flex items-start gap-2.5">
            <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <p>
              <strong className="text-white">Browser Autoplay Policy:</strong> Modern browsers block
              sound until you click a button on the page. Granting interaction here unlocks the Web
              Audio synthesizer.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              <strong className="text-white">Keep Tab Open:</strong> Web apps cannot ring when your
              browser is closed, your laptop is shut down, or the OS suspends execution. Keep this
              tab open and your device awake for dependable alarms.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleEnable}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-500 disabled:opacity-60"
          >
            <Volume2 className="h-4 w-4" />
            {busy ? 'Unlocking Audio...' : 'Enable Alarm Audio & Enter App'}
          </button>

          {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={onEnableNotifications}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800"
            >
              <Bell className="h-4 w-4 text-blue-400" />
              Also Allow Supplementary Notifications
            </button>
          )}

          <button
            type="button"
            onClick={onContinueWithoutAudio}
            className="w-full rounded-xl py-2 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200"
          >
            Continue without audio check (visual alarm only until enabled)
          </button>
        </div>
      </div>
    </div>
  );
}
