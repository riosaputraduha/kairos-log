import { describe, expect, it } from 'vitest';
import { addDays } from '../dateUtils';
import {
  calculateLongestStreak,
  calculateWeeklyConsistency,
  calculateWeeklySummary,
  findMostMissedHabit,
  MOST_MISSED_WINDOW_DAYS,
  WEEKLY_WINDOW_DAYS,
} from '../weeklyStats';
import type { Habit, HabitLog, ISODate } from '../types';

// 2026-03-15 adalah hari Minggu (WIB); jendela 7 hari = 2026-03-09 (Senin) s.d. 2026-03-15.
const today: ISODate = '2026-03-15';
const windowStart: ISODate = '2026-03-09';
const LAMA = '2026-01-01T00:00:00+07:00';

const makeHabit = (id: string, overrides: Partial<Habit> = {}): Habit => ({
  id,
  category_id: 'cat-a',
  title: id.toUpperCase(),
  type: 'boolean',
  target_value: 1,
  time_rule: 'none',
  checkin_offset: 0,
  schedule_days: [1, 2, 3, 4, 5, 6, 7],
  is_archived: false,
  sort_order: 0,
  created_at: LAMA,
  ...overrides,
});

const log = (habit_id: string, log_date: ISODate, status: HabitLog['status'] = 'done'): HabitLog => ({
  id: `${habit_id}-${log_date}`,
  habit_id,
  log_date,
  status,
  actual_value: 1,
  completed_at: `${log_date}T12:00:00+07:00`,
});

describe('calculateWeeklyConsistency', () => {
  it('menghitung hari done/minimum dibagi total target 7 hari terakhir', () => {
    const a = makeHabit('a');
    const b = makeHabit('b', { schedule_days: [1, 3, 5] });
    const logs = [
      log('a', windowStart, 'done'),
      log('a', addDays(windowStart, 1), 'minimum'),
      log('a', addDays(windowStart, 2), 'done'),
      log('a', addDays(windowStart, 3), 'partial'),
      log('a', addDays(windowStart, 4), 'skipped'),
      log('a', addDays(windowStart, -1), 'done'),
      log('b', windowStart, 'done'),
      log('b', addDays(windowStart, 2), 'done'),
    ];
    expect(calculateWeeklyConsistency([a, b], logs, today)).toEqual({ completed: 5, total: 10, percentage: 50 });
    expect(calculateWeeklyConsistency([a], logs, today)).toEqual({ completed: 3, total: 7, percentage: 43 });
  });

  it('mengabaikan habit terarsip, hari tidak terjadwal, dan hari sebelum habit dibuat', () => {
    const archived = makeHabit('archived', { is_archived: true });
    const weekend = makeHabit('weekend', { schedule_days: [6, 7] });
    const fresh = makeHabit('fresh', { created_at: '2026-03-13T10:00:00+07:00' });
    const logs = [
      log('archived', windowStart),
      log('weekend', '2026-03-14'),
      log('weekend', '2026-03-08'),
      log('weekend', '2026-03-07'),
      log('fresh', '2026-03-12'),
      log('fresh', '2026-03-14'),
    ];
    expect(calculateWeeklyConsistency([archived, weekend, fresh], logs, today)).toEqual({
      completed: 2,
      total: 5,
      percentage: 40,
    });
  });

  it('mengembalikan 0 tanpa target dalam 7 hari terakhir', () => {
    const fresh = makeHabit('fresh', { created_at: '2026-03-15T08:00:00+07:00', schedule_days: [1] });
    expect(calculateWeeklyConsistency([fresh], [log('fresh', today)], today)).toEqual({
      completed: 0,
      total: 0,
      percentage: 0,
    });
    expect(calculateWeeklyConsistency([], [], today)).toEqual({ completed: 0, total: 0, percentage: 0 });
  });

  it('membulatkan persentase ke bilangan bulat terdekat', () => {
    const a = makeHabit('a');
    const b = makeHabit('b');
    const logs = [log('a', today), log('b', today)];
    // 2 dari 14 target = 14,29% -> 14; 1 dari 3 target = 33,33% -> 33
    expect(calculateWeeklyConsistency([a, b], logs, today).percentage).toBe(14);
    expect(calculateWeeklyConsistency([makeHabit('c', { created_at: '2026-03-13T10:00:00+07:00' })], [log('c', '2026-03-13')], today)).toEqual({
      completed: 1,
      total: 3,
      percentage: 33,
    });
  });
});

describe('calculateLongestStreak', () => {
  it('mengambil streak terpanjang dari seluruh habit aktif', () => {
    const a = makeHabit('a');
    const b = makeHabit('b');
    const archived = makeHabit('archived', { is_archived: true });
    const logs = [
      ...Array.from({ length: 5 }, (_, offset) => log('a', addDays('2026-03-01', offset))),
      ...Array.from({ length: 3 }, (_, offset) => log('b', addDays('2026-03-07', offset))),
      ...Array.from({ length: 10 }, (_, offset) => log('archived', addDays('2026-03-01', offset))),
    ];
    expect(calculateLongestStreak([a, b, archived], logs, 0, today)).toBe(5);
    expect(calculateLongestStreak([archived], logs, 0, today)).toBe(0);
    expect(calculateLongestStreak([], [], 0, today)).toBe(0);
  });

  it('menghormati kuota grace day mingguan', () => {
    // Pekan Senin 2026-03-02 s.d. Minggu 2026-03-08: done 3/2–3/4 dan 3/6–3/8, skipped 3/5.
    const days = ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07', '2026-03-08'] as ISODate[];
    const logs = days.map((date, index) => log('a', date, index === 3 ? 'skipped' : 'done'));
    expect(calculateLongestStreak([makeHabit('a')], logs, 1, today)).toBe(6);
    expect(calculateLongestStreak([makeHabit('a')], logs, 0, today)).toBe(3);
  });
});

describe('findMostMissedHabit', () => {
  it('menghitung skipped, partial, dan hari tanpa log dalam 30 hari terakhir', () => {
    const a = makeHabit('a', { title: 'Olahraga' });
    const logs: HabitLog[] = [];
    // 2026-02-14 .. 2026-03-05 = 20 hari done
    for (let offset = 0; offset < 20; offset++) logs.push(log('a', addDays('2026-02-14', offset)));
    logs.push(log('a', '2026-03-06', 'minimum'), log('a', '2026-03-07', 'minimum'));
    logs.push(log('a', '2026-03-08', 'skipped'), log('a', '2026-03-09', 'skipped'), log('a', '2026-03-10', 'skipped'));
    logs.push(log('a', '2026-03-11', 'partial'), log('a', '2026-03-12', 'partial'));
    logs.push(log('a', '2026-02-13', 'done'));
    expect(findMostMissedHabit([a], logs, today)).toEqual({
      habitId: 'a',
      title: 'Olahraga',
      missedCount: 8,
      scheduledCount: 30,
      windowDays: MOST_MISSED_WINDOW_DAYS,
    });
  });

  it('mengikuti jadwal dan tanggal mulai habit', () => {
    const a = makeHabit('a', { schedule_days: [1, 3, 5], created_at: '2026-03-09T08:00:00+07:00' });
    expect(findMostMissedHabit([a], [log('a', '2026-03-09')], today)).toMatchObject({
      missedCount: 2,
      scheduledCount: 3,
      windowDays: 30,
    });
    expect(findMostMissedHabit([a], [log('a', '2026-03-09'), log('a', '2026-03-11'), log('a', '2026-03-13')], today)).toBeNull();
  });

  it('mengembalikan null bila tidak ada yang terlewat atau hanya habit terarsip', () => {
    const doneToday = makeHabit('fresh', { created_at: '2026-03-15T08:00:00+07:00' });
    expect(findMostMissedHabit([doneToday], [log('fresh', today)], today)).toBeNull();
    expect(findMostMissedHabit([], [], today)).toBeNull();
    const archived = makeHabit('archived', { is_archived: true });
    expect(findMostMissedHabit([archived, doneToday], [log('fresh', today)], today)).toBeNull();
  });

  it('memilih yang terbanyak terlewat; seri dimenangkan urutan habit', () => {
    const a = makeHabit('a', { sort_order: 2 });
    const z = makeHabit('z', { sort_order: 0 });
    const logs = [log('a', '2026-03-14'), log('a', '2026-03-15'), log('z', '2026-03-13'), log('z', '2026-03-14')];
    expect(findMostMissedHabit([a, z], logs, today)).toMatchObject({ habitId: 'z', missedCount: 28 });
    expect(findMostMissedHabit([z, a], logs, today)).toMatchObject({ habitId: 'z', missedCount: 28 });

    const first = makeHabit('first', { sort_order: 0 });
    const second = makeHabit('second', { sort_order: 1 });
    expect(findMostMissedHabit([first, second], [], today)?.habitId).toBe('first');
  });

  it('mendukung jendela hari kustom dan menolak jendela tidak valid', () => {
    const a = makeHabit('a');
    const logs = ['2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12'].map((date) => log('a', date as ISODate));
    expect(findMostMissedHabit([a], logs, today, WEEKLY_WINDOW_DAYS)).toMatchObject({
      missedCount: 3,
      scheduledCount: 7,
      windowDays: 7,
    });
    expect(() => findMostMissedHabit([a], [], today, 0)).toThrow('Jendela hari');
    expect(() => findMostMissedHabit([a], [], today, 1.5)).toThrow('Jendela hari');
    expect(() => findMostMissedHabit([a], [], today, -5)).toThrow('Jendela hari');
  });
});

describe('calculateWeeklySummary', () => {
  it('menggabungkan konsistensi, streak terpanjang, dan habit paling terlewat', () => {
    const active = makeHabit('a', { title: 'Baca' });
    const archived = makeHabit('archived', { is_archived: true });
    const logs = [
      ...Array.from({ length: 5 }, (_, offset) => log('a', addDays('2026-03-09', offset))),
      ...Array.from({ length: 10 }, (_, offset) => log('archived', addDays('2026-03-01', offset))),
    ];
    expect(calculateWeeklySummary([active, archived], logs, 1, today)).toEqual({
      consistency: { completed: 5, total: 7, percentage: 71 },
      longestStreak: 5,
      mostMissed: { habitId: 'a', title: 'Baca', missedCount: 25, scheduledCount: 30, windowDays: 30 },
    });
  });

  it('mengembalikan ringkasan kosong tanpa habit aktif', () => {
    expect(calculateWeeklySummary([], [], 1, today)).toEqual({
      consistency: { completed: 0, total: 0, percentage: 0 },
      longestStreak: 0,
      mostMissed: null,
    });
  });
});
