/**
 * Wake-Up Statistics Manager for WakeUp!
 * Tracks successes, timeouts, misses, solve times, attempts, and wake-up streaks.
 */

import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../utils/storage.js';

export const DEFAULT_STATS = {
  totalScheduled: 0,
  successfulWakeups: 0,
  missedAlarms: 0,
  timedOutAlarms: 0,
  overriddenAlarms: 0,
  totalSolveTimeSeconds: 0,
  totalIncorrectAttempts: 0,
  totalCompletedChallenges: 0,
  currentStreak: 0,
  longestStreak: 0,
  history: [],
};

const MAX_HISTORY_ITEMS = 30;

/**
 * Loads statistics from LocalStorage, merging with defaults for forward safety.
 */
export function loadStats() {
  const stored = loadFromStorage(STORAGE_KEYS.STATS, null);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_STATS };
  }
  return {
    ...DEFAULT_STATS,
    ...stored,
    history: Array.isArray(stored.history) ? stored.history : [],
  };
}

/**
 * Saves statistics to LocalStorage.
 */
export function saveStats(stats) {
  saveToStorage(STORAGE_KEYS.STATS, stats);
  return stats;
}

/**
 * Resets all statistics back to initial zeroes.
 */
export function resetAllStats() {
  const fresh = { ...DEFAULT_STATS };
  saveStats(fresh);
  return fresh;
}

/**
 * Increments the total alarms scheduled counter when a user creates/schedules an alarm.
 */
export function incrementScheduledStat(stats, count = 1) {
  const next = {
    ...stats,
    totalScheduled: stats.totalScheduled + count,
  };
  return saveStats(next);
}

/**
 * Records a successful challenge-based alarm dismissal.
 * Only successful question completions increase the wake-up streak.
 */
export function recordSuccessfulWakeup(
  stats,
  { alarmLabel, solveTimeSeconds, incorrectAttempts, category, difficulty }
) {
  const nextStreak = stats.currentStreak + 1;
  const entry = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    alarmLabel,
    outcome: 'success',
    solveTimeSeconds: Math.max(1, Math.round(solveTimeSeconds)),
    incorrectAttempts,
    category,
    difficulty,
  };

  const next = {
    ...stats,
    successfulWakeups: stats.successfulWakeups + 1,
    totalSolveTimeSeconds: stats.totalSolveTimeSeconds + entry.solveTimeSeconds,
    totalIncorrectAttempts: stats.totalIncorrectAttempts + incorrectAttempts,
    totalCompletedChallenges: stats.totalCompletedChallenges + 1,
    currentStreak: nextStreak,
    longestStreak: Math.max(stats.longestStreak, nextStreak),
    history: [entry, ...stats.history].slice(0, MAX_HISTORY_ITEMS),
  };

  return saveStats(next);
}

/**
 * Records an alarm that reached its maximum ringing duration without a correct answer.
 * Resets the current wake-up streak.
 */
export function recordTimedOutWakeup(
  stats,
  { alarmLabel, incorrectAttempts, category, difficulty }
) {
  const entry = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    alarmLabel,
    outcome: 'timeout',
    solveTimeSeconds: null,
    incorrectAttempts,
    category,
    difficulty,
  };

  const next = {
    ...stats,
    timedOutAlarms: stats.timedOutAlarms + 1,
    totalIncorrectAttempts: stats.totalIncorrectAttempts + incorrectAttempts,
    currentStreak: 0,
    history: [entry, ...stats.history].slice(0, MAX_HISTORY_ITEMS),
  };

  return saveStats(next);
}

/**
 * Records an alarm that was missed while the browser/tab was closed or suspended.
 */
export function recordMissedAlarm(stats, { alarmLabel, scheduledMs }) {
  const entry = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: scheduledMs || Date.now(),
    alarmLabel,
    outcome: 'missed',
    solveTimeSeconds: null,
    incorrectAttempts: 0,
    category: 'n/a',
    difficulty: 'n/a',
  };

  const next = {
    ...stats,
    missedAlarms: stats.missedAlarms + 1,
    currentStreak: 0,
    history: [entry, ...stats.history].slice(0, MAX_HISTORY_ITEMS),
  };

  return saveStats(next);
}

/**
 * Records an emergency override dismissal (counted separately from successful wake-ups).
 */
export function recordOverrideWakeup(
  stats,
  { alarmLabel, incorrectAttempts, category, difficulty }
) {
  const entry = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    alarmLabel,
    outcome: 'override',
    solveTimeSeconds: null,
    incorrectAttempts,
    category,
    difficulty,
  };

  const next = {
    ...stats,
    overriddenAlarms: stats.overriddenAlarms + 1,
    totalIncorrectAttempts: stats.totalIncorrectAttempts + incorrectAttempts,
    currentStreak: 0,
    history: [entry, ...stats.history].slice(0, MAX_HISTORY_ITEMS),
  };

  return saveStats(next);
}

/**
 * Computes derived averages and percentages safely (avoiding division by zero).
 */
export function getDerivedStats(stats) {
  const totalAttemptsRecorded =
    stats.successfulWakeups +
    stats.timedOutAlarms +
    stats.missedAlarms +
    stats.overriddenAlarms;

  const avgSolveTimeSeconds =
    stats.totalCompletedChallenges > 0
      ? Math.round((stats.totalSolveTimeSeconds / stats.totalCompletedChallenges) * 10) / 10
      : 0;

  const avgIncorrectAttempts =
    totalAttemptsRecorded > 0
      ? Math.round((stats.totalIncorrectAttempts / totalAttemptsRecorded) * 10) / 10
      : 0;

  const successRate =
    totalAttemptsRecorded > 0
      ? Math.round((stats.successfulWakeups / totalAttemptsRecorded) * 100)
      : 0;

  return {
    totalAttemptsRecorded,
    avgSolveTimeSeconds,
    avgIncorrectAttempts,
    successRate,
  };
}
