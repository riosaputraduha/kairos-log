import { addDays, diffDays, isScheduledOn } from './dateUtils';
import { sortHabitsByOrder } from './habitOrder';
import { calculateHabitStats, getStartDate, isSuccessfulLog } from './stats';
import type { Habit, HabitLog, ISODate } from './types';

export const WEEKLY_WINDOW_DAYS = 7;
export const MOST_MISSED_WINDOW_DAYS = 30;

export interface WeeklyConsistency {
  completed: number;
  total: number;
  percentage: number;
}

export interface MostMissedHabit {
  habitId: string;
  title: string;
  missedCount: number;
  scheduledCount: number;
  windowDays: number;
}

export interface WeeklySummary {
  consistency: WeeklyConsistency;
  longestStreak: number;
  mostMissed: MostMissedHabit | null;
}

function logKey(habitId: string, date: ISODate): string {
  return `${habitId}:${date}`;
}

/**
 * Persentase hari selesai/minimum terhadap total target aktif 7 hari terakhir
 * (hari ini dan 6 hari sebelumnya, kalender WIB). Habit terarsip diabaikan;
 * hari sebelum habit dibuat atau di luar jadwal tidak dihitung sebagai target.
 */
export function calculateWeeklyConsistency(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  today: ISODate,
): WeeklyConsistency {
  const successful = new Set(logs.filter(isSuccessfulLog).map((log) => logKey(log.habit_id, log.log_date)));
  const start = addDays(today, -(WEEKLY_WINDOW_DAYS - 1));
  let completed = 0;
  let total = 0;

  for (const habit of habits) {
    if (habit.is_archived) continue;
    const habitStart = getStartDate(habit.created_at);
    for (let offset = 0; offset < WEEKLY_WINDOW_DAYS; offset++) {
      const date = addDays(start, offset);
      if (diffDays(habitStart, date) < 0) continue;
      if (!isScheduledOn(habit.schedule_days, date)) continue;
      total++;
      if (successful.has(logKey(habit.id, date))) completed++;
    }
  }

  return { completed, total, percentage: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

/** Streak terpanjang dari seluruh riwayat habit aktif. */
export function calculateLongestStreak(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  graceDaysPerWeek: number,
  today: ISODate,
): number {
  let longest = 0;
  for (const habit of habits) {
    if (habit.is_archived) continue;
    const habitLogs = logs.filter((log) => log.habit_id === habit.id);
    const stats = calculateHabitStats(habit, habitLogs, graceDaysPerWeek, today);
    longest = Math.max(longest, stats.bestStreak);
  }
  return longest;
}

/**
 * Habit aktif dengan hari terjadwal yang tidak sukses (skipped, partial, atau
 * tanpa log) terbanyak dalam `windowDays` hari terakhir. Null jika tidak ada.
 */
export function findMostMissedHabit(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  today: ISODate,
  windowDays: number = MOST_MISSED_WINDOW_DAYS,
): MostMissedHabit | null {
  if (!Number.isInteger(windowDays) || windowDays < 1) {
    throw new Error('Jendela hari harus bilangan bulat positif');
  }
  const successful = new Set(logs.filter(isSuccessfulLog).map((log) => logKey(log.habit_id, log.log_date)));
  const start = addDays(today, -(windowDays - 1));
  let worst: MostMissedHabit | null = null;

  for (const habit of sortHabitsByOrder(habits)) {
    if (habit.is_archived) continue;
    const habitStart = getStartDate(habit.created_at);
    let scheduledCount = 0;
    let missedCount = 0;
    for (let offset = 0; offset < windowDays; offset++) {
      const date = addDays(start, offset);
      if (diffDays(habitStart, date) < 0) continue;
      if (!isScheduledOn(habit.schedule_days, date)) continue;
      scheduledCount++;
      if (!successful.has(logKey(habit.id, date))) missedCount++;
    }
    if (missedCount > 0 && (worst === null || missedCount > worst.missedCount)) {
      worst = { habitId: habit.id, title: habit.title, missedCount, scheduledCount, windowDays };
    }
  }

  return worst;
}

export function calculateWeeklySummary(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  graceDaysPerWeek: number,
  today: ISODate,
): WeeklySummary {
  return {
    consistency: calculateWeeklyConsistency(habits, logs, today),
    longestStreak: calculateLongestStreak(habits, logs, graceDaysPerWeek, today),
    mostMissed: findMostMissedHabit(habits, logs, today),
  };
}
