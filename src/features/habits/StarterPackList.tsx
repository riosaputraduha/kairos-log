import { useState } from 'react';
import { habitRepository } from '../../data/dexieRepository';
import { useLanguage } from '../../i18n/LanguageContext';
import { fill } from '../../i18n/translations';
import { applyStarterPack, getStarterPacks } from './starterPacks';

interface StarterPackListProps { onApplied: () => void | Promise<void> }

export default function StarterPackList({ onApplied }: StarterPackListProps) {
  const { locale, t } = useLanguage();
  const packs = getStarterPacks(locale);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  async function apply(id: string) {
    const pack = packs.find((item) => item.id === id);
    if (!pack) return;
    setBusyId(id);
    setStatus(null);
    try {
      const result = await applyStarterPack(habitRepository, pack);
      setStatus({
        kind: 'ok',
        text: result.createdHabits > 0
          ? fill(t.starter.applied, { created: result.createdHabits })
          : t.starter.alreadyApplied,
      });
      await onApplied();
    } catch (reason) {
      setStatus({ kind: 'error', text: reason instanceof Error ? reason.message : t.starter.failed });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">{t.starter.title}</p>
        <p className="mt-1 text-sm text-zinc-500">{t.starter.subtitle}</p>
      </div>
      {status && (
        <p role="status" aria-live="polite" className={`rounded-xl border p-3 text-sm ${status.kind === 'ok' ? 'border-emerald-800 bg-emerald-950/40 text-emerald-200' : 'border-red-900 bg-red-950/30 text-red-300'}`}>
          {status.text}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {packs.map(({ id, icon: Icon, name, description, habits }) => (
          <article key={id} className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <div className="flex items-center gap-2"><Icon size={18} className="text-emerald-400" /><h3 className="font-medium text-white">{name}</h3></div>
            <p className="mt-1 text-xs text-zinc-500">{description}</p>
            <ul className="mt-3 flex-1 space-y-1 text-xs text-zinc-400">
              {habits.map((habit) => <li key={habit.title}>· {habit.title}</li>)}
            </ul>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-xs text-zinc-600">{fill(t.starter.habitsCount, { count: habits.length })}</span>
              <button type="button" disabled={busyId !== null} onClick={() => void apply(id)} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 disabled:opacity-40">
                {busyId === id ? t.starter.applying : t.starter.apply}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
