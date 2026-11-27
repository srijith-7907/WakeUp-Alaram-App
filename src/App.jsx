import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ActiveAlarm from './components/ActiveAlarm';
import AlarmForm from './components/AlarmForm';
import AudioSetupModal from './components/AudioSetupModal';
import Dashboard from './components/Dashboard';
import Navigation from './components/Navigation';
import Settings from './components/Settings';
import Statistics from './components/Statistics';
import {
  createAdaptiveState,
  processCorrectAttempt,
  processIncorrectAttempt,
} from './logic/adaptiveDifficulty';
import {
  createAlarm,
  deleteAlarmById,
  getNextScheduledAlarm,
  getSortedAlarmsWithSchedule,
  loadAlarms,
  saveAlarms,
  toggleAlarmEnabled,
  updateAlarm,
} from './logic/alarmManager';
import { generateQuestion, validateAnswer } from './logic/questionGenerator';
import {
  findDueAlarm,
  findMissedAlarms,
  loadTriggeredOccurrences,
  markOccurrenceTriggered,
  requestNotificationPermission,
  sendSupplementaryNotification,
} from './logic/scheduler';
import { loadSettings, saveSettings } from './logic/settingsManager';
import {
  incrementScheduledStat,
  loadStats,
  recordMissedAlarm,
  recordOverrideWakeup,
  recordSuccessfulWakeup,
  recordTimedOutWakeup,
  resetAllStats,
} from './logic/statisticsManager';
import {
  getAudioStatus,
  startAlarmSound,
  stopAlarmSound,
  unlockAudio,
} from './utils/audioManager';
import {
  STORAGE_KEYS,
  loadFromStorage,
  removeFromStorage,
  saveToStorage,
} from './utils/storage';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'set-alarm' | 'statistics' | 'settings'
  const [editingAlarm, setEditingAlarm] = useState(null);

  const [alarms, setAlarms] = useState(() => loadAlarms());
  const [settings, setSettings] = useState(() => loadSettings());
  const [stats, setStats] = useState(() => loadStats());
  const [activeSession, setActiveSession] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVE_ALARM, null)
  );

  const [now, setNow] = useState(() => new Date());
  const [audioStatus, setAudioStatus] = useState(() => getAudioStatus());
  const [audioError, setAudioError] = useState('');
  const [showAudioSetup, setShowAudioSetup] = useState(() => {
    const existingActive = loadFromStorage(STORAGE_KEYS.ACTIVE_ALARM, null);
    return !existingActive;
  });
  const [missedBanner, setMissedBanner] = useState([]);
  const [notificationPermission, setNotificationPermission] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  // Keep refs for event listeners and interval callbacks to avoid stale closures
  const alarmsRef = useRef(alarms);
  const settingsRef = useRef(settings);
  const statsRef = useRef(stats);
  const activeSessionRef = useRef(activeSession);

  useEffect(() => {
    alarmsRef.current = alarms;
  }, [alarms]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  useEffect(() => {
    activeSessionRef.current = activeSession;
    if (activeSession && activeSession.phase !== 'success') {
      saveToStorage(STORAGE_KEYS.ACTIVE_ALARM, activeSession);
    } else if (!activeSession) {
      removeFromStorage(STORAGE_KEYS.ACTIVE_ALARM);
    }
  }, [activeSession]);

  // Refresh audio status indicator cleanly
  const syncAudioStatus = useCallback(() => {
    setAudioStatus(getAudioStatus());
  }, []);

  const handleUnlockAudio = useCallback(async () => {
    const result = await unlockAudio();
    syncAudioStatus();
    if (result.ok) {
      setAudioError('');
      setShowAudioSetup(false);
    } else if (result.error) {
      setAudioError(result.error);
    }
    return result;
  }, [syncAudioStatus]);

  const handleRequestNotifications = useCallback(async () => {
    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
    return perm;
  }, []);

  // Starts an active alarm challenge session
  const triggerAlarmSession = useCallback(
    async (alarm, occurrenceKey = null) => {
      if (activeSessionRef.current) {
        return;
      }

      if (occurrenceKey) {
        markOccurrenceTriggered(occurrenceKey);
      }

      // If this is a one-time scheduled alarm, disable it after firing
      if (occurrenceKey && alarm.repeatType === 'once') {
        setAlarms((prev) =>
          updateAlarm(prev, alarm.id, { enabled: false })
        );
      }

      const currentSettings = settingsRef.current;
      const adaptiveState = createAdaptiveState(
        alarm.difficulty,
        currentSettings.adaptiveDifficultyEnabled
      );
      const question = generateQuestion({
        category: alarm.category,
        difficulty: adaptiveState.currentDifficulty,
      });

      const newSession = {
        alarm,
        phase: 'ringing',
        triggeredAt: Date.now(),
        solvedAt: null,
        question,
        answerInput: '',
        adaptiveState,
        errorMessage: '',
      };

      setActiveSession(newSession);
      setShowAudioSetup(false);

      const audioRes = await startAlarmSound(alarm.tone, alarm.volume);
      syncAudioStatus();
      if (!audioRes.ok) {
        setAudioError(audioRes.error || 'Click "Tap to Play Sound" to hear alarm audio.');
      } else {
        setAudioError('');
      }

      if (currentSettings.notificationsEnabled) {
        sendSupplementaryNotification(alarm, currentSettings.use24HourClock);
      }
    },
    [syncAudioStatus]
  );

  // Checks for missed alarms while the app was closed or tab was suspended
  const checkMissedOnResume = useCallback((referenceNow) => {
    const lastHeartbeat = loadFromStorage(STORAGE_KEYS.LAST_HEARTBEAT, null);
    const triggeredMap = loadTriggeredOccurrences();
    const missedList = findMissedAlarms(
      alarmsRef.current,
      lastHeartbeat,
      referenceNow,
      triggeredMap
    );

    if (missedList.length > 0) {
      let updatedStats = statsRef.current;
      missedList.forEach((m) => {
        markOccurrenceTriggered(m.occurrenceKey, referenceNow.getTime());
        updatedStats = recordMissedAlarm(updatedStats, {
          alarmLabel: m.alarm.label,
          scheduledMs: m.scheduledMs,
        });
        if (m.alarm.repeatType === 'once') {
          setAlarms((prev) => updateAlarm(prev, m.alarm.id, { enabled: false }));
        }
      });
      setStats(updatedStats);
      setMissedBanner((prev) => [...prev, ...missedList]);
    }

    saveToStorage(STORAGE_KEYS.LAST_HEARTBEAT, referenceNow.getTime());
  }, []);

  // Run missed-alarm recovery once on startup
  useEffect(() => {
    checkMissedOnResume(new Date());
  }, [checkMissedOnResume]);

  // Resume audio if page reloaded mid-ringing (when user clicks button) or timeout if expired
  useEffect(() => {
    const session = activeSessionRef.current;
    if (session && session.phase === 'ringing') {
      const elapsed = Date.now() - session.triggeredAt;
      if (elapsed >= (session.alarm.maxDuration || 90) * 1000) {
        stopAlarmSound();
        syncAudioStatus();
        setStats((prev) =>
          recordTimedOutWakeup(prev, {
            alarmLabel: session.alarm.label,
            incorrectAttempts: session.adaptiveState.totalIncorrect,
            category: session.question?.category || session.alarm.category,
            difficulty: session.adaptiveState.currentDifficulty,
          })
        );
        setActiveSession((prev) => (prev ? { ...prev, phase: 'timeout' } : null));
      } else {
        startAlarmSound(session.alarm.tone, session.alarm.volume).then((res) => {
          syncAudioStatus();
          if (!res.ok) {
            setAudioError(res.error || 'Tap to unmute alarm sound after page refresh.');
          }
        });
      }
    }
    return () => {
      stopAlarmSound();
    };
  }, [syncAudioStatus]);

  // Core timestamp-based clock & scheduler tick + visibility recovery
  useEffect(() => {
    const evaluateTick = () => {
      const currentNow = new Date();
      setNow(currentNow);

      const session = activeSessionRef.current;
      if (session && session.phase === 'ringing') {
        const maxMs = (session.alarm.maxDuration || 90) * 1000;
        if (currentNow.getTime() - session.triggeredAt >= maxMs) {
          stopAlarmSound();
          syncAudioStatus();
          setStats((prev) =>
            recordTimedOutWakeup(prev, {
              alarmLabel: session.alarm.label,
              incorrectAttempts: session.adaptiveState.totalIncorrect,
              category: session.question?.category || session.alarm.category,
              difficulty: session.adaptiveState.currentDifficulty,
            })
          );
          setActiveSession((prev) =>
            prev && prev.phase === 'ringing' ? { ...prev, phase: 'timeout' } : prev
          );
          return;
        }
      }

      // Only check due alarms when no active alarm overlay is open
      if (!session) {
        const triggeredMap = loadTriggeredOccurrences();
        const due = findDueAlarm(alarmsRef.current, currentNow, triggeredMap);
        if (due) {
          triggerAlarmSession(due.alarm, due.occurrenceKey);
        }
      }
    };

    const tickInterval = window.setInterval(evaluateTick, 500);
    const heartbeatInterval = window.setInterval(() => {
      saveToStorage(STORAGE_KEYS.LAST_HEARTBEAT, Date.now());
    }, 5000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        const resumeNow = new Date();
        checkMissedOnResume(resumeNow);
        evaluateTick();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(tickInterval);
      window.clearInterval(heartbeatInterval);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [checkMissedOnResume, syncAudioStatus, triggerAlarmSession]);

  // Derived schedules for Dashboard
  const nextAlarmInfo = useMemo(() => getNextScheduledAlarm(alarms, now), [alarms, now]);
  const alarmsWithSchedule = useMemo(() => getSortedAlarmsWithSchedule(alarms, now), [alarms, now]);
  const activeAlarmsCount = useMemo(
    () => alarms.filter((a) => a.enabled).length,
    [alarms]
  );

  // Alarm CRUD Handlers
  const handleSaveAlarm = (formData) => {
    if (editingAlarm) {
      setAlarms((prev) => updateAlarm(prev, editingAlarm.id, formData));
    } else {
      const { updated } = createAlarm(alarms, formData);
      setAlarms(updated);
      setStats((prev) => incrementScheduledStat(prev, 1));
    }
    setEditingAlarm(null);
    setCurrentView('dashboard');
  };

  const handleToggleAlarm = (alarmId) => {
    setAlarms((prev) => toggleAlarmEnabled(prev, alarmId));
  };

  const handleEditAlarm = (alarm) => {
    setEditingAlarm(alarm);
    setCurrentView('set-alarm');
  };

  const handleDeleteAlarm = (alarmId) => {
    setAlarms((prev) => deleteAlarmById(prev, alarmId));
  };

  // Active Alarm Challenge Handlers
  const handleUnlockAndPlayActiveAudio = async () => {
    await handleUnlockAudio();
    if (activeSession?.alarm) {
      const res = await startAlarmSound(activeSession.alarm.tone, activeSession.alarm.volume);
      syncAudioStatus();
      if (res.ok) {
        setAudioError('');
      } else if (res.error) {
        setAudioError(res.error);
      }
    }
  };

  const handleChangeAnswer = (value) => {
    setActiveSession((prev) =>
      prev ? { ...prev, answerInput: value, errorMessage: '' } : null
    );
  };

  const handleSubmitAnswer = () => {
    if (!activeSession || activeSession.phase !== 'ringing') {
      return;
    }

    const result = validateAnswer(activeSession.question, activeSession.answerInput);

    if (result.isEmpty) {
      setActiveSession((prev) => (prev ? { ...prev, errorMessage: result.message } : null));
      return;
    }

    if (result.isCorrect) {
      stopAlarmSound();
      syncAudioStatus();
      const solvedAt = Date.now();
      const solveTimeSeconds = Math.max(
        1,
        Math.round((solvedAt - activeSession.triggeredAt) / 1000)
      );
      const resetAdaptive = processCorrectAttempt(activeSession.adaptiveState);

      setStats((prev) =>
        recordSuccessfulWakeup(prev, {
          alarmLabel: activeSession.alarm.label,
          solveTimeSeconds,
          incorrectAttempts: activeSession.adaptiveState.totalIncorrect,
          category: activeSession.question.category,
          difficulty: activeSession.adaptiveState.currentDifficulty,
        })
      );

      removeFromStorage(STORAGE_KEYS.ACTIVE_ALARM);
      setActiveSession((prev) =>
        prev
          ? {
              ...prev,
              phase: 'success',
              solvedAt,
              adaptiveState: resetAdaptive,
              errorMessage: '',
            }
          : null
      );
      return;
    }

    // Incorrect answer: update adaptive state and optionally replace question
    const { nextState, shouldGenerateNewQuestion } = processIncorrectAttempt(
      activeSession.adaptiveState
    );

    const nextQuestion = shouldGenerateNewQuestion
      ? generateQuestion({
          category: activeSession.alarm.category,
          difficulty: nextState.currentDifficulty,
          avoidPrompt: activeSession.question.prompt,
          preferAlternateFormat: nextState.preferAlternateFormat,
        })
      : activeSession.question;

    setActiveSession((prev) =>
      prev
        ? {
            ...prev,
            question: nextQuestion,
            answerInput: shouldGenerateNewQuestion ? '' : prev.answerInput,
            adaptiveState: nextState,
            errorMessage: result.message,
          }
        : null
    );
  };

  const handleRetryAfterTimeout = async () => {
    if (!activeSession) {
      return;
    }
    const { alarm } = activeSession;
    const freshAdaptive = createAdaptiveState(
      alarm.difficulty,
      settings.adaptiveDifficultyEnabled
    );
    const freshQuestion = generateQuestion({
      category: alarm.category,
      difficulty: freshAdaptive.currentDifficulty,
    });

    setActiveSession({
      alarm,
      phase: 'ringing',
      triggeredAt: Date.now(),
      solvedAt: null,
      question: freshQuestion,
      answerInput: '',
      adaptiveState: freshAdaptive,
      errorMessage: '',
    });

    const audioRes = await startAlarmSound(alarm.tone, alarm.volume);
    syncAudioStatus();
    if (!audioRes.ok) {
      setAudioError(audioRes.error || 'Click "Tap to Play Sound" to start audio.');
    } else {
      setAudioError('');
    }
  };

  const handleCloseActiveSession = () => {
    stopAlarmSound();
    syncAudioStatus();
    removeFromStorage(STORAGE_KEYS.ACTIVE_ALARM);
    setActiveSession(null);
  };

  const handleConfirmOverride = () => {
    if (!activeSession) {
      return;
    }
    stopAlarmSound();
    syncAudioStatus();
    setStats((prev) =>
      recordOverrideWakeup(prev, {
        alarmLabel: activeSession.alarm.label,
        incorrectAttempts: activeSession.adaptiveState.totalIncorrect,
        category: activeSession.question?.category || activeSession.alarm.category,
        difficulty: activeSession.adaptiveState.currentDifficulty,
      })
    );
    removeFromStorage(STORAGE_KEYS.ACTIVE_ALARM);
    setActiveSession(null);
  };

  // Settings Handlers
  const handleUpdateSettings = (nextSettings) => {
    saveSettings(nextSettings);
    setSettings(nextSettings);
  };

  const handleResetStats = () => {
    setStats(resetAllStats());
  };

  const handleClearAlarms = () => {
    saveAlarms([]);
    setAlarms([]);
  };

  const handleNavigate = (view) => {
    // Prevent navigating away while an alarm is actively ringing
    if (activeSession) {
      return;
    }
    if (view !== 'set-alarm') {
      setEditingAlarm(null);
    }
    setCurrentView(view);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <Navigation
        currentView={currentView}
        onNavigate={handleNavigate}
        audioStatus={audioStatus}
        onUnlockAudio={handleUnlockAudio}
        notificationPermission={notificationPermission}
        notificationsEnabled={settings.notificationsEnabled}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {currentView === 'dashboard' && (
          <Dashboard
            now={now}
            alarmsWithSchedule={alarmsWithSchedule}
            nextAlarmInfo={nextAlarmInfo}
            settings={settings}
            stats={stats}
            audioStatus={audioStatus}
            missedBanner={missedBanner}
            onDismissMissedBanner={() => setMissedBanner([])}
            onUnlockAudio={handleUnlockAudio}
            onCreateNew={() => {
              setEditingAlarm(null);
              setCurrentView('set-alarm');
            }}
            onToggleAlarm={handleToggleAlarm}
            onEditAlarm={handleEditAlarm}
            onDeleteAlarm={handleDeleteAlarm}
            onTestAlarm={(alarm) => triggerAlarmSession(alarm, null)}
          />
        )}

        {currentView === 'set-alarm' && (
          <AlarmForm
            editingAlarm={editingAlarm}
            settings={settings}
            onSave={handleSaveAlarm}
            onCancel={() => {
              setEditingAlarm(null);
              setCurrentView('dashboard');
            }}
            onUnlockAudio={handleUnlockAudio}
          />
        )}

        {currentView === 'statistics' && (
          <Statistics stats={stats} activeAlarmsCount={activeAlarmsCount} />
        )}

        {currentView === 'settings' && (
          <Settings
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            notificationPermission={notificationPermission}
            onRequestNotifications={handleRequestNotifications}
            onUnlockAudio={handleUnlockAudio}
            onResetStats={handleResetStats}
            onClearAlarms={handleClearAlarms}
          />
        )}
      </main>

      {/* Initial Browser Audio Setup Prompt */}
      {showAudioSetup && !activeSession && (
        <AudioSetupModal
          onEnableAudio={handleUnlockAudio}
          onEnableNotifications={handleRequestNotifications}
          onContinueWithoutAudio={() => setShowAudioSetup(false)}
          notificationPermission={notificationPermission}
        />
      )}

      {/* Full-Screen Active Alarm Overlay */}
      {activeSession && (
        <ActiveAlarm
          activeSession={activeSession}
          now={now}
          use24Hour={settings.use24HourClock}
          audioStatus={audioStatus}
          audioError={audioError}
          emergencyOverrideEnabled={settings.emergencyOverrideEnabled}
          onUnlockAndPlayAudio={handleUnlockAndPlayActiveAudio}
          onChangeAnswer={handleChangeAnswer}
          onSubmitAnswer={handleSubmitAnswer}
          onRetryAfterTimeout={handleRetryAfterTimeout}
          onFinishSuccess={handleCloseActiveSession}
          onExitAfterTimeout={handleCloseActiveSession}
          onConfirmOverride={handleConfirmOverride}
        />
      )}
    </div>
  );
}
