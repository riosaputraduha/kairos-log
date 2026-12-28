import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { HabitRepository } from '../../../data/repository';
import type { Category, Habit } from '../../../domain/types';
import type { CategoryInput, HabitInput } from '../../../data/repository';
import { applyStarterPack, getStarterPacks } from '../starterPacks';

function memoryRepository(): HabitRepository {
  const categories: Category[] = [];
  const habits: Habit[] = [];
  let seq = 0;
  const repo = {
    listCategories: async () => [...categories],
    saveCategory: async (input: CategoryInput) => { const saved = { ...input, id: `c${++seq}` }; categories.push(saved); return saved; },
    listHabits: async () => [...habits],
    saveHabit: async (input: HabitInput, id?: string) => { const saved = { ...input, id: id ?? `h${++seq}`, created_at: '2026-01-01T00:00:00Z' }; habits.push(saved); return saved; },
  } as unknown as HabitRepository;
  return repo;
}

describe('applyStarterPack', () => {
  it('membuat kategori dan habit pada penerapan pertama', async () => {
    const repo = memoryRepository();
    const [pack] = getStarterPacks('id');
    const result = await applyStarterPack(repo, pack);
    expect(result).toMatchObject({ createdCategory: true, createdHabits: pack.habits.length, skippedHabits: 0 });
    expect(await repo.listCategories()).toHaveLength(1);
    expect(await repo.listHabits()).toHaveLength(pack.habits.length);
  });

  it('idempoten: penerapan kedua tidak menduplikasi kategori maupun habit', async () => {
    const repo = memoryRepository();
    const [pack] = getStarterPacks('id');
    const first = await applyStarterPack(repo, pack);
    const second = await applyStarterPack(repo, pack);
    expect(second).toMatchObject({ categoryId: first.categoryId, createdCategory: false, createdHabits: 0, skippedHabits: pack.habits.length });
    expect(await repo.listCategories()).toHaveLength(1);
    expect(await repo.listHabits()).toHaveLength(pack.habits.length);
  });

  it('memakai kategori yang sudah ada dan hanya menambah habit yang belum ada', async () => {
    const repo = memoryRepository();
    const [pack] = getStarterPacks('id');
    const existing = await repo.saveCategory({ ...pack.category, name: `  ${pack.category.name.toUpperCase()} ` });
    await repo.saveHabit({ category_id: existing.id, title: pack.habits[0].title, type: 'boolean', target_value: 1, time_rule: 'none', checkin_offset: 0, schedule_days: [1], is_archived: false, sort_order: 0 });
    const result = await applyStarterPack(repo, pack);
    expect(result).toMatchObject({ categoryId: existing.id, createdCategory: false, createdHabits: pack.habits.length - 1, skippedHabits: 1 });
    expect(await repo.listCategories()).toHaveLength(1);
    expect(await repo.listHabits()).toHaveLength(pack.habits.length);
  });

  it('tersedia di 5 bahasa dengan judul kategori yang berbeda sesuai locale', () => {
    const packs = (['id', 'en', 'es', 'zh', 'hi'] as const).map((locale) => getStarterPacks(locale));
    for (const list of packs) {
      expect(list).toHaveLength(4);
      for (const pack of list) {
        expect(pack.habits.length).toBeGreaterThanOrEqual(2);
        expect(pack.category.color).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
    expect(packs[0][0].category.name).toBe('Kesehatan Dasar');
    expect(packs[1][0].category.name).toBe('Basic Health');
  });
});
