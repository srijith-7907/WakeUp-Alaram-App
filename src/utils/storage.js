/**
 * LocalStorage helper functions for WakeUp!
 * All keys are prefixed with "wakeup_" to avoid collisions with other apps.
 */

export const STORAGE_KEYS = {
  ALARMS: 'wakeup_alarms',
  SETTINGS: 'wakeup_settings',
  STATS: 'wakeup_stats',
  ACTIVE_ALARM: 'wakeup_active_alarm',
  TRIGGERED_OCCURRENCES: 'wakeup_triggered_occurrences',
  LAST_HEARTBEAT: 'wakeup_last_heartbeat',
  AUDIO_ACKNOWLEDGED: 'wakeup_audio_acknowledged',
};

/**
 * Safely reads and parses a JSON value from localStorage.
 * Returns fallbackValue if the key is missing, JSON is invalid, or storage is unavailable.
 */
export function loadFromStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallbackValue;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`[storage] Failed to read "${key}" from localStorage:`, error);
    return fallbackValue;
  }
}

/**
 * Safely serializes and saves a value to localStorage.
 * Returns true if the write succeeded, false otherwise.
 */
export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[storage] Failed to write "${key}" to localStorage:`, error);
    return false;
  }
}

/**
 * Safely removes a single key from localStorage.
 */
export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`[storage] Failed to remove "${key}" from localStorage:`, error);
    return false;
  }
}

/**
 * Clears all WakeUp! keys from localStorage without touching unrelated domain keys.
 */
export function clearAllWakeupStorage() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    removeFromStorage(key);
  });
}
