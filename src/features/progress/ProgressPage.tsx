import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, BookOpenText, CalendarRange, CircleSlash, Flame, History, TrendingUp } from 'lucide-react';
import { habitRepository } from '../../data/dexieRepository';
import { addDays, getWIBDate } from '../../domain/dateUtils';
import { calculateWeeklySummary } from '../../domain/weeklyStats';
import type { Category, DailyReflection, Habit, HabitLog } from '../../domain/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatISODate } from '../../i18n/format';
import { fill } from '../../i18n/translations';
import ContributionHeatmap from './ContributionHeatmap';
import { buildHeatmap, filterHabits, summarizeHabits, type ProgressFilter } from './progressStats';

const milestones = [7, 21, 30, 90, 180, 365];

export default function ProgressPage() {
  const { intlLocale, t } = useLanguage();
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

  const formatDate = (date: string) =>
    formatISODate(date, intlLocale, { day: 'numeric', month: 'short', year: 'numeric' });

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
    } catch (reason) { if (mounted.current) setError(reason instanceof Error ? reason.message : t.progress.loadFailed); }
    finally { if (mounted.current) setLoading(false); }
  }, [t]);

  useEffect(() => { mounted.current = true; void load(); return () => { mounted.current = false; }; }, [load]);

  function changeFilter(value: string) {
    setFilter(value === 'all' ? { kind: 'all' } : { kind: value.startsWith('habit:') ? 'habit' : 'category', id: value.split(':')[1] });
  }

  const selectedHabits = filterHabits(habits, filter);
  const stats = summarizeHabits(selectedHabits, logs, graceDays, today);
  const weekly = calculateWeeklySummary(selectedHabits, logs, graceDays, today);
  const heatmap = buildHeatmap(selectedHabits, logs, today);
  const notes = logs.filter((log) => log.note?.trim() && selectedHabits.some((habit) => habit.id === log.habit_id)).sort((a, b) => b.completed_at.localeCompare(a.completed_at)).slice(0, 50);
  const writtenReflections = reflections.filter((reflection) => reflection.gratitude || reflection.spiritual_note || reflection.tomorrow_focus || reflection.mood);

  if (loading) return <p role="status" className="grid min-h-[60vh] place-items-center text-sm text-zinc-500">{t.progress.loading}</p>;

  return (
    <div className="space-y-7">
      <header className="pt-2"><p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">{t.progress.kicker}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">{t.progress.title}</h1><p className="mt-2 text-sm text-zinc-500">{t.progress.subtitle}</p></header>
      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}
      <label className="block text-sm text-zinc-300">{t.progress.filterLabel}<select value={filter.kind === 'all' ? 'all' : `${filter.kind}:${filter.id}`} onChange={(event) => changeFilter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"><option value="all">{t.progress.allHabits}</option><optgroup label={t.progress.byCategory}>{categories.map((category) => <option key={category.id} value={`category:${category.id}`}>{category.name}</option>)}</optgroup><optgroup label={t.progress.byHabit}>{habits.map((habit) => <option key={habit.id} value={`habit:${habit.id}`}>{habit.title}</option>)}</optgroup></select></label>

      <div className="grid grid-cols-3 gap-2" aria-label={t.progress.summaryAria}>
        <Metric icon={<Flame size={18} />} label={t.progress.currentStreak} value={fill(t.common.days, { n: stats.currentStreak })} />
        <Metric icon={<TrendingUp size={18} />} label={t.progress.bestStreak} value={fill(t.common.days, { n: stats.bestStreak })} />
        <Metric icon={<Award size={18} />} label={t.progress.consistency30} value={`${stats.consistency}%`} />
      </div>
      {filter.kind === 'all' && <p className="-mt-4 text-xs leading-relaxed text-zinc-500">{t.progress.combinedNote}</p>}

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="weekly-title">
        <h2 id="weekly-title" className="font-semibold text-white">{t.progress.weeklyTitle}</h2>
        <p className="mt-1 text-sm text-zinc-500">{t.progress.weeklyDesc}</p>
        <dl className="mt-4 grid grid-cols-2 gap-2">
          <WeeklyMetric
            icon={<CalendarRange size={15} />}
            label={t.progress.weeklyConsistency}
            value={weekly.consistency.total === 0 ? '—' : `${weekly.consistency.percentage}%`}
            detail={
              weekly.consistency.total === 0
                ? t.progress.noTargets7d
                : fill(t.progress.weeklyTargets, { completed: weekly.consistency.completed, total: weekly.consistency.total })
            }
          />
          <WeeklyMetric
            icon={<Flame size={15} />}
            label={t.progress.weeklyLongestStreak}
            value={fill(t.common.days, { n: weekly.longestStreak })}
            detail={t.progress.weeklyActiveHistory}
          />
          <WeeklyMetric
            className="col-span-2"
            tone="amber"
            icon={<CircleSlash size={15} />}
            label={t.progress.weeklyMostMissed}
            value={weekly.mostMissed ? weekly.mostMissed.title : '—'}
            detail={
              weekly.mostMissed
                ? fill(t.progress.mostMissedDetail, {
                    missed: weekly.mostMissed.missedCount,
                    scheduled: weekly.mostMissed.scheduledCount,
                    days: weekly.mostMissed.windowDays,
                  })
                : t.progress.noMissed
            }
          />
        </dl>
      </section>

      <ContributionHeatmap days={heatmap} />

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="milestone-title">
        <h2 id="milestone-title" className="font-semibold text-white">{t.progress.milestoneTitle}</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">{milestones.map((milestone) => <div key={milestone} className={`rounded-xl border p-3 text-center ${stats.bestStreak >= milestone ? 'border-emerald-700 bg-emerald-950/40' : 'border-zinc-800'}`}><Award className={`mx-auto ${stats.bestStreak >= milestone ? 'text-emerald-400' : 'text-zinc-700'}`} size={20} /><p className={`mt-2 text-sm font-medium ${stats.bestStreak >= milestone ? 'text-emerald-300' : 'text-zinc-500'}`}>{fill(t.common.days, { n: milestone })}</p><p className="mt-1 text-[11px] text-zinc-500">{stats.bestStreak >= milestone ? t.progress.achieved : t.progress.notYet}</p></div>)}</div>
      </section>

      <section className="space-y-3" aria-labelledby="notes-title">
        <div className="flex items-center gap-2"><BookOpenText size={19} className="text-emerald-400" /><h2 id="notes-title" className="text-lg font-semibold text-white">{t.progress.notesTitle}</h2></div>
        {notes.length === 0 ? <p className="rounded-2xl border border-dashed border-zinc-700 p-5 text-sm text-zinc-500">{t.progress.notesEmpty}</p> : notes.map((log) => <article key={log.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"><div className="flex items-center justify-between gap-3 text-xs text-zinc-500"><span>{habits.find((habit) => habit.id === log.habit_id)?.title ?? t.progress.deletedHabit}</span><time dateTime={log.log_date}>{formatDate(log.log_date)}</time></div><p className="mt-2 break-words text-sm leading-relaxed text-zinc-300">{log.note}</p></article>)}
      </section>

      <section className="space-y-3" aria-labelledby="reflections-title">
        <div className="flex items-center gap-2"><History size={19} className="text-violet-400" /><h2 id="reflections-title" className="text-lg font-semibold text-white">{t.progress.reflectionsTitle}</h2></div>
        {writtenReflections.length === 0 ? <p className="rounded-2xl border border-dashed border-zinc-700 p-5 text-sm text-zinc-500">{t.progress.reflectionsEmpty}</p> : writtenReflections.slice(0, 50).map((reflection) => <details key={reflection.log_date} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"><summary className="cursor-pointer text-sm font-medium text-zinc-200">{formatDate(reflection.log_date)}{reflection.mood ? fill(t.progress.moodSummary, { mood: reflection.mood }) : ''}</summary><div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-400">{reflection.gratitude && <p><strong className="block text-zinc-200">{t.reflection.gratitude}</strong>{reflection.gratitude}</p>}{reflection.spiritual_note && <p><strong className="block text-zinc-200">{t.reflection.spiritual}</strong>{reflection.spiritual_note}</p>}{reflection.tomorrow_focus && <p><strong className="block text-zinc-200">{t.reflection.focus}</strong>{reflection.tomorrow_focus}</p>}</div></details>)}
      </section>
      <p className="sr-only">{fill(t.progress.range, { start: formatDate(addDays(today, -364)), end: formatDate(today) })}</p>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3"><span className="text-emerald-400">{icon}</span><p className="mt-3 text-xl font-semibold text-white">{value}</p><p className="mt-1 text-xs leading-snug text-zinc-500">{label}</p></div>;
}

function WeeklyMetric({ icon, label, value, detail, tone = 'emerald', className = '' }: { icon: React.ReactNode; label: string; value: string; detail: string; tone?: 'emerald' | 'amber'; className?: string }) {
  return (
    <div className={`rounded-xl border border-zinc-800 bg-zinc-950/40 p-3 ${className}`}>
      <dt className="flex items-start gap-1.5 text-xs leading-snug text-zinc-500">
        <span aria-hidden="true" className={`mt-px shrink-0 ${tone === 'amber' ? 'text-amber-100' : 'text-emerald-400'}`}>{icon}</span>
        {label}
      </dt>
      <dd className="mt-2">
        <p className="break-words text-xl font-semibold leading-snug tracking-tight text-white tabular-nums">{value}</p>
        <p className="mt-1 text-xs leading-snug text-zinc-500">{detail}</p>
      </dd>
    </div>
  );
}
