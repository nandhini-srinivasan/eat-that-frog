import { create } from 'zustand';
import { storage, dateKey } from '../utils/storage';
import type { Task } from '../utils/storage';

interface TaskState {
  /** ALL tasks across past / today / future. Components filter by date. */
  tasks: Task[];
  lastResetDate: string | null;
  isLoading: boolean;

  // Actions
  loadTasks: () => Promise<void>;
  /** Add tasks for today. */
  addTasks: (tasks: { text: string; priority: Task['priority'] }[]) => Promise<void>;
  /** Add tasks scheduled for a specific date (YYYY-MM-DD). */
  addTasksForDate: (
    tasks: { text: string; priority: Task['priority'] }[],
    date: string
  ) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  checkDailyReset: () => Promise<void>;
}

/** Backfill older saved tasks that predate the scheduledDate/completedAt fields. */
const migrate = (raw: Partial<Task>[], fallbackDate: string): Task[] =>
  (raw || []).map((t) => {
    const scheduledDate =
      t.scheduledDate ||
      (t.createdAt ? dateKey(new Date(t.createdAt)) : fallbackDate);
    return {
      id: t.id ?? crypto.randomUUID(),
      text: t.text ?? '',
      priority: (t.priority as Task['priority']) ?? 'none',
      completed: !!t.completed,
      pomodoros: t.pomodoros ?? 0,
      totalMinutes: t.totalMinutes ?? 0,
      createdAt: t.createdAt ?? new Date().toISOString(),
      scheduledDate,
      completedAt: t.completedAt ?? (t.completed ? scheduledDate : null),
    };
  });

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  lastResetDate: null,
  isLoading: true,

  loadTasks: async () => {
    set({ isLoading: true });
    const data = await storage.get();
    const today = dateKey();
    // Merge any legacy `history` array into the unified tasks list (one-time).
    const merged = [
      ...migrate(data.tasks as Partial<Task>[], data.lastResetDate || today),
      ...migrate((data.history as Partial<Task>[]) || [], data.lastResetDate || today),
    ];
    // De-dupe by id in case of overlap.
    const seen = new Set<string>();
    const tasks = merged.filter((t) => (seen.has(t.id) ? false : seen.add(t.id)));
    set({ tasks, lastResetDate: data.lastResetDate, isLoading: false });
    await storage.setTasks(tasks);
    if ((data.history || []).length) await storage.setHistory([]);
  },

  addTasks: async (newTasksInput) => {
    await get().addTasksForDate(newTasksInput, dateKey());
  },

  addTasksForDate: async (newTasksInput, date) => {
    const { tasks } = get();
    const newTasks: Task[] = newTasksInput.map((input) => ({
      id: crypto.randomUUID(),
      text: input.text,
      priority: input.priority,
      completed: false,
      pomodoros: 0,
      totalMinutes: 0,
      createdAt: new Date().toISOString(),
      scheduledDate: date,
      completedAt: null,
    }));
    const updatedTasks = [...tasks, ...newTasks];
    set({ tasks: updatedTasks });
    await storage.setTasks(updatedTasks);
  },

  updateTask: async (id, updates) => {
    const { tasks } = get();
    const updatedTasks = tasks.map((t) => {
      if (t.id !== id) return t;
      const next = { ...t, ...updates };
      // Keep completedAt in sync when the completed flag changes.
      if (updates.completed === true && !t.completed) next.completedAt = dateKey();
      if (updates.completed === false) next.completedAt = null;
      return next;
    });
    set({ tasks: updatedTasks });
    await storage.setTasks(updatedTasks);
  },

  deleteTask: async (id) => {
    const { tasks } = get();
    const updatedTasks = tasks.filter((t) => t.id !== id);
    set({ tasks: updatedTasks });
    await storage.setTasks(updatedTasks);
  },

  // Tasks are now date-scoped, so nothing needs archiving on a new day —
  // yesterday's tasks simply stay attached to their own date. We just record
  // the last date the app was opened.
  checkDailyReset: async () => {
    const today = dateKey();
    if (get().lastResetDate !== today) {
      set({ lastResetDate: today });
      await storage.setLastResetDate(today);
    }
  },
}));
