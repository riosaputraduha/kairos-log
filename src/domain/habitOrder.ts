import type { Habit } from './types';

/** Data lama/impor bisa belum memiliki `sort_order`; fallback ke created_at lalu id. */
export type SortableHabit = Pick<Habit, 'id' | 'created_at' | 'category_id' | 'is_archived'> & {
  sort_order?: number | null;
};

export interface HabitOrderChange {
  id: string;
  sort_order: number;
}

/** Nilai urutan yang valid untuk disimpan (bilangan bulat non-negatif). */
export function habitSortOrder(habit: Pick<SortableHabit, 'sort_order'>): number | null {
  const value = habit.sort_order;
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;
}

export function compareHabitsByOrder(a: SortableHabit, b: SortableHabit): number {
  const orderA = habitSortOrder(a);
  const orderB = habitSortOrder(b);
  if (orderA !== orderB) {
    if (orderA === null) return 1;
    if (orderB === null) return -1;
    return orderA < orderB ? -1 : 1;
  }
  const createdA = Date.parse(a.created_at);
  const createdB = Date.parse(b.created_at);
  if (Number.isFinite(createdA) && Number.isFinite(createdB) && createdA !== createdB) {
    return createdA - createdB;
  }
  const created = String(a.created_at).localeCompare(String(b.created_at));
  if (created !== 0) return created;
  return a.id.localeCompare(b.id);
}

/** Urutan global habit: sort_order ascending, fallback created_at, lalu id. */
export function sortHabitsByOrder<T extends SortableHabit>(habits: readonly T[]): T[] {
  return [...habits].sort(compareHabitsByOrder);
}

/** Nilai sort_order berikutnya yang tidak bertabrakan dengan data yang ada. */
export function nextHabitSortOrder(habits: readonly Pick<SortableHabit, 'sort_order'>[]): number {
  return habits.reduce((max, habit) => {
    const order = habitSortOrder(habit);
    return order === null ? max : Math.max(max, order + 1);
  }, 0);
}

/**
 * Rencanakan perpindahan satu habit naik (-1) atau turun (+1) di dalam
 * kelompok kategori + status arsipnya. Null jika sudah di ujung kelompok.
 * Mengembalikan seluruh perubahan kelompok saat nilai urutan duplikat/belum ada
 * agar perpindahan tetap terlihat setelah diurutkan ulang.
 */
export function planHabitMove(
  habits: readonly SortableHabit[],
  habitId: string,
  direction: -1 | 1,
): HabitOrderChange[] | null {
  const target = habits.find((habit) => habit.id === habitId);
  if (!target) return null;
  const group = sortHabitsByOrder(
    habits.filter((habit) => habit.category_id === target.category_id && habit.is_archived === target.is_archived),
  );
  const index = group.findIndex((habit) => habit.id === habitId);
  const neighborIndex = index + direction;
  if (index < 0 || neighborIndex < 0 || neighborIndex >= group.length) return null;

  const neighbor = group[neighborIndex];
  const currentOrder = habitSortOrder(target);
  const neighborOrder = habitSortOrder(neighbor);
  if (currentOrder !== null && neighborOrder !== null && currentOrder !== neighborOrder) {
    return [
      { id: target.id, sort_order: neighborOrder },
      { id: neighbor.id, sort_order: currentOrder },
    ];
  }

  const reordered = [...group];
  reordered[index] = neighbor;
  reordered[neighborIndex] = target;
  const orders = group.map(habitSortOrder).filter((value): value is number => value !== null);
  const base = orders.length > 0 ? Math.min(...orders) : 0;
  return reordered.map((habit, position) => ({ id: habit.id, sort_order: base + position }));
}
