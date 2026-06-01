/**
 * Chrome Storage API Utility
 */

export interface AppSettings {
  userName: string;
  pomodoroDuration: number;
  breakDuration: number;
  autoStart: boolean;
  wallpaper: string | null;
  customBlockedSites: string[];
}

export interface Task {
  id: string;
  text: string;
  priority: 'main' | 'second' | 'third' | 'none';
  completed: boolean;
  pomodoros: number;
  totalMinutes: number;
  createdAt: string;
  /** Local date (YYYY-MM-DD) this task belongs to / is scheduled for */
  scheduledDate: string;
  /** Local date (YYYY-MM-DD) the task was marked done, or null */
  completedAt: string | null;
}

/** Returns a stable local date key in YYYY-MM-DD format. */
export const dateKey = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export interface AppData {
  settings: AppSettings;
  tasks: Task[];
  history: Task[];
  lastResetDate: string | null;
}

const DEFAULT_SETTINGS: AppSettings = {
  userName: '',
  pomodoroDuration: 25,
  breakDuration: 5,
  autoStart: false,
  wallpaper: null,
  customBlockedSites: [],
};

export const storage = {
  get: async (): Promise<AppData> => {
    return new Promise((resolve) => {
      chrome.storage.local.get(['settings', 'tasks', 'history', 'lastResetDate'], (result) => {
        resolve({
          settings: (result.settings as AppSettings) || DEFAULT_SETTINGS,
          tasks: (result.tasks as Task[]) || [],
          history: (result.history as Task[]) || [],
          lastResetDate: (result.lastResetDate as string) || null,
        });
      });
    });
  },

  setSettings: async (settings: Partial<AppSettings>): Promise<void> => {
    const current = await storage.get();
    return new Promise((resolve) => {
      chrome.storage.local.set({ 
        settings: { ...current.settings, ...settings } 
      }, resolve);
    });
  },

  setTasks: async (tasks: Task[]): Promise<void> => {
    return new Promise((resolve) => {
      chrome.storage.local.set({ tasks }, resolve);
    });
  },

  setHistory: async (history: Task[]): Promise<void> => {
    return new Promise((resolve) => {
      chrome.storage.local.set({ history }, resolve);
    });
  },

  setLastResetDate: async (date: string): Promise<void> => {
    return new Promise((resolve) => {
      chrome.storage.local.set({ lastResetDate: date }, resolve);
    });
  }
};
