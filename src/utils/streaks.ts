import type { Task } from './storage';
import { dateKey } from './storage';

/** Daily goals that define a "productive day". */
export const TASK_GOAL = 3; // completed tasks
export const FOCUS_GOAL_MIN = 60; // focused minutes

export interface DayStat {
  date: string; // YYYY-MM-DD
  completed: number; // tasks completed that day
  minutes: number; // focused minutes that day
  pomodoros: number;
}

/** A task counts toward the day it was completed (fallback: its scheduled day). */
const completionDate = (t: Task): string | null =>
  t.completed ? t.completedAt || t.scheduledDate : null;

/** Build a date -> stats map from all tasks. */
export const buildDayStats = (tasks: Task[]): Record<string, DayStat> => {
  const map: Record<string, DayStat> = {};
  const ensure = (d: string) =>
    (map[d] ??= { date: d, completed: 0, minutes: 0, pomodoros: 0 });

  for (const t of tasks) {
    // Focus minutes / pomodoros attribute to the task's scheduled day.
    if ((t.totalMinutes || 0) > 0 || (t.pomodoros || 0) > 0) {
      const s = ensure(t.scheduledDate);
      s.minutes += t.totalMinutes || 0;
      s.pomodoros += t.pomodoros || 0;
    }
    // Completed count attributes to the day it was finished.
    const cd = completionDate(t);
    if (cd) ensure(cd).completed += 1;
  }
  return map;
};

/** Shift a YYYY-MM-DD key by n days. */
export const shiftDate = (key: string, n: number): string => {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return dateKey(dt);
};

/**
 * Count consecutive days (ending today, or yesterday if today's goal isn't met
 * yet) for which `meets` is true. Today not-yet-met doesn't break the streak.
 */
const streakLength = (
  stats: Record<string, DayStat>,
  meets: (s: DayStat | undefined) => boolean
): number => {
  const today = dateKey();
  let cursor = today;
  let count = 0;
  // If today isn't met yet, start counting from yesterday so an in-progress
  // day doesn't show the streak as already broken.
  if (!meets(stats[today])) cursor = shiftDate(today, -1);
  while (meets(stats[cursor])) {
    count += 1;
    cursor = shiftDate(cursor, -1);
  }
  return count;
};

export interface StreakSummary {
  todayMinutes: number;
  todayCompleted: number;
  taskStreak: number; // consecutive days with >= TASK_GOAL completed
  focusStreak: number; // consecutive days with >= FOCUS_GOAL_MIN minutes
  taskGoalMetToday: boolean;
  focusGoalMetToday: boolean;
  totalFocusMinutes: number; // all-time
  totalCompleted: number; // all-time
}

export const summarize = (tasks: Task[]): StreakSummary => {
  const stats = buildDayStats(tasks);
  const today = stats[dateKey()];
  const taskStreak = streakLength(stats, (s) => (s?.completed || 0) >= TASK_GOAL);
  const focusStreak = streakLength(stats, (s) => (s?.minutes || 0) >= FOCUS_GOAL_MIN);

  let totalFocusMinutes = 0;
  let totalCompleted = 0;
  for (const k in stats) {
    totalFocusMinutes += stats[k].minutes;
    totalCompleted += stats[k].completed;
  }

  return {
    todayMinutes: today?.minutes || 0,
    todayCompleted: today?.completed || 0,
    taskStreak,
    focusStreak,
    taskGoalMetToday: (today?.completed || 0) >= TASK_GOAL,
    focusGoalMetToday: (today?.minutes || 0) >= FOCUS_GOAL_MIN,
    totalFocusMinutes,
    totalCompleted,
  };
};

/** Return the last `n` days (oldest first) with their stats, for charts. */
export const lastNDays = (tasks: Task[], n: number): DayStat[] => {
  const stats = buildDayStats(tasks);
  const today = dateKey();
  const out: DayStat[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = shiftDate(today, -i);
    out.push(stats[d] || { date: d, completed: 0, minutes: 0, pomodoros: 0 });
  }
  return out;
};
