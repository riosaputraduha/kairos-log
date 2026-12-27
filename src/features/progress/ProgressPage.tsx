import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, BookOpenText, Flame, History, TrendingUp } from 'lucide-react';
import { habitRepository } from '../../data/dexieRepository';
import { addDays, getWIBDate, WIB_TIME_ZONE } from '../../domain/dateUtils';
import type { Category, DailyReflection, Habit, HabitLog } from '../../domain/types';
import ContributionHeatmap from './ContributionHeatmap';
import { buildHeatmap, filterHabits, summarizeHabits, type ProgressFilter } from './progressStats';

const milestones = [7, 21, 30, 90, 180, 365];
const formatDate = (date: string) => new Intl.DateTimeFormat('id-ID', { timeZone: WIB_TIME_ZONE, day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00+07:00`));

export default function ProgressPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [reflections, setReflections] = useState<DailyReflection[]>([]);
  const [graceDays, setGraceDays] = useState(0);
  const [filter, setFilter] = useState<ProgressFilter>({ kind: 'all' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [today] = useState(getWIBDate);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    try {
      const [nextHabits, nextCategories, nextLogs, nextReflections, settings] = await Promise.all([
        habitRepository.listHabits(), habitRepository.listCategories(), habitRepository.listLogs(), habitRepository.listReflections(), habitRepository.getSettings(),
      ]);
      if (!mounted.current) return;
      setHabits(nextHabits);
      setCategories(nextCategories);
      setLogs(nextLogs);
      setReflections(nextReflections);
      setGraceDays(settings.grace_days_per_week);
      setError('');
    } catch (reason) { if (mounted.current) setError(reason instanceof Error ? reason.message : 'Progres gagal dimuat'); }
    finally { if (mounted.current) setLoading(false); }
  }, []);

  useEffect(() => { mounted.current = true; void load(); return () => { mounted.current = false; }; }, [load]);

  function changeFilter(value: string) {
    setFilter(value === 'all' ? { kind: 'all' } : { kind: value.startsWith('habit:') ? 'habit' : 'category', id: value.split(':')[1] });
  }

  const selectedHabits = filterHabits(habits, filter);
  const stats = summarizeHabits(selectedHabits, logs, graceDays, today);
  const heatmap = buildHeatmap(selectedHabits, logs, today);
  const notes = logs.filter((log) => log.note?.trim() && selectedHabits.some((habit) => habit.id === log.habit_id)).sort((a, b) => b.completed_at.localeCompare(a.completed_at)).slice(0, 50);

  if (loading) return <p role="status" className="grid min-h-[60vh] place-items-center text-sm text-zinc-500">Menghitung progres…</p>;

  return (
    <div className="space-y-7">
      <header className="pt-2"><p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">Jejak konsistensi</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Progres</h1><p className="mt-2 text-sm text-zinc-500">Lihat langkah kecil yang telah kamu jaga.</p></header>
      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}
      <label className="block text-sm text-zinc-300">Tampilkan progres<select value={filter.kind === 'all' ? 'all' : `${filter.kind}:${filter.id}`} onChange={(event) => changeFilter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"><option value="all">Semua Habit</option><optgroup label="Per kategori">{categories.map((category) => <option key={category.id} value={`category:${category.id}`}>{category.name}</option>)}</optgroup><optgroup label="Per habit">{habits.map((habit) => <option key={habit.id} value={`habit:${habit.id}`}>{habit.title}</option>)}</optgroup></select></label>

      <div className="grid grid-cols-3 gap-2" aria-label="Ringkasan progres">
        <Metric icon={<Flame size={18} />} label="Streak saat ini" value={`${stats.currentStreak} hari`} />
        <Metric icon={<TrendingUp size={18} />} label="Streak terbaik" value={`${stats.bestStreak} hari`} />
        <Metric icon={<Award size={18} />} label="Konsistensi 30 hari" value={`${stats.consistency}%`} />
      </div>
      {filter.kind === 'all' && <p className="-mt-4 text-xs leading-relaxed text-zinc-500">Streak gabungan hanya berlanjut jika semua habit terjadwal selesai. Konsistensi memakai total hari terjadwal.</p>}

      <ContributionHeatmap days={heatmap} />

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="milestone-title">
        <h2 id="milestone-title" className="font-semibold text-white">Milestone streak terbaik</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">{milestones.map((milestone) => <div key={milestone} className={`rounded-xl border p-3 text-center ${stats.bestStreak >= milestone ? 'border-emerald-700 bg-emerald-950/40' : 'border-zinc-800'}`}><Award className={`mx-auto ${stats.bestStreak >= milestone ? 'text-emerald-400' : 'text-zinc-700'}`} size={20} /><p className={`mt-2 text-sm font-medium ${stats.bestStreak >= milestone ? 'text-emerald-300' : 'text-zinc-500'}`}>{milestone} hari</p><p className="mt-1 text-[11px] text-zinc-500">{stats.bestStreak >= milestone ? 'Tercapai' : 'Belum tercapai'}</p></div>)}</div>
      </section>

      <section className="space-y-3" aria-labelledby="notes-title">
        <div className="flex items-center gap-2"><BookOpenText size={19} className="text-emerald-400" /><h2 id="notes-title" className="text-lg font-semibold text-white">Catatan terbaru</h2></div>
        {notes.length === 0 ? <p className="rounded-2xl border border-dashed border-zinc-700 p-5 text-sm text-zinc-500">Belum ada catatan pada filter ini.</p> : notes.map((log) => <article key={log.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"><div className="flex items-center justify-between gap-3 text-xs text-zinc-500"><span>{habits.find((habit) => habit.id === log.habit_id)?.title ?? 'Habit terhapus'}</span><time dateTime={log.log_date}>{formatDate(log.log_date)}</time></div><p className="mt-2 break-words text-sm leading-relaxed text-zinc-300">{log.note}</p></article>)}
      </section>

      <section className="space-y-3" aria-labelledby="reflections-title">
        <div className="flex items-center gap-2"><History size={19} className="text-violet-400" /><h2 id="reflections-title" className="text-lg font-semibold text-white">Riwayat refleksi</h2></div>
        {reflections.filter((reflection) => reflection.gratitude || reflection.spiritual_note || reflection.tomorrow_focus || reflection.mood).length === 0 ? <p className="rounded-2xl border border-dashed border-zinc-700 p-5 text-sm text-zinc-500">Belum ada refleksi tersimpan.</p> : reflections.filter((reflection) => reflection.gratitude || reflection.spiritual_note || reflection.tomorrow_focus || reflection.mood).slice(0, 50).map((reflection) => <details key={reflection.log_date} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"><summary className="cursor-pointer text-sm font-medium text-zinc-200">{formatDate(reflection.log_date)}{reflection.mood ? ` · Suasana ${reflection.mood}/5` : ''}</summary><div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-400">{reflection.gratitude && <p><strong className="block text-zinc-200">Disyukuri</strong>{reflection.gratitude}</p>}{reflection.spiritual_note && <p><strong className="block text-zinc-200">Catatan spiritual</strong>{reflection.spiritual_note}</p>}{reflection.tomorrow_focus && <p><strong className="block text-zinc-200">Fokus esok</strong>{reflection.tomorrow_focus}</p>}</div></details>)}
      </section>
      <p className="sr-only">Rentang heatmap: {formatDate(addDays(today, -364))} sampai {formatDate(today)}</p>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3"><span className="text-emerald-400">{icon}</span><p className="mt-3 text-xl font-semibold text-white">{value}</p><p className="mt-1 text-xs leading-snug text-zinc-500">{label}</p></div>;
}
