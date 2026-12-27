import Dexie, { type EntityTable } from 'dexie';
import type { Category, DailyReflection, Dream, Habit, HabitLog } from '../domain/types';

export class KairosDatabase extends Dexie {
  categories!: EntityTable<Category, 'id'>;
  dreams!: EntityTable<Dream, 'id'>;
  habits!: EntityTable<Habit, 'id'>;
  habit_logs!: EntityTable<HabitLog, 'id'>;
  daily_reflections!: EntityTable<DailyReflection, 'log_date'>;
  app_settings!: EntityTable<{ key: string; value: unknown }, 'key'>;

  constructor(name = 'kairos') {
    super(name);
    this.version(1).stores({
      categories: 'id, sort_order',
      dreams: 'id, status, created_at',
      habits: 'id, category_id, dream_id, is_archived, sort_order',
      habit_logs: 'id, &[habit_id+log_date], habit_id, log_date, status',
      daily_reflections: 'log_date',
      app_settings: 'key',
    });
  }
}

export const db = new KairosDatabase();
