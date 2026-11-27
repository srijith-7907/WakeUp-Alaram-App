/**
 * Application Settings Manager for WakeUp!
 */

import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../utils/storage.js';

export const DEFAULT_SETTINGS = {
  defaultVolume: 0.8,
  defaultTone: 'classic-beep',
  defaultCategory: 'mixed',
  defaultDifficulty: 'easy',
  defaultDuration: 90,
  adaptiveDifficultyEnabled: true,
  notificationsEnabled: false,
  emergencyOverrideEnabled: true,
  use24HourClock: false,
};

export function loadSettings() {
  const stored = loadFromStorage(STORAGE_KEYS.SETTINGS, null);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
  };
}

export function saveSettings(settings) {
  saveToStorage(STORAGE_KEYS.SETTINGS, settings);
  return settings;
}

export function resetSettingsToDefault() {
  const fresh = { ...DEFAULT_SETTINGS };
  saveSettings(fresh);
  return fresh;
}
