import { addDays, diffDays, getISOWeekday, isScheduledOn } from '../../domain/dateUtils';
import { calculateHabitStats, getStartDate, isSuccessfulLog } from '../../domain/stats';
import type { Habit, HabitLog, HabitStats, ISODate } from '../../domain/types';

export type ProgressFilter = { kind: 'all' } | { kind: 'habit' | 'category'; id: string };

export function filterHabits(habits: readonly Habit[], filter: ProgressFilter): Habit[] {
  if (filter.kind === 'all') return [...habits];
  return habits.filter((habit) => habit[filter.kind === 'habit' ? 'id' : 'category_id'] === filter.id);
}

export interface HeatmapDay {
  date: ISODate;
  completed: number;
  total: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/** Hari tidak terjadwal masuk total=0; sel 365 hari selalu berhenti di today. */
export function buildHeatmap(habits: readonly Habit[], logs: readonly HabitLog[], today: ISODate): HeatmapDay[] {
  const successful = new Set(logs.filter(isSuccessfulLog).map((log) => `${log.habit_id}:${log.log_date}`));
  return Array.from({ length: 365 }, (_, index) => {
    const date = addDays(today, index - 364);
    const scheduled = habits.filter((habit) => isScheduledOn(habit.schedule_days, date) && diffDays(getStartDate(habit.created_at), date) >= 0);
    const completed = scheduled.filter((habit) => successful.has(`${habit.id}:${date}`)).length;
    const ratio = scheduled.length === 0 ? 0 : completed / scheduled.length;
    return { date, completed, total: scheduled.length, level: (ratio === 0 ? 0 : Math.ceil(ratio * 4)) as HeatmapDay['level'] };
  });
}

export function summarizeHabits(habits: readonly Habit[], logs: readonly HabitLog[], graceDays: number, today: ISODate): HabitStats {
  if (habits.length === 1) return calculateHabitStats(habits[0], logs.filter((log) => log.habit_id === habits[0].id), graceDays, today);
  if (habits.length === 0) return { currentStreak: 0, bestStreak: 0, consistency: 0 };
  if (!Number.isInteger(graceDays) || graceDays < 0 || graceDays > 7) throw new Error('Grace days harus bilangan bulat 0–7');
  const successful = new Set(logs.filter(isSuccessfulLog).map((log) => `${log.habit_id}:${log.log_date}`));
  const skipped = new Set(logs.filter((log) => log.status === 'skipped').map((log) => `${log.habit_id}:${log.log_date}`));
  const start = habits.map((habit) => getStartDate(habit.created_at)).sort()[0];
  const consistencyStart = addDays(today, -29);
  let currentStreak = 0;
  let bestStreak = 0;
  let successes = 0;
  let scheduledDays = 0;
  let skips = 0;
  let weekGraceUsed = 0;
  for (let date = start; diffDays(date, today) >= 0; date = addDays(date, 1)) {
    if (getISOWeekday(date) === 1) weekGraceUsed = 0;
    const scheduled = habits.filter((habit) => isScheduledOn(habit.schedule_days, date) && diffDays(getStartDate(habit.created_at), date) >= 0);
    const inWindow = diffDays(consistencyStart, date) >= 0;
    if (scheduled.length === 0) continue;
    const skippedCount = scheduled.filter((habit) => skipped.has(`${habit.id}:${date}`)).length;
    const graceUsed = Math.min(skippedCount, Math.max(0, graceDays - weekGraceUsed));
    weekGraceUsed += graceUsed;
    if (scheduled.every((habit) => successful.has(`${habit.id}:${date}`))) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else if (graceUsed === 0) {
      currentStreak = 0;
    }
    if (inWindow) {
      scheduledDays += scheduled.length;
      successes += scheduled.filter((habit) => successful.has(`${habit.id}:${date}`)).length;
      skips += graceUsed;
    }
  }
  const denominator = scheduledDays - skips;
  // ponytail: agregat multi-habit memakai kuota mingguan gabungan; filter satu habit mengikuti aturan domain persis.
  return { currentStreak, bestStreak, consistency: denominator <= 0 ? 0 : Math.round(successes / denominator * 100) };
}
