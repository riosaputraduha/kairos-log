import { describe, expect, it } from 'vitest';
import { buildHeatmap, filterHabits, summarizeHabits } from '../progressStats';
import type { Habit, HabitLog, ISODate } from '../../../domain/types';

const base: Habit = {
  id: 'a', category_id: 'cat-a', title: 'A', type: 'boolean', target_value: 1,
  time_rule: 'none', checkin_offset: 0, schedule_days: [1, 2, 3, 4, 5, 6, 7],
  is_archived: false, sort_order: 0, created_at: '2025-12-27T00:00:00+07:00',
};
const log = (habit_id: string, log_date: ISODate, status: HabitLog['status'] = 'done'): HabitLog => ({ id: `${habit_id}-${log_date}`, habit_id, log_date, status, actual_value: 1, completed_at: `${log_date}T12:00:00+07:00` });

describe('filter dan heatmap progres', () => {
  it('memfilter per habit atau kategori tanpa mengubah data asli', () => {
    const b = { ...base, id: 'b', category_id: 'cat-b' };
    expect(filterHabits([base, b], { kind: 'habit', id: 'b' })).toEqual([b]);
    expect(filterHabits([base, b], { kind: 'category', id: 'cat-a' })).toEqual([base]);
    expect(filterHabits([base, b], { kind: 'all' })).toHaveLength(2);
  });

  it('membuat tepat 365 hari WIB, level proporsional, dan mengabaikan partial', () => {
    const result = buildHeatmap([base], [log('a', '2026-12-27'), log('a', '2026-12-26', 'partial')], '2026-12-27');
    expect(result).toHaveLength(365);
    expect(result[0].date).toBe('2025-12-28');
    expect(result[364]).toMatchObject({ date: '2026-12-27', completed: 1, total: 1, level: 4 });
    expect(result[363]).toMatchObject({ completed: 0, total: 1, level: 0 });
  });

  it('menghitung tingkat penyelesaian agregat dan hari tidak terjadwal', () => {
    const weekend = { ...base, id: 'b', schedule_days: [6, 7] };
    const result = buildHeatmap([base, weekend], [log('a', '2026-12-27')], '2026-12-27');
    expect(result[364]).toMatchObject({ completed: 1, total: 2, level: 2 });
    expect(result[363].total).toBe(2);
  });

  it('habit belum dibuat tidak menambah target hari sebelumnya', () => {
    const recent = { ...base, created_at: '2026-12-27T00:00:00+07:00' };
    expect(buildHeatmap([recent], [], '2026-12-27')[0].total).toBe(0);
  });

  it('ringkasan mengikuti filter dan pengaturan grace day', () => {
    const recent = { ...base, created_at: '2026-12-27T00:00:00+07:00' };
    expect(summarizeHabits([recent], [log('a', '2026-12-27')], 1, '2026-12-27')).toEqual({ currentStreak: 1, bestStreak: 1, consistency: 100 });
    expect(summarizeHabits([base], [], 0, '2026-12-27').consistency).toBe(0);
    expect(summarizeHabits([], [], 0, '2026-12-27')).toEqual({ currentStreak: 0, bestStreak: 0, consistency: 0 });
    const second = { ...base, id: 'b' };
    expect(summarizeHabits([base, second], [log('a', '2026-12-27')], 0, '2026-12-27').currentStreak).toBe(0);
    expect(summarizeHabits([base, second], [log('a', '2026-12-27'), log('b', '2026-12-27')], 0, '2026-12-27').currentStreak).toBe(1);
  });
});
