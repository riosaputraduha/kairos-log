import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, X } from 'lucide-react';
import type { Habit } from '../domain/types';
import { useLanguage } from '../i18n/LanguageContext';
import { fill } from '../i18n/translations';

interface HabitTimerModalProps {
  habit: Habit;
  onClose: () => void;
  onSave: (actualValue: number) => Promise<void>;
}

export default function HabitTimerModal({ habit, onClose, onSave }: HabitTimerModalProps) {
  const { t } = useLanguage();
  const [selectedDuration, setSelectedDuration] = useState(habit.target_value);
  const [secondsLeft, setSecondsLeft] = useState(habit.target_value);
  const [running, setRunning] = useState(false);
  const [endAt, setEndAt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const elapsed = selectedDuration - secondsLeft;
  const progress = selectedDuration === 0 ? 0 : elapsed / selectedDuration * 100;

  useEffect(() => {
    closeRef.current?.focus();
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const buttons = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled)');
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
      previousFocus?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) setRunning(false);
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [running, endAt]);

  function chooseDuration(duration: number) {
    setSelectedDuration(duration);
    setSecondsLeft(duration);
    setRunning(false);
  }

  function toggleTimer() {
    if (running) {
      setSecondsLeft(Math.max(0, Math.ceil((endAt - Date.now()) / 1000)));
      setRunning(false);
      return;
    }
    const remaining = secondsLeft === 0 ? selectedDuration : secondsLeft;
    setSecondsLeft(remaining);
    setEndAt(Date.now() + remaining * 1000);
    setRunning(true);
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      await onSave(elapsed);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.timer.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');

  return (
    <div className="fixed inset-0 z-50 grid items-end bg-black/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="timer-title" className="mx-auto w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-medium uppercase tracking-widest text-emerald-400">{t.timer.focusTitle}</p><h2 id="timer-title" className="mt-1 text-xl font-semibold text-white">{habit.title}</h2></div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t.timer.close} className="rounded-full p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"><X size={20} /></button>
        </div>
        <div className="my-7 text-center">
          <div className="font-mono text-6xl font-semibold tracking-tight text-white" role="timer" aria-live="off">{minutes}:{seconds}</div>
          <p className="mt-2 text-sm text-zinc-400">{fill(t.timer.recorded, { value: elapsed, unit: habit.unit ?? t.timer.unitDefault })}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-emerald-400 transition-[width]" style={{ width: `${progress}%` }} /></div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => chooseDuration(habit.target_value)} className={`rounded-xl border px-3 py-2 text-sm ${selectedDuration === habit.target_value ? 'border-emerald-500 bg-emerald-950 text-emerald-300' : 'border-zinc-700 text-zinc-400'}`}>{fill(t.timer.target, { seconds: habit.target_value })}</button>
          {habit.target_max && habit.target_max > habit.target_value && <button type="button" onClick={() => chooseDuration(habit.target_max!)} className={`rounded-xl border px-3 py-2 text-sm ${selectedDuration === habit.target_max ? 'border-amber-500 bg-amber-950 text-amber-300' : 'border-zinc-700 text-zinc-400'}`}>{fill(t.timer.bonus, { seconds: habit.target_max })}</button>}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={toggleTimer} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-zinc-950 hover:bg-emerald-400">
            {running ? <Pause size={18} /> : <Play size={18} />}{running ? t.timer.pause : elapsed > 0 ? t.timer.resume : t.timer.start}
          </button>
          <button type="button" disabled={elapsed === 0 || saving} onClick={save} className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-3 font-medium text-white hover:bg-zinc-800 disabled:opacity-40"><Square size={16} />{saving ? t.common.saving : t.common.save}</button>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
      </section>
    </div>
  );
}
