import { describe, expect, it } from 'vitest';
import {
  compareHabitsByOrder,
  habitSortOrder,
  nextHabitSortOrder,
  planHabitMove,
  sortHabitsByOrder,
  type HabitOrderChange,
  type SortableHabit,
} from '../habitOrder';

const habit = (
  id: string,
  sort_order: number | null | undefined,
  created_at = '2026-01-01T00:00:00+07:00',
  extra: Partial<SortableHabit> = {},
): SortableHabit => ({
  id,
  created_at,
  category_id: 'cat-a',
  is_archived: false,
  sort_order,
  ...extra,
});

const applyChanges = (habits: SortableHabit[], changes: HabitOrderChange[]): string[] => {
  const byId = new Map(habits.map((item) => [item.id, { ...item }]));
  for (const change of changes) {
    const item = byId.get(change.id);
    if (item) item.sort_order = change.sort_order;
  }
  return sortHabitsByOrder([...byId.values()]).map((item) => item.id);
};

describe('habitSortOrder', () => {
  it('hanya menerima bilangan bulat non-negatif', () => {
    expect(habitSortOrder({ sort_order: 0 })).toBe(0);
    expect(habitSortOrder({ sort_order: 4 })).toBe(4);
    expect(habitSortOrder({ sort_order: -1 })).toBeNull();
    expect(habitSortOrder({ sort_order: 1.5 })).toBeNull();
    expect(habitSortOrder({ sort_order: Number.NaN })).toBeNull();
    expect(habitSortOrder({ sort_order: Number.POSITIVE_INFINITY })).toBeNull();
    expect(habitSortOrder({ sort_order: null })).toBeNull();
    expect(habitSortOrder({})).toBeNull();
    expect(habitSortOrder({ sort_order: '2' as unknown as number })).toBeNull();
  });
});

describe('sortHabitsByOrder', () => {
  it('mengurutkan sort_order valid lebih dulu, lalu fallback created_at dan id', () => {
    const items = [
      habit('b', 2),
      habit('missing', undefined, '2026-01-03T00:00:00+07:00'),
      habit('a', 1),
      habit('null', null, '2026-01-02T00:00:00+07:00'),
      habit('invalid', 1.5, '2026-01-02T00:00:00+07:00'),
      habit('tie-a', 1, '2025-12-31T00:00:00+07:00'),
      habit('tie-b', 1, '2025-05-01T00:00:00+07:00'),
    ];
    const ordered = sortHabitsByOrder(items).map((item) => item.id);
    expect(ordered).toEqual(['tie-b', 'tie-a', 'a', 'b', 'invalid', 'null', 'missing']);
    expect(items.map((item) => item.id)).toEqual(['b', 'missing', 'a', 'null', 'invalid', 'tie-a', 'tie-b']);
  });

  it('compareHabitsByOrder deterministik untuk created_at tidak valid', () => {
    const invalid = habit('x', 0, 'bukan-tanggal');
    const valid = habit('y', 0, '2026-01-01T00:00:00+07:00');
    const result = compareHabitsByOrder(invalid, valid);
    expect(Number.isNaN(result)).toBe(false);
    expect(compareHabitsByOrder(valid, invalid)).toBe(-result);
  });
});

describe('nextHabitSortOrder', () => {
  it('mengambil nilai valid terbesar + 1 dan mengabaikan nilai tidak valid', () => {
    expect(nextHabitSortOrder([])).toBe(0);
    expect(nextHabitSortOrder([{ sort_order: undefined }, { sort_order: -3 }, { sort_order: null }])).toBe(0);
    expect(nextHabitSortOrder([{ sort_order: 0 }, { sort_order: 4 }, { sort_order: 2.5 }, { sort_order: 2 }])).toBe(5);
  });
});

describe('planHabitMove', () => {
  it('menukar sort_order dengan tetangga saat keduanya valid dan berbeda', () => {
    const items = [habit('a', 0), habit('b', 1), habit('c', 2)];
    const changes = planHabitMove(items, 'b', -1);
    expect(changes).toEqual([
      { id: 'b', sort_order: 0 },
      { id: 'a', sort_order: 1 },
    ]);
    expect(applyChanges(items, changes ?? [])).toEqual(['b', 'a', 'c']);
  });

  it('menukar nilai yang tidak berurutan tanpa menomori ulang', () => {
    const items = [habit('a', 1), habit('b', 5)];
    const changes = planHabitMove(items, 'b', -1);
    expect(changes).toEqual([
      { id: 'b', sort_order: 1 },
      { id: 'a', sort_order: 5 },
    ]);
    expect(applyChanges(items, changes ?? [])).toEqual(['b', 'a']);
  });

  it('mengembalikan null di ujung kelompok atau saat habit tidak ditemukan', () => {
    const items = [habit('a', 0), habit('b', 1), habit('c', 2)];
    expect(planHabitMove(items, 'a', -1)).toBeNull();
    expect(planHabitMove(items, 'c', 1)).toBeNull();
    expect(planHabitMove(items, 'tidak-ada', 1)).toBeNull();
    expect(planHabitMove([], 'a', 1)).toBeNull();
    expect(planHabitMove([habit('only', 0)], 'only', 1)).toBeNull();
  });

  it('menomori ulang kelompok saat ada sort_order duplikat atau hilang', () => {
    const items = [
      habit('a', 0, '2026-01-01T00:00:00+07:00'),
      habit('b', 0, '2026-01-02T00:00:00+07:00'),
      habit('c', undefined, '2026-01-03T00:00:00+07:00'),
    ];
    expect(sortHabitsByOrder(items).map((item) => item.id)).toEqual(['a', 'b', 'c']);
    const changes = planHabitMove(items, 'c', -1);
    expect(changes).toEqual([
      { id: 'a', sort_order: 0 },
      { id: 'c', sort_order: 1 },
      { id: 'b', sort_order: 2 },
    ]);
    expect(applyChanges(items, changes ?? [])).toEqual(['a', 'c', 'b']);
  });

  it('menomori ulang mulai dari sort_order valid terkecil saat tetangga belum punya urutan', () => {
    const items = [habit('a', 3), habit('b', undefined, '2026-01-02T00:00:00+07:00')];
    const changes = planHabitMove(items, 'b', -1);
    expect(changes).toEqual([
      { id: 'b', sort_order: 3 },
      { id: 'a', sort_order: 4 },
    ]);
    expect(applyChanges(items, changes ?? [])).toEqual(['b', 'a']);
  });

  it('hanya memengaruhi kelompok dengan kategori dan status arsip yang sama', () => {
    const items = [
      habit('a', 0),
      habit('other-cat', 0, '2026-01-01T00:00:00+07:00', { category_id: 'cat-b' }),
      habit('archived', 0, '2026-01-01T00:00:00+07:00', { is_archived: true }),
      habit('d', 1),
    ];
    const changes = planHabitMove(items, 'd', -1);
    expect(changes).toEqual([
      { id: 'd', sort_order: 0 },
      { id: 'a', sort_order: 1 },
    ]);
    expect(planHabitMove(items, 'a', -1)).toBeNull();
    expect(planHabitMove(items, 'archived', -1)).toBeNull();
  });
});
