import { useState } from 'react';
import { BookHeart, Save } from 'lucide-react';
import type { DailyReflection, ISODate } from '../../domain/types';
import { useLanguage } from '../../i18n/LanguageContext';

interface ReflectionFormProps {
  date: ISODate;
  initial?: DailyReflection;
  onSave: (reflection: Omit<DailyReflection, 'updated_at'>) => Promise<void>;
}

export default function ReflectionForm({ date, initial, onSave }: ReflectionFormProps) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState<Partial<Omit<DailyReflection, 'updated_at'>> | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const value = { ...initial, ...draft };

  const moods = [
    ['1', t.reflection.mood1],
    ['2', t.reflection.mood2],
    ['3', t.reflection.mood3],
    ['4', t.reflection.mood4],
    ['5', t.reflection.mood5],
  ] as const;

  const fields = [
    { key: 'gratitude' as const, label: t.reflection.gratitude, placeholder: t.reflection.gratitudePlaceholder },
    { key: 'spiritual_note' as const, label: t.reflection.spiritual, placeholder: t.reflection.spiritualPlaceholder },
    { key: 'tomorrow_focus' as const, label: t.reflection.focus, placeholder: t.reflection.focusPlaceholder },
  ];

  function update(field: keyof Omit<DailyReflection, 'log_date' | 'updated_at'>, text: string) {
    setDraft((current) => ({ ...current, [field]: text }));
    setMessage('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await onSave({
        log_date: date,
        gratitude: value.gratitude?.trim() || undefined,
        spiritual_note: value.spiritual_note?.trim() || undefined,
        tomorrow_focus: value.tomorrow_focus?.trim() || undefined,
        ...(value.mood ? { mood: value.mood } : {}),
      });
      setDraft(null);
      setMessage(t.reflection.saved);
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : t.reflection.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-center gap-2 text-violet-300"><BookHeart size={19} /><h2 className="font-semibold text-white">{t.reflection.title}</h2></div>
      <p className="mt-1 text-sm text-zinc-500">{t.reflection.subtitle}</p>
      <label className="mt-4 block text-sm text-zinc-300">{t.reflection.mood}
        <select value={value.mood ?? ''} onChange={(event) => setDraft((current) => ({ ...current, mood: event.target.value ? Number(event.target.value) : undefined }))} className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-white">
          <option value="">{t.reflection.moodPlaceholder}</option>
          {moods.map(([score, label]) => <option key={score} value={score}>{score} · {label}</option>)}
        </select>
      </label>
      {fields.map((field) => <label key={field.key} className="mt-4 block text-sm text-zinc-300">{field.label}
        <textarea value={value[field.key] ?? ''} onChange={(event) => update(field.key, event.target.value)} placeholder={field.placeholder} rows={2} maxLength={1000} className="mt-1.5 w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600" />
      </label>)}
      <button type="submit" disabled={saving} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 font-medium text-white hover:bg-violet-400 disabled:opacity-50"><Save size={17} />{saving ? t.common.saving : t.reflection.save}</button>
      {message && <p role="status" className="mt-3 text-sm text-zinc-400">{message}</p>}
    </form>
  );
}
