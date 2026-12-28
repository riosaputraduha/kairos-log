import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, Leaf, MoonStar, Sunrise, Sun, X } from 'lucide-react';
import ProgressRing from '../../components/ProgressRing';
import { addDays, getWIBDate, isScheduledOn } from '../../domain/dateUtils';
import type { AppSettings, DailyReflection, Habit, HabitLog, HabitLogInput, ISODate } from '../../domain/types';
import { habitRepository } from '../../data/dexieRepository';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatISODate, localTimeNow } from '../../i18n/format';
import { fill } from '../../i18n/translations';
import HabitCheckinCard from './HabitCheckinCard';
import ReflectionForm from './ReflectionForm';
import StarterPackList from '../habits/StarterPackList';
import { dailyProgress, getTimeGroup, needsLastNightConfirmation } from './todayRules';

const groups = [
  { id: 'morning', icon: Sunrise },
  { id: 'flexible', icon: Sun },
  { id: 'evening', icon: MoonStar },
] as const;

interface TodayPageProps {
  onOpenHabits: () => void;
}

export default function TodayPage({ onOpenHabits }: TodayPageProps) {
  const { intlLocale, t } = useLanguage();
  const [today] = useState(getWIBDate);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [reflection, setReflection] = useState<DailyReflection | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const yesterday = addDays(today, -1);

  const formatDate = (date: ISODate) =>
    formatISODate(date, intlLocale, { weekday: 'long', day: 'numeric', month: 'long' });

  const load = useCallback(async () => {
    try {
      const [nextHabits, nextLogs, nextSettings, nextReflection] = await Promise.all([
        habitRepository.listHabits(),
        habitRepository.listLogs(undefined, yesterday, today),
        habitRepository.getSettings(),
        habitRepository.getReflection(today),
      ]);
      setHabits(nextHabits.filter((habit) => !habit.is_archived));
      setLogs(nextLogs);
      setSettings(nextSettings);
      setReflection(nextReflection);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.common.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [today, yesterday, t]);

  useEffect(() => { void load(); }, [load]);

  async function saveLog(input: HabitLogInput) {
    await habitRepository.upsertLog(input);
    await load();
  }

  async function confirmLastNight(habit: Habit, late: boolean) {
    setPending(habit.id);
    setError('');
    try {
      await habitRepository.upsertLog({
        habit_id: habit.id,
        log_date: yesterday,
        status: late ? 'partial' : 'done',
        actual_value: late ? 0 : 1,
        actual_time: localTimeNow(),
        note: late ? t.today.lateNote : undefined,
      });
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.today.confirmFailed);
    } finally {
      setPending(null);
    }
  }

  async function saveReflection(input: Omit<DailyReflection, 'updated_at'>) {
    const saved = await habitRepository.saveReflection({
      ...reflection,
      ...input,
      log_date: today,
    });
    setReflection(saved);
  }

  const logFor = (habitId: string, date: ISODate) => logs.find((log) => log.habit_id === habitId && log.log_date === date);
  const todaysHabits = habits.filter((habit) => habit.checkin_offset === 0 && isScheduledOn(habit.schedule_days, today));
  const lastNight = habits.filter((habit) => needsLastNightConfirmation(habit, logs, habit.id, today));
  const { completed, total, percentage: progress } = dailyProgress(habits, logs, today);

  if (loading) return <div className="grid min-h-[60vh] place-items-center text-sm text-zinc-500" role="status">{t.today.loading}</div>;

  return (
    <div className="space-y-6">
      <header className="pt-2">
        <div className="flex items-center gap-2 text-sm text-emerald-400"><CalendarDays size={17} /><time dateTime={today}>{formatDate(today)}</time></div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Kairos</h1>
        <p className="mt-1 text-sm leading-relaxed text-zinc-400">“{settings?.daily_motto ?? t.today.defaultMotto}”</p>
      </header>

      <section className="flex items-center justify-between gap-4 rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-emerald-950/30 p-5" aria-label={t.today.dailyProgressAria}>
        <div><p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">{t.today.stepTitle}</p><h2 className="mt-2 text-lg font-semibold text-white">{t.today.cardTitle}</h2><p className="mt-2 text-sm text-zinc-500">{t.today.subtitle}</p></div>
        <ProgressRing value={progress} completed={completed} total={total} />
      </section>

      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}

      {lastNight.length > 0 && <section className="space-y-3" aria-labelledby="last-night-title">
        <div><p className="text-xs font-medium uppercase tracking-widest text-amber-400">{t.today.lastNightTitle}</p><h2 id="last-night-title" className="mt-1 text-sm text-zinc-400">{formatDate(yesterday)}</h2></div>
        {lastNight.map((habit) => <article key={habit.id} className="rounded-2xl border border-amber-900/60 bg-amber-950/20 p-4">
          <h3 className="font-medium text-amber-100">{habit.title}</h3><p className="mt-1 text-sm text-zinc-400">{habit.scheduled_time ? fill(t.today.lastNightQuestionTime, { time: habit.scheduled_time }) : t.today.lastNightQuestionGeneric}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" disabled={pending === habit.id} onClick={() => void confirmLastNight(habit, false)} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 font-medium text-zinc-950 disabled:opacity-50"><Check size={17} /> {t.today.yes}</button>
            <button type="button" disabled={pending === habit.id} onClick={() => void confirmLastNight(habit, true)} className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-zinc-300 disabled:opacity-50"><X size={17} /> {t.today.late}</button>
          </div>
        </article>)}
      </section>}

      {!loading && habits.length === 0 && <section className="rounded-3xl border border-dashed border-zinc-700 px-6 py-10 text-center">
        <Leaf className="mx-auto text-emerald-500" size={32} /><h2 className="mt-4 text-lg font-semibold text-white">{t.today.emptyTitle}</h2><p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-zinc-500">{t.today.emptyBody}</p><button type="button" onClick={onOpenHabits} className="mt-5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950">{t.today.emptyAction}</button>
        <div className="mx-auto mt-6 max-w-md text-left"><StarterPackList onApplied={load} /></div>
      </section>}

      {groups.map(({ id, icon: Icon }) => {
        const grouped = todaysHabits.filter((habit) => getTimeGroup(habit) === id);
        if (grouped.length === 0) return null;
        return <section key={id} className="space-y-3" aria-labelledby={`group-${id}`}>
          <div className="flex items-center gap-2"><Icon size={18} className="text-zinc-400" /><h2 id={`group-${id}`} className="text-sm font-semibold uppercase tracking-wider text-zinc-300">{t.groups[id]}</h2><span className="text-xs text-zinc-600">{grouped.length}</span></div>
          {grouped.map((habit) => <HabitCheckinCard key={habit.id} habit={habit} log={logFor(habit.id, today)} logDate={today} onSave={saveLog} onDelete={async () => { await habitRepository.deleteLog(habit.id, today); await load(); }} />)}
        </section>;
      })}

      <ReflectionForm date={today} initial={reflection} onSave={saveReflection} />
    </div>
  );
}
