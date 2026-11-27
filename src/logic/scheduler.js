/**
 * Alarm Scheduler, Duplicate-Trigger Guard, Missed-Alarm Recovery, and Web Notifications.
 * Relies on explicit wall-clock timestamps rather than assuming exact setInterval timing.
 */

import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../utils/storage.js';
import { doesAlarmMatchDay, formatAlarmTime, getOccurrenceKey } from '../utils/timeUtils.js';

// Window after the exact scheduled second during which a live alarm should still trigger
export const TRIGGER_WINDOW_MS = 60 * 1000;
// Prune occurrence records older than 48 hours so LocalStorage stays small
const OCCURRENCE_TTL_MS = 48 * 60 * 60 * 1000;

/**
 * Loads the map of already-triggered alarm occurrences from LocalStorage.
 */
export function loadTriggeredOccurrences() {
  const stored = loadFromStorage(STORAGE_KEYS.TRIGGERED_OCCURRENCES, {});
  return stored && typeof stored === 'object' ? stored : {};
}

/**
 * Marks a specific alarm occurrence key as triggered and prunes stale entries.
 */
export function markOccurrenceTriggered(occurrenceKey, timestampMs = Date.now()) {
  const current = loadTriggeredOccurrences();
  const pruned = {};
  const cutoff = timestampMs - OCCURRENCE_TTL_MS;

  Object.entries(current).forEach(([key, ts]) => {
    if (typeof ts === 'number' && ts >= cutoff) {
      pruned[key] = ts;
    }
  });

  pruned[occurrenceKey] = timestampMs;
  saveToStorage(STORAGE_KEYS.TRIGGERED_OCCURRENCES, pruned);
  return pruned;
}

/**
 * Checks whether any enabled alarm is due at the given `now` Date.
 * Uses timestamp comparisons within [scheduledTime, scheduledTime + 60s)
 * and verifies against triggeredMap so an alarm never fires twice for one occurrence.
 */
export function findDueAlarm(alarms, now = new Date(), triggeredMap = {}) {
  const nowMs = now.getTime();
  const todayDayIndex = now.getDay();

  for (const alarm of alarms) {
    if (!alarm.enabled) {
      continue;
    }
    if (!doesAlarmMatchDay(alarm, todayDayIndex)) {
      continue;
    }

    const scheduledToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      alarm.hour24,
      alarm.minute,
      0,
      0
    );
    const scheduledMs = scheduledToday.getTime();
    const elapsedSinceScheduled = nowMs - scheduledMs;

    if (elapsedSinceScheduled >= 0 && elapsedSinceScheduled < TRIGGER_WINDOW_MS) {
      const occurrenceKey = getOccurrenceKey(alarm.id, scheduledMs);
      if (!triggeredMap[occurrenceKey]) {
        return { alarm, occurrenceKey, scheduledMs };
      }
    }
  }

  return null;
}

/**
 * Detects alarms whose scheduled time passed while the tab/browser was closed or asleep.
 * Only inspects occurrences between `lastHeartbeatMs` and `nowMs - TRIGGER_WINDOW_MS`
 * (capped at 24 hours back) so brand-new setups don't falsely report historical misses.
 */
export function findMissedAlarms(alarms, lastHeartbeatMs, now = new Date(), triggeredMap = {}) {
  if (!lastHeartbeatMs || typeof lastHeartbeatMs !== 'number') {
    return [];
  }

  const nowMs = now.getTime();
  const searchStart = Math.max(lastHeartbeatMs, nowMs - 24 * 60 * 60 * 1000);
  const searchEnd = nowMs - TRIGGER_WINDOW_MS;

  if (searchEnd <= searchStart) {
    return [];
  }

  const missed = [];

  for (const alarm of alarms) {
    if (!alarm.enabled) {
      continue;
    }

    // Check yesterday and today
    for (let dayOffset = -1; dayOffset <= 0; dayOffset += 1) {
      const candidate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + dayOffset,
        alarm.hour24,
        alarm.minute,
        0,
        0
      );
      const candidateMs = candidate.getTime();

      if (candidateMs >= searchStart && candidateMs <= searchEnd) {
        if (!doesAlarmMatchDay(alarm, candidate.getDay())) {
          continue;
        }
        const occurrenceKey = getOccurrenceKey(alarm.id, candidateMs);
        if (!triggeredMap[occurrenceKey]) {
          missed.push({
            alarm,
            occurrenceKey,
            scheduledMs: candidateMs,
          });
        }
      }
    }
  }

  return missed;
}

/**
 * Sends a supplementary browser notification if supported and permission is granted.
 * Never treated as a primary or guaranteed wake-up mechanism.
 */
export function sendSupplementaryNotification(alarm, use24Hour = false) {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    const timeText = formatAlarmTime(alarm.hour24, alarm.minute, use24Hour);
    new Notification(`WakeUp! – ${alarm.label}`, {
      body: `Alarm at ${timeText}. Return to the WakeUp! tab and solve the challenge to dismiss.`,
      requireInteraction: true,
      tag: `wakeup-alarm-${alarm.id}`,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Requests Web Notification permission cleanly and returns the resulting state.
 */
export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission || 'denied';
  }
}
