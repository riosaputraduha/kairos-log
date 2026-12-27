import { describe, expect, it } from 'vitest';
import { dailyProgress, getTimeGroup, needsLastNightConfirmation } from '../todayRules';

const habit = { checkin_offset: -1 as const, schedule_days: [1, 2, 3, 4, 5, 6, 7], is_archived: false };

describe('aturan Hari Ini', () => {
  it('mengelompokkan Pagi, Fleksibel, Malam', () => {
    expect(getTimeGroup({ scheduled_time: '05:00' })).toBe('morning');
    expect(getTimeGroup({ scheduled_time: undefined })).toBe('flexible');
    expect(getTimeGroup({ scheduled_time: '21:00' })).toBe('evening');
  });

  it('menawarkan konfirmasi kemarin hanya jika belum ada log', () => {
    expect(needsLastNightConfirmation(habit, [], 'habit-1', '2026-12-27')).toBe(true);
    expect(needsLastNightConfirmation(habit, [{ habit_id: 'habit-1', log_date: '2026-12-26' }], 'habit-1', '2026-12-27')).toBe(false);
    expect(needsLastNightConfirmation(habit, [{ habit_id: 'habit-1', log_date: '2026-12-27' }], 'habit-1', '2026-12-27')).toBe(true);
    expect(needsLastNightConfirmation({ ...habit, checkin_offset: 0 }, [], 'habit-1', '2026-12-27')).toBe(false);
  });

  it('progress mengabaikan hari tidak aktif dan menghitung minimum', () => {
    const habits = [
      { ...habit, id: 'a', checkin_offset: 0 as const },
      { ...habit, id: 'b', checkin_offset: 0 as const },
      { ...habit, id: 'c', checkin_offset: 0 as const, schedule_days: [1] },
    ];
    expect(dailyProgress(habits, [{ habit_id: 'a', log_date: '2026-12-27', status: 'minimum' }], '2026-12-27')).toEqual({ completed: 1, total: 2, percentage: 50 });
    expect(dailyProgress([], [], '2026-12-27')).toEqual({ completed: 0, total: 0, percentage: 0 });
  });
});
