import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatISODate } from '../../i18n/format';
import { fill } from '../../i18n/translations';
import type { HeatmapDay } from './progressStats';

const colors = ['var(--heat-0)', 'var(--heat-1)', 'var(--heat-2)', 'var(--heat-3)', 'var(--heat-4)'];

export default function ContributionHeatmap({ days }: { days: HeatmapDay[] }) {
  const { intlLocale, t } = useLanguage();
  const [selected, setSelected] = useState(days.length - 1);
  const [showTable, setShowTable] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const active = days[Math.min(selected, days.length - 1)];
  const levels = [t.heatmap.level0, t.heatmap.level1, t.heatmap.level2, t.heatmap.level3, t.heatmap.level4];
  const format = (date: string) =>
    formatISODate(date, intlLocale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  function moveScroll(direction: -1 | 1) {
    scrollRef.current?.scrollBy({ left: direction * 300, behavior: 'smooth' });
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="heatmap-title">
      <div className="flex items-start justify-between gap-3"><div><h2 id="heatmap-title" className="font-semibold text-white">{t.heatmap.title}</h2><p className="mt-1 text-xs text-zinc-500">{t.heatmap.desc}</p></div><div className="flex gap-1"><button type="button" aria-label={t.heatmap.scrollLeft} onClick={() => moveScroll(-1)} className="grid size-9 place-items-center rounded-lg border border-zinc-700 text-zinc-300"><ChevronLeft size={17} /></button><button type="button" aria-label={t.heatmap.scrollRight} onClick={() => moveScroll(1)} className="grid size-9 place-items-center rounded-lg border border-zinc-700 text-zinc-300"><ChevronRight size={17} /></button></div></div>
      <div ref={scrollRef} className="mt-4 overflow-x-auto pb-2" tabIndex={0} role="region" aria-label={t.heatmap.regionAria}>
        <div className="grid w-[1028px] grid-flow-col grid-rows-7 gap-[2px]">
          {days.map((day, index) => <button key={day.date} type="button" onClick={() => setSelected(index)} onFocus={() => setSelected(index)} aria-label={fill(t.heatmap.cellAria, { date: format(day.date), completed: day.completed, total: day.total, level: levels[day.level] })} aria-pressed={selected === index} className={`size-4 rounded-[2px] border border-transparent ${selected === index ? 'ring-2 ring-emerald-300 ring-offset-2 ring-offset-zinc-900' : 'hover:border-zinc-400'}`} style={{ backgroundColor: colors[day.level] }} />)}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-zinc-500"><span>{fill(t.heatmap.selectedSummary, { date: format(active.date), completed: active.completed, total: active.total })}</span><span className="flex items-center gap-1" aria-label={t.heatmap.legendAria}>{colors.map((color, index) => <span key={levels[index]} className="size-3 rounded-[2px]" style={{ backgroundColor: color }} title={levels[index]} />)}</span></div>
      <button type="button" onClick={() => setShowTable(!showTable)} aria-expanded={showTable} className="mt-3 text-sm text-emerald-400 underline underline-offset-4">{showTable ? t.heatmap.hideTable : t.heatmap.showTable}</button>
      {showTable && <div className="mt-3 max-h-72 overflow-auto"><table className="w-full text-left text-xs text-zinc-300"><caption className="sr-only">{t.heatmap.caption}</caption><thead className="sticky top-0 bg-zinc-900"><tr><th className="p-2">{t.heatmap.dateColumn}</th><th className="p-2">{t.heatmap.completedColumn}</th><th className="p-2">{t.heatmap.levelColumn}</th></tr></thead><tbody>{days.filter((day) => day.completed > 0).map((day) => <tr key={day.date} className="border-t border-zinc-800"><td className="p-2">{format(day.date)}</td><td className="p-2">{day.completed}/{day.total}</td><td className="p-2">{levels[day.level]}</td></tr>)}</tbody></table>{days.every((day) => day.completed === 0) && <p className="p-3 text-sm text-zinc-500">{t.heatmap.empty}</p>}</div>}
    </section>
  );
}
