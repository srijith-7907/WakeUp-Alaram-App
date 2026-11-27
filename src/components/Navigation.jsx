import React from 'react';
import {
  AlarmClock,
  BarChart3,
  Bell,
  LayoutDashboard,
  PlusCircle,
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'set-alarm', label: 'Set Alarm', icon: PlusCircle },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function Navigation({
  currentView,
  onNavigate,
  audioStatus,
  onUnlockAudio,
  notificationPermission,
  notificationsEnabled,
}) {
  const audioReady = audioStatus === 'ready' || audioStatus === 'playing';

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b101d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-3 text-left transition-opacity hover:opacity-90"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/20 text-violet-400 ring-1 ring-violet-500/30">
              <AlarmClock className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-bold tracking-tight text-white">
                WakeUp<span className="text-violet-400">!</span>
              </span>
              <span className="hidden text-xs text-slate-400 sm:block">
                Wake up your brain before you wake up your body.
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-violet-600 text-white shadow-sm shadow-violet-950/50'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Status Pills */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUnlockAudio}
              title={
                audioReady
                  ? 'Web Audio is unlocked and ready'
                  : 'Click to unlock browser audio playback'
              }
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                audioReady
                  ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-500/25'
              }`}
            >
              {audioReady ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{audioReady ? 'Audio Ready' : 'Enable Audio'}</span>
            </button>

            {notificationsEnabled && (
              <span
                title={`Browser notifications: ${notificationPermission}`}
                className={`hidden items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium sm:flex ${
                  notificationPermission === 'granted'
                    ? 'bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30'
                    : 'bg-slate-800 text-slate-400 ring-1 ring-slate-700'
                }`}
              >
                <Bell className="h-3.5 w-3.5" />
                {notificationPermission === 'granted' ? 'Alerts On' : 'Alerts Off'}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800 bg-[#0b101d]/95 backdrop-blur-md md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-medium transition-colors ${
                  isActive ? 'bg-violet-600/20 text-violet-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
