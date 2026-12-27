import { useState } from 'react';
import { Check, Circle, Clock3, Minus, Play, Plus, Sparkles } from 'lucide-react';
import type { Habit, HabitLog, HabitLogInput, ISODate } from '../../domain/types';
import { evaluateTarget } from '../../domain/stats';
import HabitTimerModal from '../../components/HabitTimerModal';
import { useLanguage } from '../../i18n/LanguageContext';
import { localTimeNow } from '../../i18n/format';
import { fill } from '../../i18n/translations';

interface HabitCheckinCardProps {
  habit: Habit;
  log?: HabitLog;
  logDate: ISODate;
  onSave: (input: HabitLogInput) => Promise<void>;
  onDelete: () => Promise<void>;
}

export default function HabitCheckinCard({ habit, log, logDate, onSave, onDelete }: HabitCheckinCardProps) {
  const { t } = useLanguage();
  const [value, setValue] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [timerOpen, setTimerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const actualValue = value ?? log?.actual_value ?? 0;
  const target = evaluateTarget(habit, actualValue);
  const complete = log?.status === 'done' || log?.status === 'minimum';

  async function save(nextValue: number, nextNote = note ?? log?.note, actualTime?: string) {
    setSaving(true);
    setError('');
    try {
      const result = evaluateTarget(habit, nextValue);
      await onSave({
        habit_id: habit.id,
        log_date: logDate,
        status: result.done ? 'done' : 'partial',
        actual_value: nextValue,
        note: nextNote?.trim() || undefined,
        ...(actualTime ? { actual_time: actualTime } : {}),
      });
      setValue(null);
      setNote(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.today.checkinFailed);
    } finally {
      setSaving(false);
    }
  }

  function changeValue(nextValue: number) {
    if (!Number.isFinite(nextValue)) return;
    setValue(Math.min(habit.target_max ?? Number.MAX_SAFE_INTEGER, Math.max(0, nextValue)));
    setError('');
  }

  const targetLabel = `${actualValue} / ${habit.target_value}${habit.target_max ? `–${habit.target_max}` : ''} ${habit.unit ?? ''}`;

  return (
    <article className={`rounded-2xl border p-4 transition-colors ${complete ? 'border-emerald-900/70 bg-emerald-950/20' : 'border-zinc-800 bg-zinc-900/60'}`}>
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${complete ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-500'}`}>
          {complete ? <Check size={18} strokeWidth={3} /> : <Circle size={17} />}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className={`font-medium ${complete ? 'text-emerald-200' : 'text-zinc-100'}`}>{habit.title}</h3>
          {habit.tiny_version && <p className="mt-1 text-xs leading-relaxed text-zinc-500">{fill(t.today.minimumVersion, { version: habit.tiny_version })}</p>}
          {habit.type !== 'boolean' && <p className="mt-1.5 text-sm text-zinc-400">{targetLabel}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {target.bonus && <span className="inline-flex items-center gap-1 rounded-full bg-amber-950 px-2 py-1 text-[11px] font-medium text-amber-300"><Sparkles size={12} /> {t.today.bonusFull}</span>}
            {log?.status === 'minimum' && <span className="rounded-full bg-sky-950 px-2 py-1 text-[11px] text-sky-300">{t.today.minimumBadge}</span>}
          </div>
        </div>
        {habit.scheduled_time && <span className="flex shrink-0 items-center gap-1 text-xs text-zinc-500"><Clock3 size={13} />{habit.time_rule === 'before_time' ? '≤ ' : ''}{habit.scheduled_time}</span>}
      </div>

      {habit.type === 'boolean' && <button type="button" disabled={saving} onClick={() => { if (complete) { void onDelete().catch((reason: Error) => setError(reason.message)); } else { void save(1, undefined, habit.time_rule === 'before_time' ? localTimeNow() : undefined); } }} className="mt-4 w-full rounded-xl border border-zinc-700 px-3 py-2.5 text-sm font-medium text-zinc-200 hover:border-emerald-600 hover:text-emerald-300 disabled:opacity-50">{complete ? t.today.undoCheckin : habit.time_rule === 'before_time' ? t.today.logOnTime : t.today.markDone}</button>}

      {habit.type === 'count' && <div className="mt-4 flex items-center gap-2">
        <button type="button" onClick={() => changeValue(actualValue - 1)} disabled={saving || actualValue <= 0} aria-label={fill(t.today.decreaseAria, { title: habit.title })} className="rounded-lg border border-zinc-700 p-2 text-zinc-300 disabled:opacity-30"><Minus size={16} /></button>
        <input type="number" min="0" step="1" value={actualValue} onChange={(event) => { if (event.target.value !== '') changeValue(Number(event.target.value)); }} aria-label={fill(t.today.amountAria, { title: habit.title })} className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-center text-white" />
        <button type="button" onClick={() => changeValue(actualValue + 1)} disabled={saving} aria-label={fill(t.today.increaseAria, { title: habit.title })} className="rounded-lg border border-zinc-700 p-2 text-zinc-300"><Plus size={16} /></button>
        <button type="button" disabled={saving || actualValue === 0} onClick={() => save(actualValue)} className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-zinc-950 disabled:opacity-40">{t.common.save}</button>
      </div>}

      {habit.type === 'duration' && <div className="mt-4 space-y-3">
        <div className="flex items-center gap-2">
          <input type="number" min="0" value={actualValue} onChange={(event) => { if (event.target.value !== '') changeValue(Number(event.target.value)); }} aria-label={fill(t.today.durationAria, { title: habit.title })} className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white" />
          <span className="text-sm text-zinc-500">{habit.unit}</span>
          <button type="button" disabled={saving || actualValue === 0} onClick={() => save(actualValue)} className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-200 disabled:opacity-40">{t.common.save}</button>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setTimerOpen(true)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-zinc-950"><Play size={15} /> {fill(t.today.startSeconds, { seconds: habit.target_value })}</button>
          <button type="button" disabled={complete || saving} onClick={() => { void onSave({ habit_id: habit.id, log_date: logDate, status: 'minimum', actual_value: 0, note: log?.note }).catch((reason: Error) => setError(reason.message)); }} className="rounded-lg border border-sky-900 px-3 py-2 text-xs text-sky-300 disabled:opacity-30">{t.today.minimumDone}</button>
        </div>
      </div>}

      {habit.type === 'count' && <input type="text" value={note ?? log?.note ?? ''} onChange={(event) => setNote(event.target.value)} maxLength={160} placeholder={t.today.notePlaceholder} aria-label={fill(t.today.noteAria, { title: habit.title })} className="mt-3 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600" />}
      {log?.note && habit.type !== 'count' && <p className="mt-3 text-xs text-zinc-500">{fill(t.today.noteLabel, { note: log.note })}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
      {timerOpen && <HabitTimerModal habit={habit} onClose={() => setTimerOpen(false)} onSave={(seconds) => save(seconds)} />}
    </article>
  );
}
