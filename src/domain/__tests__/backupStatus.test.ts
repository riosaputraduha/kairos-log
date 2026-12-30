import { describe, expect, it } from 'vitest';
import { BACKUP_REMINDER_DAYS, backupDaysAgo, getBackupRecency, needsBackupReminder } from '../backupStatus';

const now = new Date('2026-03-15T10:00:00+07:00');

describe('backupDaysAgo', () => {
  it('mengembalikan null untuk timestamp kosong atau tidak valid', () => {
    expect(backupDaysAgo(null, now)).toBeNull();
    expect(backupDaysAgo(undefined, now)).toBeNull();
    expect(backupDaysAgo('', now)).toBeNull();
    expect(backupDaysAgo('bukan-tanggal', now)).toBeNull();
  });

  it('menghitung selisih hari kalender WIB, bukan UTC', () => {
    // 2026-03-14T18:00:00Z = 2026-03-15 01:00 WIB -> hari yang sama dengan now.
    expect(backupDaysAgo('2026-03-14T18:00:00Z', now)).toBe(0);
    expect(backupDaysAgo('2026-03-15T01:00:00+07:00', new Date('2026-03-15T23:59:00+07:00'))).toBe(0);
    expect(backupDaysAgo('2026-03-14T23:50:00+07:00', new Date('2026-03-15T00:10:00+07:00'))).toBe(1);
    expect(backupDaysAgo('2026-03-01T08:00:00+07:00', new Date('2026-03-15T08:00:00+07:00'))).toBe(14);
  });

  it('membatasi timestamp di masa depan menjadi 0', () => {
    expect(backupDaysAgo('2026-03-20T08:00:00+07:00', now)).toBe(0);
  });
});

describe('getBackupRecency', () => {
  it('membedakan belum pernah, hari ini, dan beberapa hari lalu', () => {
    expect(getBackupRecency(null, now)).toEqual({ kind: 'never' });
    expect(getBackupRecency('tidak-valid', now)).toEqual({ kind: 'never' });
    expect(getBackupRecency('2026-03-15T02:00:00+07:00', now)).toEqual({ kind: 'today' });
    expect(getBackupRecency('2026-03-10T02:00:00+07:00', now)).toEqual({ kind: 'daysAgo', days: 5 });
  });
});

describe('needsBackupReminder', () => {
  it('tidak muncul bila belum ada habit', () => {
    expect(needsBackupReminder(null, 0, now)).toBe(false);
    expect(needsBackupReminder('2026-01-01T08:00:00+07:00', 0, now)).toBe(false);
  });

  it('muncul bila ada habit dan belum pernah backup atau timestamp tidak valid', () => {
    expect(needsBackupReminder(null, 1, now)).toBe(true);
    expect(needsBackupReminder(undefined, 3, now)).toBe(true);
    expect(needsBackupReminder('rusak', 1, now)).toBe(true);
  });

  it('mulai muncul tepat pada hari ke-14 sejak backup terakhir', () => {
    const thirteenDaysAgo = new Date(now.getTime() - 13 * 86_400_000).toISOString();
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 86_400_000).toISOString();
    expect(BACKUP_REMINDER_DAYS).toBe(14);
    expect(needsBackupReminder(thirteenDaysAgo, 2, now)).toBe(false);
    expect(needsBackupReminder(fourteenDaysAgo, 2, now)).toBe(true);
    expect(needsBackupReminder('2026-03-15T02:00:00+07:00', 2, now)).toBe(false);
  });
});
