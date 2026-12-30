import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Leaf, MoonStar, Sunrise, Sun, X } from 'lucide-react';
import BackupReminderCard from '../../components/BackupReminderCard';
import ProgressRing from '../../components/ProgressRing';
import { dismissBackupReminder, isBackupReminderDismissed, readLastBackupAt } from '../../data/backup';
import { needsBackupReminder } from '../../domain/backupStatus';
import { addDays, getWIBDate, isScheduledOn } from '../../domain/dateUtils';
import type { AppSettings, DailyReflection, Habit, HabitLog, HabitLogInput, HabitLogStatus, ISODate } from '../../domain/types';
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

const TOAST_MS = 5000;

interface UndoToast {
  id: number;
  message: string;
  habitId: string;
  date: ISODate;
  previous?: HabitLog;
}

interface TodayPageProps {
  onOpenHabits: () => void;
  onOpenSettings: () => void;
}

export default function TodayPage({ onOpenHabits, onOpenSettings }: TodayPageProps) {
  const { intlLocale, t } = useLanguage();
  const [today] = useState(getWIBDate);
  const [selectedDate, setSelectedDate] = useState<ISODate>(today);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitCount, setHabitCount] = useState(0);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [reflection, setReflection] = useState<DailyReflection | undefined>();
  const [backupAt, setBackupAt] = useState<string | null>(() => readLastBackupAt());
  const [reminderDismissed, setReminderDismissed] = useState(isBackupReminderDismissed);
  const [backupNotice, setBackupNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [toast, setToast] = useState<UndoToast | null>(null);
  const toastId = useRef(0);
  const yesterday = addDays(today, -1);
  const isToday = selectedDate === today;

  const formatDate = (date: ISODate) =>
    formatISODate(date, intlLocale, { weekday: 'long', day: 'numeric', month: 'long' });

  const load = useCallback(async () => {
    try {
      const logFrom = selectedDate < yesterday ? selectedDate : yesterday;
      const [nextHabits, nextLogs, nextSettings, nextReflection] = await Promise.all([
        habitRepository.listHabits(),
        habitRepository.listLogs(undefined, logFrom, today),
        habitRepository.getSettings(),
        habitRepository.getReflection(selectedDate),
      ]);
      setHabits(nextHabits.filter((habit) => !habit.is_archived));
      setHabitCount(nextHabits.length);
      setLogs(nextLogs);
      setSettings(nextSettings);
      setReflection(nextReflection);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.common.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [selectedDate, today, yesterday, t]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!backupNotice) return;
    const timer = window.setTimeout(() => setBackupNotice(''), TOAST_MS + 1000);
    return () => window.clearTimeout(timer);
  }, [backupNotice]);

  const logFor = (habitId: string, date: ISODate) => logs.find((log) => log.habit_id === habitId && log.log_date === date);

  const statusMessage: Record<HabitLogStatus, string> = {
    done: t.today.toastFull,
    minimum: t.today.toastMinimum,
    skipped: t.today.toastSkip,
    partial: t.today.toastPartial,
  };

  function showToast(message: string, habitId: string, date: ISODate, previous?: HabitLog) {
    toastId.current += 1;
    setToast({ id: toastId.current, message, habitId, date, previous });
  }

  async function saveLog(input: HabitLogInput) {
    const snapshot = logFor(input.habit_id, input.log_date);
    await habitRepository.upsertLog(input);
    await load();
    showToast(statusMessage[input.status], input.habit_id, input.log_date, snapshot);
  }

  async function deleteLogWithUndo(habitId: string, date: ISODate) {
    const snapshot = logFor(habitId, date);
    await habitRepository.deleteLog(habitId, date);
    await load();
    showToast(t.today.toastRemoved, habitId, date, snapshot);
  }

  async function undoToast() {
    if (!toast) return;
    const current = toast;
    setToast(null);
    try {
      if (current.previous) await habitRepository.upsertLog(current.previous);
      else await habitRepository.deleteLog(current.habitId, current.date);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.today.checkinFailed);
    }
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
      log_date: selectedDate,
    });
    setReflection(saved);
  }

  const todaysHabits = habits.filter((habit) => habit.checkin_offset === 0 && isScheduledOn(habit.schedule_days, selectedDate));
  const lastNight = isToday ? habits.filter((habit) => needsLastNightConfirmation(habit, logs, habit.id, today)) : [];
  const { completed, total, percentage: progress } = dailyProgress(habits, logs, selectedDate);
  const lastBackupAt = backupAt ?? settings?.last_backup_at ?? null;
  const showBackupReminder = !reminderDismissed && needsBackupReminder(lastBackupAt, habitCount);

  if (loading) return <div className="grid min-h-[60vh] place-items-center text-sm text-zinc-500" role="status">{t.today.loading}</div>;

  return (
    <div className="space-y-6">
      <header className="pt-2">
        <div className="flex items-center gap-2 text-sm text-emerald-400">
          <CalendarDays size={17} />
          <time dateTime={selectedDate}>{formatDate(selectedDate)}</time>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" aria-label={t.today.previousDay} onClick={() => setSelectedDate(addDays(selectedDate, -1))} className="rounded-lg border border-zinc-800 p-2 text-zinc-300 hover:border-emerald-600 hover:text-emerald-300"><ChevronLeft size={16} aria-hidden="true" /></button>
            <button type="button" aria-label={t.today.nextDay} disabled={isToday} onClick={() => setSelectedDate(addDays(selectedDate, 1))} className="rounded-lg border border-zinc-800 p-2 text-zinc-300 hover:border-emerald-600 hover:text-emerald-300 disabled:opacity-30 disabled:hover:border-zinc-800 disabled:hover:text-zinc-300"><ChevronRight size={16} aria-hidden="true" /></button>
          </div>
        </div>
        {!isToday && <button type="button" onClick={() => setSelectedDate(today)} className="mt-2 inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25"><ChevronLeft size={14} aria-hidden="true" />{t.today.backToToday}</button>}
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Kairos</h1>
        <p className="mt-1 text-sm leading-relaxed text-zinc-400">“{settings?.daily_motto ?? t.today.defaultMotto}”</p>
      </header>

      <section className="flex items-center justify-between gap-4 rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-emerald-950/30 p-5" aria-label={t.today.dailyProgressAria}>
        <div><p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">{t.today.stepTitle}</p><h2 className="mt-2 text-lg font-semibold text-white">{t.today.cardTitle}</h2><p className="mt-2 text-sm text-zinc-500">{t.today.subtitle}</p></div>
        <ProgressRing value={progress} completed={completed} total={total} />
      </section>

      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}

      {showBackupReminder && (
        <BackupReminderCard
          variant="today"
          lastBackupAt={lastBackupAt}
          onDismiss={() => {
            dismissBackupReminder();
            setReminderDismissed(true);
          }}
          onExported={(exportedAt, message) => {
            setBackupAt(exportedAt);
            setBackupNotice(message);
          }}
          onOpenSettings={onOpenSettings}
        />
      )}
      {backupNotice && !showBackupReminder && (
        <p role="status" className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 text-sm text-emerald-300">{backupNotice}</p>
      )}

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
          {grouped.map((habit) => <HabitCheckinCard key={`${habit.id}-${selectedDate}`} habit={habit} log={logFor(habit.id, selectedDate)} logDate={selectedDate} onSave={saveLog} onDelete={() => deleteLogWithUndo(habit.id, selectedDate)} />)}
        </section>;
      })}

      <ReflectionForm key={selectedDate} date={selectedDate} initial={reflection} onSave={saveReflection} />

      {toast && (
        <div className="toast-above-nav pointer-events-none fixed inset-x-0 z-50 px-4">
          <div role="status" aria-live="polite" className="pointer-events-auto mx-auto flex max-w-lg items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 shadow-lg">
            <span className="min-w-0 flex-1">{toast.message}</span>
            <button type="button" onClick={() => void undoToast()} className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/15">{t.today.undo}</button>
          </div>
        </div>
      )}
    </div>
  );
}
