import { describe, expect, it } from 'vitest';
import { addDays, assertValidDate, diffDays, getISOWeekday, getWIBDate, isScheduledOn, resolveLogDate } from '../dateUtils';

describe('tanggal WIB', () => {
  it('tetap tanggal kemarin pada 00:30 WIB', () => {
    expect(getWIBDate(new Date('2026-12-26T17:30:00Z'))).toBe('2026-12-27');
    expect(getWIBDate(new Date('2026-12-27T16:59:59Z'))).toBe('2026-12-27');
    expect(getWIBDate(new Date('2026-12-27T17:00:00Z'))).toBe('2026-12-28');
  });

  it('lintas tengah malam UTC tidak menggeser tanggal WIB', () => {
    const midnightWib = new Date('2026-12-27T17:00:00Z');
    expect(midnightWib.toISOString().slice(0, 10)).toBe('2026-12-27');
    expect(getWIBDate(midnightWib)).toBe('2026-12-28');
  });

  it('menangani pergantian bulan dan tahun', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(diffDays('2026-12-27', '2027-01-01')).toBe(5);
  });

  it('menolak tanggal kalender palsu', () => {
    expect(() => assertValidDate('2026-02-30')).toThrow();
    expect(() => assertValidDate('27-12-2026')).toThrow();
  });

  it('menggunakan hari ISO Senin sampai Minggu', () => {
    expect(getISOWeekday('2026-12-27')).toBe(7);
    expect(getISOWeekday('2026-12-28')).toBe(1);
    expect(isScheduledOn([1], '2026-12-28')).toBe(true);
    expect(isScheduledOn([7], '2026-12-28')).toBe(false);
  });
});

describe('checkin_offset -1', () => {
  it('check-in pagi mencatat kemarin, bukan hari ini', () => {
    expect(resolveLogDate(-1, '2026-12-27')).toBe('2026-12-26');
    expect(resolveLogDate(0, '2026-12-27')).toBe('2026-12-27');
  });

  it('tetap kemarin saat pergantian tahun', () => {
    expect(resolveLogDate(-1, '2027-01-01')).toBe('2026-12-31');
  });
});
