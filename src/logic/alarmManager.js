/**
 * Alarm CRUD, validation, and next-occurrence sorting logic.
 */

import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../utils/storage.js';
import { calculateNextOccurrence } from '../utils/timeUtils.js';

export const ALLOWED_DURATIONS = [60, 90, 120, 180];

export function createDefaultAlarmDraft(settings = {}) {
  return {
    hour24: 7,
    minute: 0,
    repeatType: 'weekdays',
    customDays: [1, 2, 3, 4, 5],
    label: 'Morning Wake-Up',
    tone: settings.defaultTone || 'classic-beep',
    volume: typeof settings.defaultVolume === 'number' ? settings.defaultVolume : 0.8,
    category: settings.defaultCategory || 'mixed',
    difficulty: settings.defaultDifficulty || 'easy',
    maxDuration: settings.defaultDuration || 90,
    enabled: true,
  };
}

/**
 * Generates a unique ID for each alarm.
 */
function generateAlarmId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `alarm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Validates alarm creation/edit form values before saving.
 */
export function validateAlarmInput(data) {
  const errors = {};

  const hour = Number(data.hour24);
  const minute = Number(data.minute);

  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    errors.time = 'Hour must be between 0 and 23.';
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    errors.time = 'Minute must be between 0 and 59.';
  }

  const label = String(data.label ?? '').trim();
  if (!label) {
    errors.label = 'Please enter a short label for this alarm.';
  } else if (label.length > 50) {
    errors.label = 'Label must be 50 characters or fewer.';
  }

  if (data.repeatType === 'custom' && (!Array.isArray(data.customDays) || data.customDays.length === 0)) {
    errors.customDays = 'Select at least one day for a custom repeat schedule.';
  }

  if (!ALLOWED_DURATIONS.includes(Number(data.maxDuration))) {
    errors.maxDuration = 'Select a valid maximum ringing duration (60, 90, 120, or 180 seconds).';
  }

  const vol = Number(data.volume);
  if (Number.isNaN(vol) || vol < 0.1 || vol > 1) {
    errors.volume = 'Volume must be between 10% and 100%.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Loads saved alarms from LocalStorage.
 */
export function loadAlarms() {
  const stored = loadFromStorage(STORAGE_KEYS.ALARMS, []);
  return Array.isArray(stored) ? stored : [];
}

/**
 * Persists the full alarms array to LocalStorage.
 */
export function saveAlarms(alarms) {
  return saveToStorage(STORAGE_KEYS.ALARMS, alarms);
}

/**
 * Creates a new alarm, persists it, and returns the updated alarms list.
 */
export function createAlarm(alarms, alarmInput) {
  const newAlarm = {
    ...alarmInput,
    id: generateAlarmId(),
    label: alarmInput.label.trim(),
    hour24: Number(alarmInput.hour24),
    minute: Number(alarmInput.minute),
    volume: Number(alarmInput.volume),
    maxDuration: Number(alarmInput.maxDuration),
    enabled: alarmInput.enabled !== false,
    createdAt: Date.now(),
  };

  const updated = [...alarms, newAlarm];
  saveAlarms(updated);
  return { updated, created: newAlarm };
}

/**
 * Updates an existing alarm by ID and persists changes.
 */
export function updateAlarm(alarms, alarmId, updates) {
  const updated = alarms.map((alarm) =>
    alarm.id === alarmId
      ? {
          ...alarm,
          ...updates,
          label: String(updates.label ?? alarm.label).trim(),
          hour24: Number(updates.hour24 ?? alarm.hour24),
          minute: Number(updates.minute ?? alarm.minute),
          volume: Number(updates.volume ?? alarm.volume),
          maxDuration: Number(updates.maxDuration ?? alarm.maxDuration),
        }
      : alarm
  );
  saveAlarms(updated);
  return updated;
}

/**
 * Toggles an alarm's enabled status and persists changes.
 */
export function toggleAlarmEnabled(alarms, alarmId) {
  const updated = alarms.map((alarm) =>
    alarm.id === alarmId ? { ...alarm, enabled: !alarm.enabled } : alarm
  );
  saveAlarms(updated);
  return updated;
}

/**
 * Deletes an alarm by ID and persists changes.
 */
export function deleteAlarmById(alarms, alarmId) {
  const updated = alarms.filter((alarm) => alarm.id !== alarmId);
  saveAlarms(updated);
  return updated;
}

/**
 * Finds the soonest upcoming enabled alarm relative to referenceDate.
 * Returns { alarm, nextDate, remainingMs } or null if none are enabled.
 */
export function getNextScheduledAlarm(alarms, referenceDate = new Date()) {
  let soonest = null;

  alarms.forEach((alarm) => {
    const nextDate = calculateNextOccurrence(alarm, referenceDate);
    if (!nextDate) {
      return;
    }
    const remainingMs = nextDate.getTime() - referenceDate.getTime();
    if (!soonest || remainingMs < soonest.remainingMs) {
      soonest = { alarm, nextDate, remainingMs };
    }
  });

  return soonest;
}

/**
 * Annotates every alarm with its next occurrence and sorts enabled alarms soonest-first.
 */
export function getSortedAlarmsWithSchedule(alarms, referenceDate = new Date()) {
  return alarms
    .map((alarm) => {
      const nextDate = calculateNextOccurrence(alarm, referenceDate);
      const remainingMs = nextDate ? nextDate.getTime() - referenceDate.getTime() : Infinity;
      return { alarm, nextDate, remainingMs };
    })
    .sort((a, b) => {
      if (a.alarm.enabled !== b.alarm.enabled) {
        return a.alarm.enabled ? -1 : 1;
      }
      if (a.remainingMs !== b.remainingMs) {
        return a.remainingMs - b.remainingMs;
      }
      return a.alarm.hour24 * 60 + a.alarm.minute - (b.alarm.hour24 * 60 + b.alarm.minute);
    });
}
