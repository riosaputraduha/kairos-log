import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { KairosDatabase } from '../db';
import { DexieHabitRepository } from '../dexieRepository';
import type { Habit } from '../../domain/types';

const databases: KairosDatabase[] = [];
async function setup() {
  const database = new KairosDatabase(`kairos-test-${crypto.randomUUID()}`);
  databases.push(database);
  const repository = new DexieHabitRepository(database);
  const category = await repository.saveCategory({ name: 'Uji', color: '#ffffff', icon: 'Check', sort_order: 0 });
  const habit = await repository.saveHabit({
    category_id: category.id, title: 'Uji target', type: 'duration', target_value: 60, target_max: 120,
    time_rule: 'none', checkin_offset: -1, schedule_days: [1, 2, 3, 4, 5, 6, 7], is_archived: false, sort_order: 0,
  });
  return { database, repository, habit, category };
}

afterEach(async () => {
  await Promise.all(databases.splice(0).map(async (database) => {
    database.close();
    await database.delete();
  }));
});

describe('DexieHabitRepository', () => {
  it('menyimpan log kemarin dan mempertahankan id saat upsert', async () => {
    const { repository, habit } = await setup();
    const first = await repository.upsertLog({ habit_id: habit.id, log_date: '2026-12-26', status: 'done', actual_value: 60 });
    const second = await repository.upsertLog({ habit_id: habit.id, log_date: '2026-12-26', status: 'done', actual_value: 120, note: 'bonus' });
    expect(second.id).toBe(first.id);
    expect(await repository.listLogs(habit.id)).toHaveLength(1);
    expect(second.actual_value).toBe(120);
  });

  it('mencegah status done di bawah target', async () => {
    const { repository, habit } = await setup();
    await expect(repository.upsertLog({ habit_id: habit.id, log_date: '2026-12-26', status: 'done', actual_value: 59 })).rejects.toThrow('Status done');
  });

  it('mempertahankan created_at saat habit diperbarui', async () => {
    const { repository, habit } = await setup();
    const updated = await repository.saveHabit({ ...habit, title: 'Nama baru' }, habit.id);
    expect(updated.created_at).toBe(habit.created_at);
    expect(updated.title).toBe('Nama baru');
  });

  it('menolak referensi kategori yang tidak ada', async () => {
    const { repository, habit } = await setup();
    await expect(repository.saveHabit({ ...habit, category_id: crypto.randomUUID() })).rejects.toThrow('Kategori');
  });

  it('menolak realisasi melebihi target maksimum', async () => {
    const { repository, habit } = await setup();
    await expect(repository.upsertLog({ habit_id: habit.id, log_date: '2026-12-26', status: 'done', actual_value: 121 })).rejects.toThrow('maksimum');
  });

  it('menghapus log terkait saat habit dihapus dan melepas tautan impian', async () => {
    const { repository, habit } = await setup();
    const dream = await repository.saveDream({ title: 'Uji', status: 'active' });
    await repository.saveHabit({ ...habit, dream_id: dream.id }, habit.id);
    await repository.upsertLog({ habit_id: habit.id, log_date: '2026-12-26', status: 'done', actual_value: 60 });
    await repository.deleteDream(dream.id);
    expect((await repository.listHabits())[0].dream_id).toBeUndefined();
    await repository.deleteHabit(habit.id);
    expect(await repository.listLogs()).toHaveLength(0);
  });

  it('menolak penghapusan kategori yang masih dipakai', async () => {
    const { repository, habit } = await setup();
    await expect(repository.deleteCategory(habit.category_id)).rejects.toThrow('masih dipakai');
  });

  it('menolak habit tanpa hari aktif', async () => {
    const { repository, habit } = await setup();
    await expect(repository.saveHabit({ ...habit, schedule_days: [] })).rejects.toThrow('minimal satu');
  });

  it('menghapus log berdasarkan habit dan tanggal', async () => {
    const { repository, habit } = await setup();
    await repository.upsertLog({ habit_id: habit.id, log_date: '2026-12-26', status: 'partial', actual_value: 10 });
    await repository.deleteLog(habit.id, '2026-12-26');
    expect(await repository.listLogs(habit.id)).toHaveLength(0);
  });

  it('menyimpan refleksi dan pengaturan dengan validasi', async () => {
    const { repository } = await setup();
    await repository.saveReflection({ log_date: '2026-12-26', gratitude: 'Bersyukur', mood: 5 });
    expect((await repository.getReflection('2026-12-26'))?.gratitude).toBe('Bersyukur');
    await expect(repository.saveSettings({ grace_days_per_week: 2 })).resolves.toMatchObject({ grace_days_per_week: 2, theme: 'dark' });
    await expect(repository.listReflections()).resolves.toHaveLength(1);
    await expect(repository.saveReflection({ log_date: '2026-12-26', mood: 6 })).rejects.toThrow('Mood');
  });

  it('mengurutkan habit berdasarkan sort_order dan tetap menampilkan data lama tanpa sort_order', async () => {
    const { database, repository, habit, category } = await setup();
    const second = await repository.saveHabit({
      category_id: category.id, title: 'Kedua', type: 'boolean', target_value: 1,
      time_rule: 'none', checkin_offset: 0, schedule_days: [1], is_archived: false, sort_order: 5,
    });
    const legacy = {
      id: 'legacy', category_id: category.id, title: 'Lama', type: 'boolean', target_value: 1,
      time_rule: 'none', checkin_offset: 0, schedule_days: [1], is_archived: false,
      created_at: '2026-01-01T00:00:00.000Z',
    } as unknown as Habit;
    await database.habits.put(legacy);
    expect((await repository.listHabits()).map((item) => item.id)).toEqual([habit.id, second.id, 'legacy']);
  });

  it('menukar urutan habit dalam satu transaksi dan menolak urutan tidak valid', async () => {
    const { repository, habit, category } = await setup();
    const second = await repository.saveHabit({
      category_id: category.id, title: 'Kedua', type: 'boolean', target_value: 1,
      time_rule: 'none', checkin_offset: 0, schedule_days: [1], is_archived: false, sort_order: 1,
    });
    await repository.updateHabitOrder([
      { id: habit.id, sort_order: 1 },
      { id: second.id, sort_order: 0 },
    ]);
    expect((await repository.listHabits()).map((item) => item.id)).toEqual([second.id, habit.id]);

    await expect(repository.updateHabitOrder([{ id: habit.id, sort_order: -1 }])).rejects.toThrow('Urutan');
    await expect(repository.updateHabitOrder([{ id: habit.id, sort_order: 1.5 }])).rejects.toThrow('Urutan');
    expect((await repository.listHabits()).map((item) => item.id)).toEqual([second.id, habit.id]);
  });
});
