import { addDays, diffDays, fromWIBTimestamp, getISOWeekday, getWIBDate, isScheduledOn } from './dateUtils';
import type { Habit, HabitLog, HabitStats, ISODate } from './types';

export function getStartDate(createdAt: string): ISODate {
  return fromWIBTimestamp(createdAt);
}

export function evaluateTarget(habit: Pick<Habit, 'target_value' | 'target_max'>, actualValue: number) {
  if (!Number.isFinite(actualValue) || actualValue < 0) throw new Error('Realisasi harus angka non-negatif');
  return {
    done: actualValue >= habit.target_value,
    bonus: habit.target_max !== undefined && actualValue >= habit.target_max,
  };
}

export function isSuccessfulLog(log: Pick<HabitLog, 'status'>): boolean {
  return log.status === 'done' || log.status === 'minimum';
}

/**
 * Konsistensi dihitung untuk maksimal 30 hari kalender terakhir:
 * hari sukses / (hari terjadwal - hari skipped terpakai).
 * Skipped memakai kuota graceDaysPerWeek per pekan Senin–Minggu; sisanya bolong.
 * Hari sebelum created_at dan sesudah today dikecualikan.
 */
export function calculateHabitStats(
  habit: Pick<Habit, 'schedule_days' | 'created_at'>,
  logs: readonly Pick<HabitLog, 'log_date' | 'status'>[],
  graceDaysPerWeek: number,
  today: ISODate = getWIBDate(),
): HabitStats {
  if (!Number.isInteger(graceDaysPerWeek) || graceDaysPerWeek < 0 || graceDaysPerWeek > 7) {
    throw new Error('Grace days harus bilangan bulat 0–7');
  }
  const startDate = getStartDate(habit.created_at);
  const consistencyStart = addDays(today, -29);
  const byDate = new Map<string, Pick<HabitLog, 'status'>>();
  for (const log of logs) byDate.set(log.log_date, log);

  let currentStreak = 0;
  let bestStreak = 0;
  let successes = 0;
  let scheduledDays = 0;
  let skips = 0;
  let weekGraceUsed = 0;

  for (let date = startDate; diffDays(date, today) >= 0; date = addDays(date, 1)) {
    if (getISOWeekday(date) === 1) weekGraceUsed = 0;
    if (!isScheduledOn(habit.schedule_days, date)) continue;
    const inConsistencyWindow = diffDays(consistencyStart, date) >= 0;
    if (inConsistencyWindow) scheduledDays++;
    const log = byDate.get(date);
    if (log && isSuccessfulLog(log)) {
      if (inConsistencyWindow) successes++;
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else if (log?.status === 'skipped' && weekGraceUsed < graceDaysPerWeek) {
      weekGraceUsed++;
      if (inConsistencyWindow) skips++;
    } else {
      currentStreak = 0;
    }
  }

  const denominator = scheduledDays - skips;
  return {
    currentStreak,
    bestStreak,
    consistency: denominator === 0 ? 0 : Math.round((successes / denominator) * 100),
  };
}
