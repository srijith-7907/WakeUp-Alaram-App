/**
 * Web Audio API alarm tone synthesizer and playback controller.
 * Generates crisp, reliable alarm sounds locally without external audio files.
 */

export const ALARM_TONES = [
  {
    id: 'classic-beep',
    name: 'Classic Digital Beep',
    description: 'Sharp rhythmic double-beep pulse',
  },
  {
    id: 'urgent-pulse',
    name: 'Urgent Alert Pulse',
    description: 'High-contrast alternating dual-tone siren',
  },
  {
    id: 'chime-bell',
    name: 'Resonant Wake Chime',
    description: 'Bright harmonic bell triad',
  },
  {
    id: 'siren-wave',
    name: 'Ascending Sweep',
    description: 'Rising frequency alert wave',
  },
  {
    id: 'retro-arcade',
    name: 'Retro Arpeggio',
    description: 'Crisp ascending chiptune sequence',
  },
];

let audioCtx = null;
let masterGain = null;
let loopTimerId = null;
let previewStopTimerId = null;
let activeNodes = [];
let currentlyPlaying = false;

/**
 * Checks if the Web Audio API is available in this browser.
 */
export function isAudioSupported() {
  return typeof window !== 'undefined' && Boolean(window.AudioContext || window.webkitAudioContext);
}

/**
 * Lazily initializes or returns the shared AudioContext instance.
 */
function ensureAudioContext() {
  if (!isAudioSupported()) {
    return null;
  }
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

/**
 * Returns the current audio readiness state for UI indicators.
 */
export function getAudioStatus() {
  if (!isAudioSupported()) {
    return 'unsupported';
  }
  if (currentlyPlaying) {
    return 'playing';
  }
  if (audioCtx && audioCtx.state === 'running') {
    return 'ready';
  }
  return 'locked';
}

/**
 * Unlocks browser audio playback on a user gesture (required by autoplay policies).
 * Plays an inaudible 1-sample buffer to transition AudioContext to "running".
 */
export async function unlockAudio() {
  try {
    const ctx = ensureAudioContext();
    if (!ctx) {
      return { ok: false, state: 'unsupported', error: 'Web Audio API is not supported in this browser.' };
    }

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    // Play a silent buffer to satisfy strict browser autoplay gates
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);

    return { ok: ctx.state === 'running', state: ctx.state };
  } catch (error) {
    return {
      ok: false,
      state: audioCtx?.state || 'locked',
      error: error?.message || 'Unable to unlock audio playback.',
    };
  }
}

/**
 * Schedules a single tone burst using Web Audio oscillators and envelope shaping.
 */
function playToneBurst(ctx, destination, freq, startOffset, duration, type = 'sine', peakGain = 0.8) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

  env.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  env.gain.exponentialRampToValueAtTime(Math.max(0.01, peakGain), ctx.currentTime + startOffset + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);

  osc.connect(env);
  env.connect(destination);

  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);

  activeNodes.push(osc, env);
  osc.onended = () => {
    activeNodes = activeNodes.filter((n) => n !== osc && n !== env);
  };
}

/**
 * Plays one bar/cycle of the selected alarm tone pattern.
 */
function triggerTonePattern(ctx, destination, toneId) {
  switch (toneId) {
    case 'urgent-pulse':
      playToneBurst(ctx, destination, 987.77, 0.0, 0.16, 'sawtooth', 0.45);
      playToneBurst(ctx, destination, 1318.51, 0.18, 0.16, 'sawtooth', 0.45);
      playToneBurst(ctx, destination, 987.77, 0.36, 0.16, 'sawtooth', 0.45);
      playToneBurst(ctx, destination, 1318.51, 0.54, 0.16, 'sawtooth', 0.45);
      return 850;

    case 'chime-bell':
      playToneBurst(ctx, destination, 523.25, 0.0, 0.45, 'triangle', 0.7);
      playToneBurst(ctx, destination, 659.25, 0.12, 0.45, 'triangle', 0.65);
      playToneBurst(ctx, destination, 783.99, 0.24, 0.55, 'sine', 0.7);
      playToneBurst(ctx, destination, 1046.5, 0.38, 0.6, 'sine', 0.55);
      return 1150;

    case 'siren-wave': {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.45);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.85);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.65, now + 0.05);
      env.gain.setValueAtTime(0.65, now + 0.75);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

      osc.connect(env);
      env.connect(destination);
      osc.start(now);
      osc.stop(now + 0.9);
      activeNodes.push(osc, env);
      return 950;
    }

    case 'retro-arcade':
      playToneBurst(ctx, destination, 523.25, 0.0, 0.11, 'square', 0.35);
      playToneBurst(ctx, destination, 659.25, 0.12, 0.11, 'square', 0.35);
      playToneBurst(ctx, destination, 783.99, 0.24, 0.11, 'square', 0.35);
      playToneBurst(ctx, destination, 1046.5, 0.36, 0.22, 'square', 0.4);
      return 800;

    case 'classic-beep':
    default:
      playToneBurst(ctx, destination, 880, 0.0, 0.14, 'square', 0.4);
      playToneBurst(ctx, destination, 880, 0.2, 0.14, 'square', 0.4);
      playToneBurst(ctx, destination, 880, 0.4, 0.14, 'square', 0.4);
      return 900;
  }
}

/**
 * Starts continuous looping alarm sound at the requested volume (0.05 to 1.0).
 */
export async function startAlarmSound(toneId = 'classic-beep', volume = 0.8) {
  stopAlarmSound();

  try {
    const ctx = ensureAudioContext();
    if (!ctx) {
      return { ok: false, error: 'Web Audio API is unavailable.' };
    }

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (ctx.state !== 'running') {
      return {
        ok: false,
        error: 'Audio playback was blocked by browser autoplay policy. Click anywhere on the page to enable sound.',
      };
    }

    masterGain = ctx.createGain();
    const safeVolume = Math.min(1, Math.max(0.05, Number(volume) || 0.8));
    masterGain.gain.setValueAtTime(safeVolume, ctx.currentTime);
    masterGain.connect(ctx.destination);

    currentlyPlaying = true;
    const cycleMs = triggerTonePattern(ctx, masterGain, toneId);

    loopTimerId = window.setInterval(() => {
      if (!currentlyPlaying || !audioCtx || !masterGain) {
        return;
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      triggerTonePattern(audioCtx, masterGain, toneId);
    }, cycleMs);

    return { ok: true };
  } catch (error) {
    currentlyPlaying = false;
    return {
      ok: false,
      error: error?.message || 'Failed to start alarm audio.',
    };
  }
}

/**
 * Updates the volume of a currently playing alarm in real time.
 */
export function updateVolume(volume) {
  if (audioCtx && masterGain) {
    const safeVolume = Math.min(1, Math.max(0.05, Number(volume) || 0.8));
    masterGain.gain.setValueAtTime(safeVolume, audioCtx.currentTime);
  }
}

/**
 * Plays a short 1.4-second tone preview for settings and alarm configuration.
 */
export async function previewTone(toneId = 'classic-beep', volume = 0.7, durationMs = 1400) {
  const result = await startAlarmSound(toneId, volume);
  if (!result.ok) {
    return result;
  }
  if (previewStopTimerId) {
    window.clearTimeout(previewStopTimerId);
  }
  previewStopTimerId = window.setTimeout(() => {
    stopAlarmSound();
    previewStopTimerId = null;
  }, durationMs);
  return result;
}

/**
 * Immediately stops all active alarm audio, oscillators, and pattern intervals.
 */
export function stopAlarmSound() {
  currentlyPlaying = false;

  if (loopTimerId !== null) {
    window.clearInterval(loopTimerId);
    loopTimerId = null;
  }

  if (previewStopTimerId !== null) {
    window.clearTimeout(previewStopTimerId);
    previewStopTimerId = null;
  }

  activeNodes.forEach((node) => {
    try {
      if (typeof node.stop === 'function') {
        node.stop();
      }
      if (typeof node.disconnect === 'function') {
        node.disconnect();
      }
    } catch {
      // Node already stopped or disconnected
    }
  });
  activeNodes = [];

  if (masterGain) {
    try {
      masterGain.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    masterGain = null;
  }
}
