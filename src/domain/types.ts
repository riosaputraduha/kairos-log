export type ISODate = `${number}-${number}-${number}`;
export type ISODateTime = string;

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  sort_order: number;
}

export type DreamStatus = 'active' | 'achieved' | 'paused';

export interface Dream {
  id: string;
  title: string;
  why_statement?: string;
  target_date?: ISODate;
  status: DreamStatus;
  created_at: ISODateTime;
}

export type HabitType = 'boolean' | 'count' | 'duration';
export type TimeRule = 'none' | 'before_time';

export interface Habit {
  id: string;
  category_id: string;
  dream_id?: string;
  title: string;
  tiny_version?: string;
  type: HabitType;
  target_value: number;
  target_max?: number;
  unit?: string;
  scheduled_time?: string;
  time_rule: TimeRule;
  checkin_offset: 0 | -1;
  schedule_days: number[];
  external_url?: string;
  is_archived: boolean;
  sort_order: number;
  created_at: ISODateTime;
}

export type HabitLogStatus = 'done' | 'minimum' | 'skipped' | 'partial';

export interface HabitLog {
  id: string;
  habit_id: string;
  log_date: ISODate;
  status: HabitLogStatus;
  actual_value: number;
  actual_time?: string;
  note?: string;
  completed_at: ISODateTime;
}

export interface DailyReflection {
  log_date: ISODate;
  mood?: number;
  gratitude?: string;
  spiritual_note?: string;
  tomorrow_focus?: string;
  updated_at: ISODateTime;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  grace_days_per_week: number;
  daily_motto: string;
  last_backup_at: string | null;
  schema_version: 1;
}

export interface HabitStats {
  currentStreak: number;
  bestStreak: number;
  consistency: number;
}

export type HabitLogInput = Omit<HabitLog, 'id' | 'completed_at'> & {
  completed_at?: ISODateTime;
};
