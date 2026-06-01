import { create } from 'zustand';

/**
 * Timer persistence model
 * ------------------------
 * The countdown is NOT stored as a decrementing number. Instead we persist
 * `endsAt` (epoch ms when the current phase finishes) to chrome.storage.local.
 * Every tab derives remaining seconds from that timestamp, so opening a new
 * tab (or reopening) shows the SAME running timer. When paused we store the
 * frozen `remaining` seconds and clear `endsAt`. The background service worker
 * owns actual completion (recording the Pomodoro, switching phase, notifying).
 */

const STORAGE_KEY = 'timerState';

interface PersistedTimer {
  isRunning: boolean;
  mode: 'focus' | 'break';
  activeTaskId: string | null;
  endsAt: number | null;
  remaining: number;
  focusDuration: number;
  breakDuration: number;
  lastProcessedEndsAt: number | null;
}

interface TimerState {
  timeLeft: number;
  isRunning: boolean;
  mode: 'focus' | 'break';
  activeTaskId: string | null;
  settings: { focusDuration: number; breakDuration: number };

  hydrate: () => Promise<void>;
  tick: () => void;
  start: (taskId?: string) => void;
  pause: () => void;
  reset: () => void;
  switchMode: () => void;
  /** Jump straight to a fresh, idle focus session (skip the break). */
  skipBreak: () => void;
  setSettings: (settings: { focusDuration?: number; breakDuration?: number }) => void;
}

const DEFAULT_FOCUS = 25;
const DEFAULT_BREAK = 5;

const persist = (p: PersistedTimer) => {
  try {
    chrome.storage?.local?.set({ [STORAGE_KEY]: p });
  } catch {
    /* storage unavailable - ignore */
  }
};

const computeRemaining = (p: PersistedTimer): number => {
  if (p.isRunning && p.endsAt) {
    return Math.max(0, Math.round((p.endsAt - Date.now()) / 1000));
  }
  return p.remaining;
};

export const useTimerStore = create<TimerState>((set, get) => {
  let lastProcessed: number | null = null;

  // Keep all tabs in sync: when another tab (or the worker) writes timerState.
  try {
    chrome.storage?.onChanged?.addListener((changes, area) => {
      if (area !== 'local' || !changes[STORAGE_KEY]) return;
      const p = changes[STORAGE_KEY].newValue as PersistedTimer | undefined;
      if (!p) return;
      lastProcessed = p.lastProcessedEndsAt ?? lastProcessed;
      set({
        isRunning: p.isRunning,
        mode: p.mode,
        activeTaskId: p.activeTaskId,
        settings: { focusDuration: p.focusDuration, breakDuration: p.breakDuration },
        timeLeft: computeRemaining(p),
      });
    });
  } catch {
    /* ignore */
  }

  return {
    timeLeft: DEFAULT_FOCUS * 60,
    isRunning: false,
    mode: 'focus',
    activeTaskId: null,
    settings: { focusDuration: DEFAULT_FOCUS, breakDuration: DEFAULT_BREAK },

    hydrate: async () => {
      try {
        const data = await chrome.storage.local.get([STORAGE_KEY]);
        const p = data[STORAGE_KEY] as PersistedTimer | undefined;
        if (!p) return;
        lastProcessed = p.lastProcessedEndsAt ?? null;
        set({
          isRunning: p.isRunning,
          mode: p.mode,
          activeTaskId: p.activeTaskId,
          settings: { focusDuration: p.focusDuration, breakDuration: p.breakDuration },
          timeLeft: computeRemaining(p),
        });
      } catch {
        /* ignore */
      }
    },

    // DISPLAY ONLY. The background service worker owns completion. tick() just
    // renders the countdown and, at zero, plays a local chime if a tab is open.
    tick: () => {
      if (!get().isRunning) return;
      const remaining = get().timeLeft - 1;
      if (remaining > 0) {
        set({ timeLeft: remaining });
        return;
      }
      set({ timeLeft: 0, isRunning: false });
      try {
        const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
        audio.play().catch(() => {});
      } catch {
        /* ignore */
      }
    },

    start: (taskId) => {
      set({ isRunning: true, activeTaskId: taskId || get().activeTaskId });
      const s = get();
      persist({
        isRunning: true,
        mode: s.mode,
        activeTaskId: s.activeTaskId,
        endsAt: Date.now() + s.timeLeft * 1000,
        remaining: s.timeLeft,
        focusDuration: s.settings.focusDuration,
        breakDuration: s.settings.breakDuration,
        lastProcessedEndsAt: lastProcessed,
      });
    },

    pause: () => {
      set({ isRunning: false });
      const s = get();
      persist({
        isRunning: false,
        mode: s.mode,
        activeTaskId: s.activeTaskId,
        endsAt: null,
        remaining: s.timeLeft,
        focusDuration: s.settings.focusDuration,
        breakDuration: s.settings.breakDuration,
        lastProcessedEndsAt: lastProcessed,
      });
    },

    reset: () => {
      const { mode, settings } = get();
      const timeLeft = (mode === 'focus' ? settings.focusDuration : settings.breakDuration) * 60;
      set({ timeLeft, isRunning: false });
      persist({
        isRunning: false,
        mode,
        activeTaskId: get().activeTaskId,
        endsAt: null,
        remaining: timeLeft,
        focusDuration: settings.focusDuration,
        breakDuration: settings.breakDuration,
        lastProcessedEndsAt: lastProcessed,
      });
    },

    switchMode: () => {
      const { mode, settings } = get();
      const newMode = mode === 'focus' ? 'break' : 'focus';
      const timeLeft = (newMode === 'focus' ? settings.focusDuration : settings.breakDuration) * 60;
      set({ mode: newMode, timeLeft, isRunning: false });
      persist({
        isRunning: false,
        mode: newMode,
        activeTaskId: get().activeTaskId,
        endsAt: null,
        remaining: timeLeft,
        focusDuration: settings.focusDuration,
        breakDuration: settings.breakDuration,
        lastProcessedEndsAt: lastProcessed,
      });
    },

    // Skip the break: reset to a fresh, idle focus session regardless of phase.
    skipBreak: () => {
      const { settings } = get();
      const timeLeft = settings.focusDuration * 60;
      set({ mode: 'focus', timeLeft, isRunning: false });
      persist({
        isRunning: false,
        mode: 'focus',
        activeTaskId: get().activeTaskId,
        endsAt: null,
        remaining: timeLeft,
        focusDuration: settings.focusDuration,
        breakDuration: settings.breakDuration,
        lastProcessedEndsAt: lastProcessed,
      });
    },

    setSettings: (newSettings) => {
      set((state) => {
        const focusDuration = newSettings.focusDuration ?? state.settings.focusDuration;
        const breakDuration = newSettings.breakDuration ?? state.settings.breakDuration;
        const timeLeft = state.isRunning
          ? state.timeLeft
          : (state.mode === 'focus' ? focusDuration : breakDuration) * 60;
        return { settings: { focusDuration, breakDuration }, timeLeft };
      });
    },
  };
});
