import { addDays, isScheduledOn } from '../../domain/dateUtils';
import type { Habit, HabitLog, ISODate } from '../../domain/types';

export type TimeGroup = 'morning' | 'flexible' | 'evening';

export function getTimeGroup(habit: Pick<Habit, 'scheduled_time'>): TimeGroup {
  if (!habit.scheduled_time) return 'flexible';
  return Number(habit.scheduled_time.split(':')[0]) < 12 ? 'morning' : 'evening';
}

export function needsLastNightConfirmation(
  habit: Pick<Habit, 'checkin_offset' | 'schedule_days' | 'is_archived'>,
  logs: readonly Pick<HabitLog, 'habit_id' | 'log_date'>[],
  habitId: string,
  today: ISODate,
): boolean {
  const yesterday = addDays(today, -1);
  return !habit.is_archived && habit.checkin_offset === -1 && isScheduledOn(habit.schedule_days, yesterday)
    && !logs.some((log) => log.habit_id === habitId && log.log_date === yesterday);
}

export function dailyProgress(
  habits: readonly Pick<Habit, 'id' | 'checkin_offset' | 'schedule_days' | 'is_archived'>[],
  logs: readonly Pick<HabitLog, 'habit_id' | 'log_date' | 'status'>[],
  today: ISODate,
): { completed: number; total: number; percentage: number } {
  const scheduled = habits.filter((habit) => !habit.is_archived && habit.checkin_offset === 0 && isScheduledOn(habit.schedule_days, today));
  const completed = scheduled.filter((habit) => logs.some((log) => log.habit_id === habit.id && log.log_date === today && (log.status === 'done' || log.status === 'minimum'))).length;
  return { completed, total: scheduled.length, percentage: scheduled.length === 0 ? 0 : Math.round(completed / scheduled.length * 100) };
}
