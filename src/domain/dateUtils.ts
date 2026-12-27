import type { ISODate } from './types';

/** WIB adalah UTC+7 tanpa pergantian waktu musiman. */
export const WIB_TIME_ZONE = 'Asia/Jakarta';

const wibFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: WIB_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const wibOffsetMs = 7 * 60 * 60 * 1000;

/** Tanggal kalender WIB; jangan gunakan toISOString untuk log_date. */
export function getWIBDate(date: Date = new Date()): ISODate {
  const parts = wibFormatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}` as ISODate;
}

export function fromWIBTimestamp(timestamp: string): ISODate {
  const time = Date.parse(timestamp);
  if (!Number.isFinite(time)) throw new Error('Timestamp tidak valid');
  return getWIBDate(new Date(time + wibOffsetMs));
}

export function assertValidDate(date: string): asserts date is ISODate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Tanggal tidak valid: ${date}`);
  const [year, month, day] = date.split('-').map(Number);
  if (new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10) !== date) {
    throw new Error(`Tanggal tidak valid: ${date}`);
  }
}

export function addDays(date: ISODate, amount: number): ISODate {
  assertValidDate(date);
  if (!Number.isInteger(amount)) throw new Error('Jumlah hari harus bilangan bulat');
  const [year, month, day] = date.split('-').map(Number);
  return getWIBDate(new Date(Date.UTC(year, month - 1, day + amount, 12)));
}

export function diffDays(from: ISODate, to: ISODate): number {
  assertValidDate(from);
  assertValidDate(to);
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Senin = 1 sampai Minggu = 7. */
export function getISOWeekday(date: ISODate): number {
  assertValidDate(date);
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

export function startOfWIBDay(date: ISODate): Date {
  assertValidDate(date);
  return new Date(Date.parse(`${date}T00:00:00Z`) - wibOffsetMs);
}

export function resolveLogDate(checkinOffset: 0 | -1, today: ISODate = getWIBDate()): ISODate {
  assertValidDate(today);
  return checkinOffset === -1 ? addDays(today, -1) : today;
}

export function isScheduledOn(scheduleDays: readonly number[], date: ISODate): boolean {
  return scheduleDays.includes(getISOWeekday(date));
}
