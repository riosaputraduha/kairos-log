/** Format ISODate (tanggal kalender, bukan instan) dengan locale tampilan. */
export function formatISODate(
  date: string,
  intlLocale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(intlLocale, options).format(new Date(`${date}T12:00:00`));
}

/** Senin (index 0) sampai Minggu (index 6), singkatan sesuai locale. */
export function weekdayShortLabels(intlLocale: string): string[] {
  const formatter = new Intl.DateTimeFormat(intlLocale, { weekday: 'short' });
  return Array.from({ length: 7 }, (_, index) => formatter.format(new Date(2024, 0, 1 + index, 12)));
}

/** Jam lokal perangkat saat ini sebagai "HH:MM". */
export function localTimeNow(): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(),
  );
}
