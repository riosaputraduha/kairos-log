import { BookOpen, Brain, HeartPulse, Sparkles, type LucideIcon } from 'lucide-react';
import type { HabitRepository } from '../../data/repository';
import type { Locale } from '../../i18n/types';
import type { HabitType, TimeRule } from '../../domain/types';

type Translation = Record<Locale, string>;

/** Semua teks pack wajib punya 5 bahasa — tipe `Translation` memaksa itu saat compile. */
const T = (id: string, en: string, es: string, zh: string, hi: string): Translation => ({ id, en, es, zh, hi });

const PACKS = [
  {
    id: 'health', icon: HeartPulse, color: '#10b981', sort_order: 0,
    name: T('Kesehatan Dasar', 'Basic Health', 'Salud Básica', '基础健康', 'बुनियादी स्वास्थ्य'),
    desc: T('Tidur, gerak, dan air minum.', 'Sleep, movement, and water.', 'Sueño, movimiento y agua.', '睡眠、运动和饮水。', 'नींद, गतिविधि और पानी।'),
    habits: [
      { title: T('Minum 2 liter air', 'Drink 2 liters of water', 'Beber 2 litros de agua', '喝 2 升水', '2 लीटर पानी पिएँ'), type: 'count' as HabitType, target_value: 2, unit: T('liter', 'liter', 'litro', '升', 'लीटर') },
      { title: T('Jalan kaki 30 menit', 'Walk 30 minutes', 'Caminar 30 minutos', '步行 30 分钟', '30 मिनट पैदल चलें'), type: 'duration' as HabitType, target_value: 30, unit: T('menit', 'minutes', 'minutos', '分钟', 'मिनट') },
      { title: T('Tidur sebelum jam 11', 'Sleep before 11 PM', 'Dormir antes de las 23:00', '晚上 11 点前睡觉', 'रात 11 बजे से पहले सोएँ'), type: 'boolean' as HabitType, target_value: 1, scheduled_time: '23:00', time_rule: 'before_time' as TimeRule, tiny_version: T('Matikan layar 15 menit lebih awal', 'Screens off 15 minutes earlier', 'Apagar pantallas 15 minutos antes', '提前 15 分钟关屏幕', '15 मिनट पहले स्क्रीन बंद करें') },
    ],
  },
  {
    id: 'focus', icon: Brain, color: '#3b82f6', sort_order: 1,
    name: T('Fokus & Produktivitas', 'Focus & Productivity', 'Enfoque y Productividad', '专注与效率', 'फ़ोकस और उत्पादकता'),
    desc: T('Mulai hari dengan niat, tutup dengan evaluasi.', 'Start the day with intent, close with a review.', 'Empieza con intención y cierra con una revisión.', '带着目标开始一天，复盘结束一天。', 'इरादे से दिन शुरू करें, समीक्षा से समाप्त करें।'),
    habits: [
      { title: T('Rencanakan 3 prioritas hari ini', 'Plan 3 priorities for today', 'Planificar 3 prioridades de hoy', '规划今天的 3 个优先事项', 'आज की 3 प्राथमिकताएँ तय करें'), type: 'boolean' as HabitType, target_value: 1, scheduled_time: '08:00', schedule_days: [1, 2, 3, 4, 5] },
      { title: T('Deep work 60 menit', 'Deep work 60 minutes', 'Trabajo profundo 60 minutos', '深度工作 60 分钟', '60 मिनट गहन कार्य'), type: 'duration' as HabitType, target_value: 60, unit: T('menit', 'minutes', 'minutos', '分钟', 'मिनट'), schedule_days: [1, 2, 3, 4, 5] },
      { title: T('Evaluasi harian singkat', 'Short daily review', 'Revisión diaria breve', '简短每日复盘', 'संक्षिप्त दैनिक समीक्षा'), type: 'boolean' as HabitType, target_value: 1, scheduled_time: '21:00', schedule_days: [1, 2, 3, 4, 5] },
    ],
  },
  {
    id: 'spiritual', icon: Sparkles, color: '#a855f7', sort_order: 2,
    name: T('Spiritual', 'Spiritual', 'Espiritual', '心灵修行', 'आध्यात्मिक'),
    desc: T('Hening, syukur, dan refleksi.', 'Stillness, gratitude, and reflection.', 'Quietud, gratitud y reflexión.', '静心、感恩与反思。', 'शांति, कृतज्ञता और चिंतन।'),
    habits: [
      { title: T('Waktu hening 10 menit', '10 minutes of quiet time', '10 minutos de silencio', '10 分钟静心时间', '10 मिनट शांत समय'), type: 'duration' as HabitType, target_value: 10, unit: T('menit', 'minutes', 'minutos', '分钟', 'मिनट'), scheduled_time: '06:00' },
      { title: T('Baca renungan harian', 'Read daily reflection', 'Leer reflexión diaria', '阅读每日灵修', 'दैनिक चिंतन पढ़ें'), type: 'boolean' as HabitType, target_value: 1, scheduled_time: '06:30' },
      { title: T('Tulis 3 hal yang disyukuri', 'Write 3 things you are grateful for', 'Escribir 3 cosas por las que agradeces', '写下 3 件感恩的事', '3 आभार की बातें लिखें'), type: 'boolean' as HabitType, target_value: 1, scheduled_time: '21:30' },
    ],
  },
  {
    id: 'learning', icon: BookOpen, color: '#f59e0b', sort_order: 3,
    name: T('Belajar', 'Learning', 'Aprendizaje', '学习', 'सीखना'),
    desc: T('Sedikit setiap hari, bukan sekaligus.', 'A little every day, not all at once.', 'Un poco cada día, no todo de golpe.', '每天一点，不必一次学完。', 'रोज़ थोड़ा, एक बार में सब नहीं।'),
    habits: [
      { title: T('Baca 10 halaman', 'Read 10 pages', 'Leer 10 páginas', '阅读 10 页', '10 पृष्ठ पढ़ें'), type: 'count' as HabitType, target_value: 10, unit: T('halaman', 'pages', 'páginas', '页', 'पृष्ठ') },
      { title: T('Dengarkan podcast 15 menit', 'Listen to a 15-minute podcast', 'Escuchar un pódcast de 15 minutos', '听 15 分钟播客', '15 मिनट का पॉडकास्ट सुनें'), type: 'duration' as HabitType, target_value: 15, unit: T('menit', 'minutes', 'minutos', '分钟', 'मिनट') },
      { title: T('Tulis catatan belajar', 'Write learning notes', 'Escribir notas de aprendizaje', '写下学习笔记', 'सीखने के नोट्स लिखें'), type: 'boolean' as HabitType, target_value: 1 },
    ],
  },
] as const;

const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];

export interface ResolvedStarterHabit {
  title: string;
  minimum_version?: string;
  type: HabitType;
  target: number;
  unit?: string;
  scheduled_time?: string;
  time_rule: TimeRule;
  checkin_offset: 0 | -1;
  active_days: number[];
  order: number;
}

export interface StarterPack {
  id: string;
  icon: LucideIcon;
  name: string;
  description: string;
  category: { name: string; color: string; icon: string; sort_order: number };
  habits: ResolvedStarterHabit[];
}

/** Daftar starter pack dengan teks sudah diterjemahkan untuk `locale` aktif. */
export function getStarterPacks(locale: Locale): StarterPack[] {
  return PACKS.map((pack) => ({
    id: pack.id,
    icon: pack.icon,
    name: pack.name[locale],
    description: pack.desc[locale],
    category: { name: pack.name[locale], color: pack.color, icon: pack.id, sort_order: pack.sort_order },
    habits: pack.habits.map((habit, index) => ({
      title: habit.title[locale],
      minimum_version: 'tiny_version' in habit ? habit.tiny_version[locale] : undefined,
      type: habit.type,
      target: habit.target_value,
      unit: 'unit' in habit ? habit.unit[locale] : undefined,
      scheduled_time: 'scheduled_time' in habit ? habit.scheduled_time : undefined,
      time_rule: 'time_rule' in habit ? habit.time_rule : 'none',
      checkin_offset: 0,
      active_days: 'schedule_days' in habit ? [...habit.schedule_days] : [...ALL_DAYS],
      order: index,
    })),
  }));
}

export interface ApplyResult {
  categoryId: string;
  createdCategory: boolean;
  createdHabits: number;
  skippedHabits: number;
}

/** Terapkan pack secara idempoten: kategori dicocokkan lewat nama (case-insensitive), habit lewat judul di kategori itu. */
export async function applyStarterPack(repository: HabitRepository, pack: StarterPack): Promise<ApplyResult> {
  const key = (value: string) => value.trim().toLowerCase();
  const categories = await repository.listCategories();
  let category = categories.find((item) => key(item.name) === key(pack.category.name));
  const createdCategory = !category;
  if (!category) {
    const nextSort = categories.reduce((max, item) => Math.max(max, item.sort_order + 1), Math.max(0, pack.category.sort_order));
    category = await repository.saveCategory({ ...pack.category, sort_order: nextSort });
  }
  const existing = (await repository.listHabits()).filter((habit) => habit.category_id === category!.id);
  const titles = new Set(existing.map((habit) => key(habit.title)));
  let nextOrder = existing.reduce((max, habit) => Math.max(max, habit.sort_order + 1), 0);
  let createdHabits = 0;
  for (const habit of pack.habits) {
    if (titles.has(key(habit.title))) continue;
    await repository.saveHabit({
      category_id: category.id,
      title: habit.title,
      tiny_version: habit.minimum_version,
      type: habit.type,
      target_value: habit.target,
      unit: habit.unit,
      scheduled_time: habit.scheduled_time,
      time_rule: habit.time_rule,
      checkin_offset: habit.checkin_offset,
      schedule_days: habit.active_days,
      is_archived: false,
      sort_order: nextOrder,
    });
    nextOrder += 1;
    createdHabits += 1;
  }
  return { categoryId: category.id, createdCategory, createdHabits, skippedHabits: pack.habits.length - createdHabits };
}
