import { describe, expect, it } from 'vitest';
import { addDays } from '../dateUtils';
import { calculateHabitStats, evaluateTarget } from '../stats';
import type { HabitLogStatus, ISODate } from '../types';

const start: ISODate = '2026-11-27';
const end: ISODate = '2027-01-25';
const habit = (schedule_days = [1, 2, 3, 4, 5, 6, 7]) => ({ schedule_days, created_at: '2026-11-27T00:00:00+07:00' });
const log = (log_date: ISODate, status: HabitLogStatus = 'done') => ({ log_date, status });
const doneDays = (days: number[], from: ISODate = start) => days.map((day) => log(addDays(from, day)));
const everyDay = Array.from({ length: 60 }, (_, day) => day);

describe('range target', () => {
  it('target_value cukup untuk done; target_max hanya bonus', () => {
    expect(evaluateTarget({ target_value: 60, target_max: 120 }, 59)).toEqual({ done: false, bonus: false });
    expect(evaluateTarget({ target_value: 60, target_max: 120 }, 60)).toEqual({ done: true, bonus: false });
    expect(evaluateTarget({ target_value: 60, target_max: 120 }, 120)).toEqual({ done: true, bonus: true });
    expect(evaluateTarget({ target_value: 60 }, 60)).toEqual({ done: true, bonus: false });
  });
});

describe('streak dan konsistensi 30 hari', () => {
  it('done dan minimum menjaga streak; 30 hari sukses = 100%', () => {
    const result = calculateHabitStats(habit(), [
      log(addDays(start, 1), 'minimum'),
      ...doneDays(everyDay.filter((day) => day !== 1)),
    ], 0, end);
    expect(result).toEqual({ currentStreak: 60, bestStreak: 60, consistency: 100 });
  });

  it('schedule_days mengecualikan hari tidak aktif dari streak dan konsistensi', () => {
    const result = calculateHabitStats(habit([1, 3, 5]), doneDays(everyDay), 0, end);
    expect(result.currentStreak).toBe(26);
    expect(result.consistency).toBe(100);
  });

  it('grace mengurangi penyebut konsistensi tanpa menambah streak', () => {
    const result = calculateHabitStats(habit(), [
      log(addDays(start, 0)), log(addDays(start, 1), 'skipped'),
      log(addDays(start, 2)), log(addDays(start, 3)),
    ], 1, '2026-11-30');
    expect(result.currentStreak).toBe(3);
    expect(result.bestStreak).toBe(3);
    expect(result.consistency).toBe(100);
    expect(calculateHabitStats(habit(), [
      ...doneDays(Array.from({ length: 29 }, (_, day) => day + 1), '2026-12-27'),
      log('2026-12-28', 'skipped'),
    ], 1, end).consistency).toBe(97);
  });
  it('30 hari: 21 sukses + 4 skipped dalam kuota + 5 bolong = 81%', () => {
    const windowStart = addDays(end, -29);
    const skipped = new Set([addDays(windowStart, 7), addDays(windowStart, 14), addDays(windowStart, 21), addDays(windowStart, 28)]);
    const successes = new Set(Array.from({ length: 30 }, (_, day) => day).filter((day) => !skipped.has(addDays(windowStart, day))).slice(0, 21));
    const logs = Array.from({ length: 30 }, (_, day) => day)
      .filter((day) => skipped.has(addDays(windowStart, day)) || successes.has(day))
      .map((day) => log(addDays(windowStart, day), skipped.has(addDays(windowStart, day)) ? 'skipped' : 'done'));
    const result = calculateHabitStats(habit(), logs, 1, end);
    expect(result.consistency).toBe(81);
  });

  it('kuota grace diperbarui pada hari Senin', () => {
    const result = calculateHabitStats(habit(), [
      log(addDays(start, 0)), log(addDays(start, 3), 'skipped'), log(addDays(start, 4), 'skipped'),
    ], 1, '2026-11-30');
    expect(result.currentStreak).toBe(0);
    expect(result.consistency).toBe(33);
  });

  it('skipped melebihi kuota dianggap bolong', () => {
    const result = calculateHabitStats(habit(), [
      log(addDays(start, 0), 'skipped'), log(addDays(start, 1), 'skipped'), log(addDays(start, 2), 'skipped'),
    ], 1, '2026-11-30');
    expect(result.currentStreak).toBe(0);
    expect(result.consistency).toBe(0);
  });

  it('hari bolong memutus streak tetapi best streak tetap terjaga', () => {
    const result = calculateHabitStats(habit(), doneDays(everyDay.filter((day) => day !== 30)), 0, end);
    expect(result.currentStreak).toBe(29);
    expect(result.bestStreak).toBe(30);
    expect(result.consistency).toBe(97);
  });

  it('created_at mengecualikan hari sebelum habit dibuat', () => {
    expect(calculateHabitStats(habit(), [], 0, '2026-12-26')).toEqual({
      currentStreak: 0, bestStreak: 0, consistency: 0,
    });
  });

  it('konsistensi mengabaikan histori lebih tua dari 30 hari', () => {
    expect(calculateHabitStats(habit(), doneDays(everyDay.filter((day) => day >= 30)), 0, end).consistency).toBe(100);
  });
});
