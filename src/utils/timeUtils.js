/**
 * Date, time, countdown, and alarm occurrence calculation utilities.
 * Uses native JavaScript Date objects and explicit millisecond timestamps.
 */

export const DAYS_OF_WEEK = [
  { index: 0, short: 'Sun', label: 'Sunday' },
  { index: 1, short: 'Mon', label: 'Monday' },
  { index: 2, short: 'Tue', label: 'Tuesday' },
  { index: 3, short: 'Wed', label: 'Wednesday' },
  { index: 4, short: 'Thu', label: 'Thursday' },
  { index: 5, short: 'Fri', label: 'Friday' },
  { index: 6, short: 'Sat', label: 'Saturday' },
];

/**
 * Pads a number to at least 2 digits with a leading zero.
 */
export function padTwo(value) {
  return String(value).padStart(2, '0');
}

/**
 * Formats a Date object into digital clock parts for display.
 */
export function formatDigitalTime(date, use24Hour = false) {
  const hours24 = date.getHours();
  const minutes = padTwo(date.getMinutes());
  const seconds = padTwo(date.getSeconds());

  if (use24Hour) {
    return {
      timeText: `${padTwo(hours24)}:${minutes}`,
      secondsText: seconds,
      period: '',
    };
  }

  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return {
    timeText: `${padTwo(hours12)}:${minutes}`,
    secondsText: seconds,
    period,
  };
}

/**
 * Formats an alarm's hour24 and minute into a readable time string.
 */
export function formatAlarmTime(hour24, minute, use24Hour = false) {
  if (use24Hour) {
    return `${padTwo(hour24)}:${padTwo(minute)}`;
  }
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${padTwo(hour12)}:${padTwo(minute)} ${period}`;
}

/**
 * Formats a Date into a human-friendly full date string (e.g., "Thursday, Nov 26, 2026").
 */
export function formatFullDate(date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats a remaining millisecond duration into "Xh Ym Zs" for countdown displays.
 */
export function formatCountdown(ms) {
  const safeMs = Math.max(0, ms);
  const totalSeconds = Math.floor(safeMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * Formats a duration in seconds (e.g., solve time) into "1m 12s" or "18s".
 */
export function formatDurationSeconds(totalSeconds) {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return `${mins}m ${secs}s`;
}

/**
 * Checks whether an alarm is eligible to ring on a given day of the week (0 = Sun .. 6 = Sat).
 */
export function doesAlarmMatchDay(alarm, dayIndex) {
  switch (alarm.repeatType) {
    case 'once':
    case 'everyday':
      return true;
    case 'weekdays':
      return dayIndex >= 1 && dayIndex <= 5;
    case 'weekends':
      return dayIndex === 0 || dayIndex === 6;
    case 'custom':
      return Array.isArray(alarm.customDays) && alarm.customDays.includes(dayIndex);
    default:
      return false;
  }
}

/**
 * Returns a human-readable label for an alarm's repeat schedule.
 */
export function formatRepeatLabel(alarm) {
  switch (alarm.repeatType) {
    case 'once':
      return 'Once';
    case 'everyday':
      return 'Every day';
    case 'weekdays':
      return 'Weekdays (Mon–Fri)';
    case 'weekends':
      return 'Weekends (Sat–Sun)';
    case 'custom': {
      if (!Array.isArray(alarm.customDays) || alarm.customDays.length === 0) {
        return 'No days selected';
      }
      const sorted = [...alarm.customDays].sort((a, b) => a - b);
      return sorted.map((idx) => DAYS_OF_WEEK[idx]?.short || '').join(', ');
    }
    default:
      return 'Once';
  }
}

/**
 * Generates a unique key for an alarm occurrence at a specific local minute.
 * Used to prevent duplicate alarm triggers during the same scheduled minute.
 */
export function getOccurrenceKey(alarmId, timestampMs) {
  const d = new Date(timestampMs);
  const year = d.getFullYear();
  const month = padTwo(d.getMonth() + 1);
  const day = padTwo(d.getDate());
  const hour = padTwo(d.getHours());
  const minute = padTwo(d.getMinutes());
  return `${alarmId}_${year}-${month}-${day}_${hour}:${minute}`;
}

/**
 * Calculates the next scheduled Date for an enabled alarm relative to referenceDate.
 * Properly handles alarms crossing midnight and recurring weekday/weekend/custom rules.
 * Returns null if the alarm is disabled or has no valid days configured.
 */
export function calculateNextOccurrence(alarm, referenceDate = new Date()) {
  if (!alarm || !alarm.enabled) {
    return null;
  }

  if (alarm.repeatType === 'custom' && (!Array.isArray(alarm.customDays) || alarm.customDays.length === 0)) {
    return null;
  }

  // Search up to 8 days ahead (today + 7 days covers every weekly schedule)
  for (let dayOffset = 0; dayOffset <= 7; dayOffset += 1) {
    const candidate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() + dayOffset,
      alarm.hour24,
      alarm.minute,
      0,
      0
    );

    // Must be strictly in the future relative to referenceDate
    if (candidate.getTime() <= referenceDate.getTime()) {
      continue;
    }

    if (doesAlarmMatchDay(alarm, candidate.getDay())) {
      return candidate;
    }
  }

  return null;
}
