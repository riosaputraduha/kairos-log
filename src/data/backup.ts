import { db } from './db';
import type {
  AppSettings,
  Category,
  DailyReflection,
  Dream,
  Habit,
  HabitLog,
} from '../domain/types';

export interface KairosBackup {
  schema_version: 1;
  exported_at: string;
  categories: Category[];
  dreams: Dream[];
  habits: Habit[];
  habit_logs: HabitLog[];
  daily_reflections: DailyReflection[];
  app_settings: Array<{ key: string; value: unknown }> | AppSettings;
}

export async function exportAllData(): Promise<{ exportedAt: string; fileName: string }> {
  const [categories, dreams, habits, habit_logs, daily_reflections, app_settings] =
    await Promise.all([
      db.categories.toArray(),
      db.dreams.toArray(),
      db.habits.toArray(),
      db.habit_logs.toArray(),
      db.daily_reflections.toArray(),
      db.app_settings.toArray(),
    ]);

  const exportedAt = new Date().toISOString();
  const payload: KairosBackup = {
    schema_version: 1,
    exported_at: exportedAt,
    categories,
    dreams,
    habits,
    habit_logs,
    daily_reflections,
    app_settings,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const datePart = exportedAt.slice(0, 10);
  const fileName = `kairos-backup-${datePart}.json`;

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);

  await db.app_settings.put({ key: 'last_backup_at', value: exportedAt });
  return { exportedAt, fileName };
}

export async function importAllData(file: File): Promise<{
  habits: number;
  logs: number;
}> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<KairosBackup>;

  if (parsed.schema_version !== 1) {
    throw new Error('Versi schema backup tidak didukung (harus v1).');
  }

  const requiredArrays = [
    parsed.categories,
    parsed.dreams,
    parsed.habits,
    parsed.habit_logs,
    parsed.daily_reflections,
  ];
  if (requiredArrays.some((arr) => !Array.isArray(arr))) {
    throw new Error('Struktur file backup tidak lengkap.');
  }

  await db.transaction(
    'rw',
    [db.categories, db.dreams, db.habits, db.habit_logs, db.daily_reflections, db.app_settings],
    async () => {
      await db.categories.bulkPut(parsed.categories!);
      await db.dreams.bulkPut(parsed.dreams!);
      await db.habits.bulkPut(parsed.habits!);
      await db.habit_logs.bulkPut(parsed.habit_logs!);
      await db.daily_reflections.bulkPut(parsed.daily_reflections!);
      if (Array.isArray(parsed.app_settings)) {
        await db.app_settings.bulkPut(parsed.app_settings);
      }
    },
  );

  return {
    habits: parsed.habits!.length,
    logs: parsed.habit_logs!.length,
  };
}