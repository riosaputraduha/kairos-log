import { diffDays, getWIBDate } from './dateUtils';

export const BACKUP_REMINDER_DAYS = 14;

export type BackupRecency =
  | { kind: 'never' }
  | { kind: 'today' }
  | { kind: 'daysAgo'; days: number };

/** Selisih hari kalender WIB sejak backup terakhir; null jika belum pernah / tidak valid. */
export function backupDaysAgo(
  lastBackupAt: string | null | undefined,
  now: Date = new Date(),
): number | null {
  if (!lastBackupAt) return null;
  const timestamp = Date.parse(lastBackupAt);
  if (!Number.isFinite(timestamp)) return null;
  return Math.max(0, diffDays(getWIBDate(new Date(timestamp)), getWIBDate(now)));
}

export function getBackupRecency(
  lastBackupAt: string | null | undefined,
  now: Date = new Date(),
): BackupRecency {
  const days = backupDaysAgo(lastBackupAt, now);
  if (days === null) return { kind: 'never' };
  return days === 0 ? { kind: 'today' } : { kind: 'daysAgo', days };
}

/** Pengingat muncul bila sudah ada habit dan belum pernah backup atau sudah >= 14 hari. */
export function needsBackupReminder(
  lastBackupAt: string | null | undefined,
  habitCount: number,
  now: Date = new Date(),
): boolean {
  if (habitCount < 1) return false;
  const days = backupDaysAgo(lastBackupAt, now);
  return days === null || days >= BACKUP_REMINDER_DAYS;
}
