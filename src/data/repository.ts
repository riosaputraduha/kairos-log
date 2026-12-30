import type { HabitOrderChange } from '../domain/habitOrder';
import type {
  AppSettings, Category, DailyReflection, Dream, Habit, HabitLog, HabitLogInput, ISODate,
} from '../domain/types';

export type CategoryInput = Omit<Category, 'id'>;
export type DreamInput = Omit<Dream, 'id' | 'created_at'>;
export type HabitInput = Omit<Habit, 'id' | 'created_at'>;

export interface HabitRepository {
  listCategories(): Promise<Category[]>;
  saveCategory(input: CategoryInput, id?: string): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  listDreams(): Promise<Dream[]>;
  saveDream(input: DreamInput, id?: string): Promise<Dream>;
  deleteDream(id: string): Promise<void>;
  listHabits(): Promise<Habit[]>;
  saveHabit(input: HabitInput, id?: string): Promise<Habit>;
  updateHabitOrder(changes: readonly HabitOrderChange[]): Promise<void>;
  deleteHabit(id: string): Promise<void>;
  listLogs(habitId?: string, from?: ISODate, to?: ISODate): Promise<HabitLog[]>;
  upsertLog(input: HabitLogInput): Promise<HabitLog>;
  deleteLog(habitId: string, logDate: ISODate): Promise<void>;
  getReflection(logDate: ISODate): Promise<DailyReflection | undefined>;
  listReflections(from?: ISODate, to?: ISODate): Promise<DailyReflection[]>;
  saveReflection(reflection: Omit<DailyReflection, 'updated_at'>): Promise<DailyReflection>;
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: Partial<AppSettings>): Promise<AppSettings>;
}
