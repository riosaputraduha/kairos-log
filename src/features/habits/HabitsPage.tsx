import { useCallback, useEffect, useRef, useState } from 'react';
import { Archive, ArrowDown, ArrowUp, ChevronDown, FolderPlus, Pencil, Plus, Target, Trash2, X } from 'lucide-react';
import StarterPackList from './StarterPackList';
import { habitRepository } from '../../data/dexieRepository';
import type { Category, Dream, Habit } from '../../domain/types';
import type { CategoryInput, DreamInput, HabitInput } from '../../data/repository';
import { useLanguage } from '../../i18n/LanguageContext';
import { weekdayShortLabels } from '../../i18n/format';
import { fill } from '../../i18n/translations';

const field = 'mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600';
const label = 'block text-sm text-zinc-300';

interface HabitsPageProps { onChanged: () => void }
type FormState = { kind: 'category' | 'dream' | 'habit'; item?: Category | Dream | Habit } | null;

/** Field lanjutan yang punya nilai — dasar field `sort_order` karena selalu terisi. */
function hasAdvancedValues(habit: Habit): boolean {
  return Boolean(habit.dream_id || habit.tiny_version || habit.scheduled_time || habit.time_rule !== 'none' || habit.checkin_offset !== 0 || habit.external_url || habit.is_archived);
}

export default function HabitsPage({ onChanged }: HabitsPageProps) {
  const { intlLocale, t } = useLanguage();
  const days = weekdayShortLabels(intlLocale);
  const statusLabels = { active: t.habits.statusActive, achieved: t.habits.statusAchieved, paused: t.habits.statusPaused };
  const [categories, setCategories] = useState<Category[]>([]);
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [form, setForm] = useState<FormState>(null);
  const [draft, setDraft] = useState<Record<string, string | number | boolean | number[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [newCategoryOpen, setNewCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const load = useCallback(async () => {
    try {
      const [nextCategories, nextDreams, nextHabits] = await Promise.all([
        habitRepository.listCategories(), habitRepository.listDreams(), habitRepository.listHabits(),
      ]);
      setCategories(nextCategories);
      setDreams(nextDreams);
      setHabits(nextHabits);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.common.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!form) return;
    previousFocus.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setForm(null);
      if (event.key === 'Tab') {
        const items = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)');
        if (!items?.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = previous; previousFocus.current?.focus(); };
  }, [form]);

  async function open(kind: NonNullable<FormState>['kind'], item?: Category | Dream | Habit) {
    setError('');
    setNewCategoryOpen(false);
    setNewCategoryName('');
    setAdvancedOpen(kind === 'habit' && item !== undefined && 'target_value' in item && hasAdvancedValues(item));
    let currentCategories = categories;
    if (kind === 'habit' && currentCategories.length === 0) {
      try {
        await habitRepository.saveCategory({ name: t.habits.defaultCategoryName, color: '#10b981', icon: 'Star', sort_order: 0 });
        currentCategories = await habitRepository.listCategories();
        setCategories(currentCategories);
      } catch (reason) { setError(reason instanceof Error ? reason.message : t.habits.saveFailed); }
    }
    setForm({ kind, item });
    if (kind === 'category') setDraft(item ? { ...item } : { name: '', color: '#10b981', icon: 'Star', sort_order: categories.length });
    if (kind === 'dream') setDraft(item ? { ...item } : { title: '', why_statement: '', target_date: '', status: 'active' });
    if (kind === 'habit') setDraft(item && 'target_value' in item ? { ...item, dream_id: item.dream_id ?? '', scheduled_time: item.scheduled_time ?? '', target_max: item.target_max ?? '', tiny_version: item.tiny_version ?? '', external_url: item.external_url ?? '', unit: item.unit ?? '' } : {
      category_id: currentCategories[0]?.id ?? '', dream_id: '', title: '', tiny_version: '', type: 'boolean', target_value: 1,
      target_max: '', unit: '', scheduled_time: '', time_rule: 'none', checkin_offset: 0,
      schedule_days: [1, 2, 3, 4, 5, 6, 7], external_url: '', is_archived: false, sort_order: habits.length,
    });
  }

  async function quickAddCategory() {
    const name = newCategoryName.trim();
    if (!name) return;
    setSaving(true);
    setError('');
    try {
      const saved = await habitRepository.saveCategory({ name, color: '#10b981', icon: 'Star', sort_order: categories.length });
      await load();
      change('category_id', saved.id);
      setNewCategoryName('');
      setNewCategoryOpen(false);
    } catch (reason) { setError(reason instanceof Error ? reason.message : t.habits.saveFailed); }
    finally { setSaving(false); }
  }

  function change(key: string, value: string | number | boolean | number[]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function move(habit: Habit, direction: -1 | 1) {
    const sameCategory = habits.filter((item) => item.category_id === habit.category_id && item.is_archived === habit.is_archived);
    const index = sameCategory.findIndex((item) => item.id === habit.id);
    const other = sameCategory[index + direction];
    if (!other) return;
    setSaving(true);
    setError('');
    try {
      await habitRepository.saveHabit({ ...habit, sort_order: other.sort_order }, habit.id);
      await habitRepository.saveHabit({ ...other, sort_order: habit.sort_order }, other.id);
      await load();
      onChanged();
    } catch (reason) { setError(reason instanceof Error ? reason.message : t.habits.reorderFailed); }
    finally { setSaving(false); }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError('');
    if (form.kind === 'habit' && (draft.schedule_days as number[]).length === 0) { setError(t.habits.selectDayError); setSaving(false); return; }
    try {
      if (form.kind === 'category') {
        const input: CategoryInput = { name: String(draft.name).trim(), color: String(draft.color), icon: String(draft.icon).trim() || 'Star', sort_order: Number(draft.sort_order) };
        await habitRepository.saveCategory(input, form.item?.id);
      } else if (form.kind === 'dream') {
        const input: DreamInput = { title: String(draft.title).trim(), why_statement: String(draft.why_statement).trim() || undefined, target_date: (draft.target_date || undefined) as DreamInput['target_date'], status: draft.status as DreamInput['status'] };
        await habitRepository.saveDream(input, form.item?.id);
      } else {
        const type = draft.type as HabitInput['type'];
        const input: HabitInput = {
          category_id: String(draft.category_id), dream_id: draft.dream_id ? String(draft.dream_id) : undefined,
          title: String(draft.title).trim(), tiny_version: String(draft.tiny_version).trim() || undefined, type,
          target_value: type === 'boolean' ? 1 : Number(draft.target_value),
          target_max: draft.target_max === '' || draft.target_max === undefined ? undefined : Number(draft.target_max),
          unit: String(draft.unit).trim() || undefined, scheduled_time: String(draft.scheduled_time) || undefined,
          time_rule: draft.time_rule as HabitInput['time_rule'], checkin_offset: Number(draft.checkin_offset) as 0 | -1,
          schedule_days: draft.schedule_days as number[], external_url: String(draft.external_url).trim() || undefined,
          is_archived: Boolean(draft.is_archived), sort_order: Number(draft.sort_order),
        };
        await habitRepository.saveHabit(input, form.item?.id);
      }
      setForm(null);
      await load();
      onChanged();
    } catch (reason) { setError(reason instanceof Error ? reason.message : t.habits.saveFailed); }
    finally { setSaving(false); }
  }

  async function remove(kind: 'category' | 'dream' | 'habit', id: string, message: string) {
    if (!window.confirm(message)) return;
    setSaving(true);
    setError('');
    try {
      if (kind === 'category') await habitRepository.deleteCategory(id);
      else if (kind === 'dream') await habitRepository.deleteDream(id);
      else await habitRepository.deleteHabit(id);
      await load();
      onChanged();
    } catch (reason) { setError(reason instanceof Error ? reason.message : t.habits.deleteFailed); }
    finally { setSaving(false); }
  }

  async function toggleArchive(habit: Habit) {
    setSaving(true);
    setError('');
    try {
      await habitRepository.saveHabit({ ...habit, is_archived: !habit.is_archived }, habit.id);
      await load();
      onChanged();
    } catch (reason) { setError(reason instanceof Error ? reason.message : t.habits.archiveFailed); }
    finally { setSaving(false); }
  }

  if (loading) return <p role="status" className="grid min-h-[60vh] place-items-center text-sm text-zinc-500">{t.habits.loading}</p>;

  const dialogTitle = form
    ? form.item
      ? form.kind === 'habit' ? t.habits.editHabit : form.kind === 'dream' ? t.habits.editDream : t.habits.editCategory
      : form.kind === 'habit' ? t.habits.addHabit : form.kind === 'dream' ? t.habits.addDream : t.habits.addCategory
    : '';

  return (
    <div className="space-y-7">
      <header className="pt-2"><p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">{t.habits.kicker}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">{t.habits.title}</h1><p className="mt-2 text-sm text-zinc-500">{t.habits.subtitle}</p></header>
      {error && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}

      <section aria-labelledby="dreams-title" className="space-y-3">
        <div className="flex items-center justify-between"><h2 id="dreams-title" className="text-lg font-semibold text-white">{t.habits.dreams}</h2><button type="button" onClick={() => open('dream')} className="flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-200"><Plus size={16} /> {t.common.add}</button></div>
        {dreams.length === 0 ? <Empty icon={<Target size={24} />} text={t.habits.dreamsEmpty} /> : dreams.map((dream) => <article key={dream.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="flex items-start justify-between gap-3"><div><h3 className="font-medium text-white">{dream.title}</h3><span className="mt-1 block text-xs text-zinc-500">{statusLabels[dream.status]}{dream.target_date ? fill(t.habits.targetDate, { date: dream.target_date }) : ''}</span></div><div className="flex gap-1"><IconButton label={t.habits.editDream} onClick={() => open('dream', dream)}><Pencil size={16} /></IconButton><IconButton label={t.habits.deleteDream} onClick={() => void remove('dream', dream.id, fill(t.habits.deleteDreamConfirm, { title: dream.title }))}><Trash2 size={16} /></IconButton></div></div>
          {dream.why_statement && <p className="mt-3 text-sm leading-relaxed text-zinc-400">{dream.why_statement}</p>}
        </article>)}
      </section>

      <section aria-labelledby="categories-title" className="space-y-3">
        <div className="flex items-center justify-between"><h2 id="categories-title" className="text-lg font-semibold text-white">{t.habits.categories}</h2><button type="button" onClick={() => open('category')} className="flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-200"><FolderPlus size={16} /> {t.common.add}</button></div>
        {categories.length === 0 ? <Empty text={t.habits.categoriesEmpty} /> : categories.map((category) => <div key={category.id} className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3"><span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: category.color }} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{category.name}</p><p className="text-xs text-zinc-500">{category.icon} · {fill(t.habits.orderLabel, { order: category.sort_order })}</p></div><IconButton label={t.habits.editCategory} onClick={() => open('category', category)}><Pencil size={16} /></IconButton><IconButton label={t.habits.deleteCategory} onClick={() => void remove('category', category.id, fill(t.habits.deleteCategoryConfirm, { name: category.name }))}><Trash2 size={16} /></IconButton></div>)}
        {categories.length === 0 && habits.length === 0 && <StarterPackList onApplied={async () => { await load(); onChanged(); }} />}
      </section>

      <section aria-labelledby="habits-title" className="space-y-3">
        <div className="flex items-center justify-between"><h2 id="habits-title" className="text-lg font-semibold text-white">{t.habits.habitsTitle}</h2><button type="button" disabled={categories.length === 0} onClick={() => open('habit')} className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-40"><Plus size={16} /> {t.common.add}</button></div>
        {habits.length === 0 ? <Empty text={t.habits.habitsEmpty} /> : habits.map((habit) => {
          const index = habits.filter((item) => item.category_id === habit.category_id && item.is_archived === habit.is_archived).findIndex((item) => item.id === habit.id);
          const groupSize = habits.filter((item) => item.category_id === habit.category_id && item.is_archived === habit.is_archived).length;
          return <article key={habit.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-medium text-white">{habit.title}</h3><p className="mt-1 text-xs text-zinc-500">{categories.find((category) => category.id === habit.category_id)?.name ?? t.habits.categoryMissing} · {habit.type} · {habit.target_value}{habit.target_max ? `–${habit.target_max}` : ''} {habit.unit ?? ''}</p></div><div className="flex shrink-0 gap-1"><IconButton label={t.habits.moveUp} disabled={saving || index <= 0} onClick={() => void move(habit, -1)}><ArrowUp size={16} /></IconButton><IconButton label={t.habits.moveDown} disabled={saving || index === groupSize - 1} onClick={() => void move(habit, 1)}><ArrowDown size={16} /></IconButton><IconButton label={t.habits.editHabit} onClick={() => open('habit', habit)}><Pencil size={16} /></IconButton><IconButton label={habit.is_archived ? t.habits.activateHabit : t.habits.archiveHabit} onClick={() => void toggleArchive(habit)}><Archive size={16} /></IconButton><IconButton label={t.habits.deleteHabit} onClick={() => void remove('habit', habit.id, fill(t.habits.deleteHabitConfirm, { title: habit.title }))}><Trash2 size={16} /></IconButton></div></div>
            <p className="mt-2 text-sm text-zinc-500">{habit.is_archived ? t.habits.archived : fill(t.habits.activeDays, { days: habit.schedule_days.map((day) => days[day - 1]).join(', ') })}</p>
            {habit.tiny_version && <p className="mt-2 text-xs leading-relaxed text-zinc-500">{fill(t.today.minimumVersion, { version: habit.tiny_version })}</p>}
          </article>;
        })}
      </section>

      {form && <div ref={dialogRef} className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setForm(null); }}>
        <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="editor-title" className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl sm:rounded-3xl">
          <div className="flex items-center justify-between"><h2 id="editor-title" className="text-xl font-semibold text-white">{dialogTitle}</h2><IconButton label={t.common.closeForm} onClick={() => setForm(null)}><X size={20} /></IconButton></div>
          <div className="mt-5 space-y-4">
            {form.kind === 'category' && <>
              <label className={label}>{t.habits.name}<input required autoFocus maxLength={80} value={String(draft.name ?? '')} onChange={(event) => change('name', event.target.value)} className={field} /></label>
              <label className={label}>{t.habits.color}<input required type="color" value={String(draft.color ?? '#10b981')} onChange={(event) => change('color', event.target.value)} className={`${field} h-12`} /></label>
              <label className={label}>{t.habits.iconName}<input required value={String(draft.icon ?? '')} onChange={(event) => change('icon', event.target.value)} placeholder="Star" className={field} /></label>
              <label className={label}>{t.habits.order}<input required type="number" min="0" step="1" value={Number(draft.sort_order ?? 0)} onChange={(event) => change('sort_order', Number(event.target.value))} className={field} /></label>
            </>}
            {form.kind === 'dream' && <>
              <label className={label}>{t.habits.titleLabel}<input required autoFocus maxLength={160} value={String(draft.title ?? '')} onChange={(event) => change('title', event.target.value)} className={field} /></label>
              <label className={label}>{t.habits.why}<textarea rows={3} maxLength={1000} value={String(draft.why_statement ?? '')} onChange={(event) => change('why_statement', event.target.value)} className={field} /></label>
              <label className={label}>{t.habits.targetDateLabel}<input type="date" value={String(draft.target_date ?? '')} onChange={(event) => change('target_date', event.target.value)} className={field} /></label>
              <label className={label}>{t.habits.status}<select value={String(draft.status ?? 'active')} onChange={(event) => change('status', event.target.value)} className={field}><option value="active">{t.habits.statusActive}</option><option value="achieved">{t.habits.statusAchieved}</option><option value="paused">{t.habits.statusPaused}</option></select></label>
            </>}
            {form.kind === 'habit' && <>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">{t.habits.basicSection}</p>
              <label className={label}>{t.habits.habitTitle}<input required autoFocus maxLength={160} value={String(draft.title ?? '')} onChange={(event) => change('title', event.target.value)} className={field} /></label>
              <div>
                <label className={label}>{t.habits.categoryLabel}<select required value={String(draft.category_id ?? '')} onChange={(event) => change('category_id', event.target.value)} className={field}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                {newCategoryOpen ? <div className="mt-2 flex gap-2"><input autoFocus aria-label={t.habits.newCategoryName} placeholder={t.habits.newCategoryName} maxLength={80} value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} className={`${field} mt-0 flex-1`} /><button type="button" disabled={saving || !newCategoryName.trim()} onClick={() => void quickAddCategory()} className="rounded-xl bg-emerald-500 px-3 text-sm font-semibold text-zinc-950 disabled:opacity-40">{t.habits.newCategoryAdd}</button><button type="button" onClick={() => { setNewCategoryOpen(false); setNewCategoryName(''); }} className="rounded-xl border border-zinc-700 px-3 text-sm text-zinc-300">{t.habits.newCategoryCancel}</button></div> : <button type="button" onClick={() => setNewCategoryOpen(true)} className="mt-2 text-xs font-medium text-emerald-400 hover:text-emerald-300">{t.habits.newCategory}</button>}
              </div>
              <div className="grid grid-cols-2 gap-3"><label className={label}>{t.habits.type}<select value={String(draft.type)} onChange={(event) => change('type', event.target.value)} className={field}><option value="boolean">boolean</option><option value="count">count</option><option value="duration">duration</option></select></label>{draft.type !== 'boolean' ? <label className={label}>{t.habits.unit}<input maxLength={30} value={String(draft.unit ?? '')} onChange={(event) => change('unit', event.target.value)} className={field} /></label> : <div />}</div>
              <label className={label}>{t.habits.target}<input required disabled={draft.type === 'boolean'} type="number" min="0.01" step="any" value={Number(draft.target_value ?? 1)} onChange={(event) => change('target_value', Number(event.target.value))} className={field} /></label>
              <fieldset><legend className="text-sm text-zinc-300">{t.habits.activeDaysLabel}</legend><div className="mt-2 grid grid-cols-7 gap-1">{days.map((day, index) => { const value = index + 1; const selected = (draft.schedule_days as number[]).includes(value); return <label key={day} className={`cursor-pointer rounded-lg border px-1 py-2 text-center text-xs ${selected ? 'border-emerald-500 bg-emerald-950 text-emerald-300' : 'border-zinc-700 text-zinc-400'}`}><input type="checkbox" className="sr-only" checked={selected} onChange={() => change('schedule_days', selected ? (draft.schedule_days as number[]).filter((item) => item !== value) : [...(draft.schedule_days as number[]), value].sort())} />{day}</label>; })}</div></fieldset>
              <div className="border-t border-zinc-800 pt-4">
                <button type="button" aria-expanded={advancedOpen} onClick={() => setAdvancedOpen((value) => !value)} className="flex w-full items-center justify-between gap-2 text-left text-sm font-medium text-zinc-300">
                  <span className="flex items-center gap-2">{t.habits.advancedSection}{!advancedOpen && form.item && 'target_value' in form.item && hasAdvancedValues(form.item) && <span className="inline-block size-2 rounded-full bg-emerald-400" title={t.habits.advancedFilled} aria-label={t.habits.advancedFilled} role="img" />}</span>
                  <ChevronDown size={18} className={`shrink-0 transition-transform ${advancedOpen ? 'rotate-180' : ''}`} />
                </button>
                {advancedOpen && <div className="mt-4 space-y-4">
                  <label className={label}>{t.habits.dreamOptional}<select value={String(draft.dream_id ?? '')} onChange={(event) => change('dream_id', event.target.value)} className={field}><option value="">{t.habits.noDream}</option>{dreams.map((dream) => <option key={dream.id} value={dream.id}>{dream.title}</option>)}</select></label>
                  <label className={label}>{t.habits.minimumVersionLabel}<textarea rows={2} maxLength={500} value={String(draft.tiny_version ?? '')} onChange={(event) => change('tiny_version', event.target.value)} className={field} /></label>
                  <div className="grid grid-cols-2 gap-3"><label className={label}>{t.habits.scheduleTime}<input type="time" value={String(draft.scheduled_time ?? '')} onChange={(event) => change('scheduled_time', event.target.value)} className={field} /></label><label className={label}>{t.habits.timeRule}<select value={String(draft.time_rule)} onChange={(event) => change('time_rule', event.target.value)} className={field}><option value="none">{t.habits.timeRuleNone}</option><option value="before_time">{t.habits.timeRuleBefore}</option></select></label></div>
                  <p className="text-xs leading-relaxed text-zinc-500">{t.habits.scheduleHelper}</p>
                  <label className={label}>{t.habits.targetMax}<input type="number" min="0.01" step="any" value={String(draft.target_max ?? '')} onChange={(event) => change('target_max', event.target.value === '' ? '' : Number(event.target.value))} className={field} /></label>
                  <label className={label}>{t.habits.checkinLabel}<select value={Number(draft.checkin_offset)} onChange={(event) => change('checkin_offset', Number(event.target.value))} className={field}><option value={0}>{t.habits.sameDay}</option><option value={-1}>{t.habits.nextMorning}</option></select></label>
                  <label className={label}>{t.habits.externalLink}<input type="url" placeholder="https://…" value={String(draft.external_url ?? '')} onChange={(event) => change('external_url', event.target.value)} className={field} /></label>
                  <label className={label}>{t.habits.order}<input required type="number" min="0" step="1" value={Number(draft.sort_order ?? 0)} onChange={(event) => change('sort_order', Number(event.target.value))} className={field} /></label>
                  {form.item && <label className="flex items-center gap-3 text-sm text-zinc-300"><input type="checkbox" checked={Boolean(draft.is_archived)} onChange={(event) => change('is_archived', event.target.checked)} className="size-4 accent-emerald-500" /> {t.habits.archiveHabit}</label>}
                </div>}
              </div>
            </>}
          </div>
          <button type="submit" disabled={saving || (form.kind === 'habit' && (draft.schedule_days as number[]).length === 0)} className="mt-6 w-full rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-zinc-950 disabled:opacity-40">{saving ? t.common.saving : t.habits.saveChanges}</button>
        </form>
      </div>}
    </div>
  );
}

function Empty({ icon, text }: { icon?: React.ReactNode; text: string }) {
  return <div className="rounded-2xl border border-dashed border-zinc-700 p-5 text-center text-sm leading-relaxed text-zinc-500">{icon && <span className="mx-auto mb-2 block w-fit text-zinc-600">{icon}</span>}{text}</div>;
}

function IconButton({ label, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" aria-label={label} title={label} {...props} className="grid size-9 shrink-0 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30">{children}</button>;
}
