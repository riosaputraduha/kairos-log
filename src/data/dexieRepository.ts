import { getWIBDate, assertValidDate } from '../domain/dateUtils';
import { sortHabitsByOrder, type HabitOrderChange } from '../domain/habitOrder';
import { evaluateTarget } from '../domain/stats';
import type { AppSettings, Category, DailyReflection, Dream, Habit, HabitLog, HabitLogInput, ISODate } from '../domain/types';
import { KairosDatabase, db } from './db';
import type { CategoryInput, DreamInput, HabitInput, HabitRepository } from './repository';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  grace_days_per_week: 1,
  daily_motto: 'Setia dalam perkara kecil',
  last_backup_at: null,
  schema_version: 1,
};

const timestamp = () => new Date().toISOString();
const id = () => crypto.randomUUID();

export class DexieHabitRepository implements HabitRepository {
  constructor(private readonly database: KairosDatabase = db) {}

  listCategories(): Promise<Category[]> {
    return this.database.categories.orderBy('sort_order').toArray();
  }

  async saveCategory(input: CategoryInput, existingId?: string): Promise<Category> {
    if (!input.name.trim()) throw new Error('Nama kategori wajib diisi');
    if (!/^#[0-9a-f]{6}$/i.test(input.color)) throw new Error('Warna harus berupa kode hex');
    if (!Number.isInteger(input.sort_order) || input.sort_order < 0) throw new Error('Urutan harus bilangan bulat non-negatif');
    const category = { ...input, id: existingId ?? id() };
    await this.database.categories.put(category);
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    await this.database.transaction('rw', [this.database.categories, this.database.habits], async () => {
      if (await this.database.habits.where('category_id').equals(id).count()) throw new Error('Kategori masih dipakai habit. Pindahkan atau arsipkan habit terlebih dahulu.');
      await this.database.categories.delete(id);
    });
  }

  listDreams(): Promise<Dream[]> {
    return this.database.dreams.toArray();
  }

  async saveDream(input: DreamInput, existingId?: string): Promise<Dream> {
    if (!input.title.trim()) throw new Error('Judul impian wajib diisi');
    if (input.target_date) assertValidDate(input.target_date);
    const created_at = existingId ? (await this.database.dreams.get(existingId))?.created_at ?? timestamp() : timestamp();
    const dream = { ...input, id: existingId ?? id(), created_at };
    await this.database.dreams.put(dream);
    return dream;
  }

  async deleteDream(id: string): Promise<void> {
    await this.database.transaction('rw', [this.database.dreams, this.database.habits], async () => {
      await this.database.habits.where('dream_id').equals(id).modify({ dream_id: undefined });
      await this.database.dreams.delete(id);
    });
  }

  async listHabits(): Promise<Habit[]> {
    const habits = await this.database.habits.toArray();
    return sortHabitsByOrder(habits);
  }

  async updateHabitOrder(changes: readonly HabitOrderChange[]): Promise<void> {
    for (const change of changes) {
      if (!Number.isInteger(change.sort_order) || change.sort_order < 0) throw new Error('Urutan harus bilangan bulat non-negatif');
    }
    await this.database.transaction('rw', this.database.habits, async () => {
      for (const change of changes) {
        await this.database.habits.update(change.id, { sort_order: change.sort_order });
      }
    });
  }

  async saveHabit(input: HabitInput, existingId?: string): Promise<Habit> {
    if (!input.title.trim() || !input.category_id) throw new Error('Judul dan kategori wajib diisi');
    if (input.target_value > Number.MAX_SAFE_INTEGER || (input.target_max !== undefined && (!Number.isFinite(input.target_max) || input.target_max > Number.MAX_SAFE_INTEGER))) throw new Error('Target tidak valid');
    if (input.scheduled_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.scheduled_time)) throw new Error('Jam jadwal tidak valid');
    if (input.external_url && !/^https?:\/\//i.test(input.external_url)) throw new Error('Tautan harus diawali http:// atau https://');
    if (!(await this.database.categories.get(input.category_id))) throw new Error('Kategori tidak ditemukan');
    if (input.dream_id && !(await this.database.dreams.get(input.dream_id))) throw new Error('Impian tidak ditemukan');
    if (input.type === 'boolean' && input.target_value !== 1) throw new Error('Target boolean harus 1');
    if (input.target_value <= 0 || !Number.isFinite(input.target_value)) throw new Error('Target harus lebih dari nol');
    if (input.target_max !== undefined && input.target_max < input.target_value) throw new Error('Target maksimum tidak boleh lebih kecil');
    if (input.schedule_days.length === 0) throw new Error('Pilih minimal satu hari aktif');
    if (!Number.isInteger(input.sort_order) || input.sort_order < 0) throw new Error('Urutan harus bilangan bulat non-negatif');
    if (new Set(input.schedule_days).size !== input.schedule_days.length) throw new Error('Hari jadwal tidak boleh duplikat');
    const created_at = existingId ? (await this.database.habits.get(existingId))?.created_at ?? timestamp() : timestamp();
    const habit = { ...input, id: existingId ?? id(), created_at };
    await this.database.habits.put(habit);
    return habit;
  }

  deleteHabit(id: string): Promise<void> {
    return this.database.transaction('rw', [this.database.habits, this.database.habit_logs], async () => {
      await this.database.habit_logs.where('habit_id').equals(id).delete();
      await this.database.habits.delete(id);
    });
  }

  listLogs(habitId?: string, from?: ISODate, to?: ISODate): Promise<HabitLog[]> {
    if (from) assertValidDate(from);
    if (to) assertValidDate(to);
    if (habitId) return this.database.habit_logs.where('habit_id').equals(habitId).filter((log) => (!from || log.log_date >= from) && (!to || log.log_date <= to)).toArray();
    if (from && to) return this.database.habit_logs.where('log_date').between(from, to, true, true).toArray();
    return this.database.habit_logs.toArray();
  }

  async upsertLog(input: HabitLogInput): Promise<HabitLog> {
    assertValidDate(input.log_date);
    const habit = await this.database.habits.get(input.habit_id);
    if (!habit) throw new Error('Habit tidak ditemukan');
    if (input.actual_value < 0 || !Number.isFinite(input.actual_value)) throw new Error('Realisasi tidak valid');
    if (habit.target_max !== undefined && input.actual_value > habit.target_max) throw new Error('Realisasi melebihi target maksimum');
    const target = evaluateTarget(habit, input.actual_value);
    if (target.done && input.status !== 'done') throw new Error('Realisasi target harus berstatus done');
    if (!target.done && input.status === 'done') throw new Error('Status done memerlukan target tercapai');
    const existing = await this.database.habit_logs.where('[habit_id+log_date]').equals([input.habit_id, input.log_date]).first();
    const log: HabitLog = {
      ...input,
      id: existing?.id ?? id(),
      completed_at: input.completed_at ?? timestamp(),
    };
    await this.database.habit_logs.put(log);
    return log;
  }

  async deleteLog(habitId: string, logDate: ISODate): Promise<void> {
    await this.database.habit_logs.where('[habit_id+log_date]').equals([habitId, logDate]).delete();
  }

  getReflection(logDate: ISODate): Promise<DailyReflection | undefined> {
    assertValidDate(logDate);
    return this.database.daily_reflections.get(logDate);
  }

  listReflections(from?: ISODate, to?: ISODate): Promise<DailyReflection[]> {
    if (from) assertValidDate(from);
    if (to) assertValidDate(to);
    if (from && to) return this.database.daily_reflections.where('log_date').between(from, to, true, true).reverse().toArray();
    return this.database.daily_reflections.reverse().toArray();
  }

  async saveReflection(reflection: Omit<DailyReflection, 'updated_at'>): Promise<DailyReflection> {
    assertValidDate(reflection.log_date);
    if (reflection.mood !== undefined && (!Number.isInteger(reflection.mood) || reflection.mood < 1 || reflection.mood > 5)) throw new Error('Mood harus berupa 1–5');
    const saved = { ...reflection, updated_at: timestamp() };
    await this.database.daily_reflections.put(saved);
    return saved;
  }

  async getSettings(): Promise<AppSettings> {
    const rows = await this.database.app_settings.toArray();
    return rows.reduce<AppSettings>((settings, row) => ({ ...settings, [row.key]: row.value }), { ...DEFAULT_SETTINGS });
  }

  async saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
    if (settings.grace_days_per_week !== undefined && (!Number.isInteger(settings.grace_days_per_week) || settings.grace_days_per_week < 0 || settings.grace_days_per_week > 7)) throw new Error('Grace days harus 0–7');
    if (settings.theme !== undefined && settings.theme !== 'dark' && settings.theme !== 'light') throw new Error('Tema tidak valid');
    await this.database.app_settings.bulkPut(Object.entries(settings).map(([key, value]) => ({ key, value })));
    return this.getSettings();
  }
}

export const habitRepository = new DexieHabitRepository();
