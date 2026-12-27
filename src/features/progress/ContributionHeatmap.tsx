import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WIB_TIME_ZONE } from '../../domain/dateUtils';
import type { HeatmapDay } from './progressStats';

const colors = ['var(--heat-0)', 'var(--heat-1)', 'var(--heat-2)', 'var(--heat-3)', 'var(--heat-4)'];
const levels = ['Belum selesai', '1–25% selesai', '26–50% selesai', '51–75% selesai', '76–100% selesai'];

export default function ContributionHeatmap({ days }: { days: HeatmapDay[] }) {
  const [selected, setSelected] = useState(days.length - 1);
  const [showTable, setShowTable] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const active = days[Math.min(selected, days.length - 1)];
  const format = (date: string) => new Intl.DateTimeFormat('id-ID', { timeZone: WIB_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00+07:00`));

  function moveScroll(direction: -1 | 1) {
    scrollRef.current?.scrollBy({ left: direction * 300, behavior: 'smooth' });
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="heatmap-title">
      <div className="flex items-start justify-between gap-3"><div><h2 id="heatmap-title" className="font-semibold text-white">365 hari terakhir</h2><p className="mt-1 text-xs text-zinc-500">Ketukan pada sel menampilkan rincian tanggal.</p></div><div className="flex gap-1"><button type="button" aria-label="Geser heatmap ke kiri" onClick={() => moveScroll(-1)} className="grid size-9 place-items-center rounded-lg border border-zinc-700 text-zinc-300"><ChevronLeft size={17} /></button><button type="button" aria-label="Geser heatmap ke kanan" onClick={() => moveScroll(1)} className="grid size-9 place-items-center rounded-lg border border-zinc-700 text-zinc-300"><ChevronRight size={17} /></button></div></div>
      <div ref={scrollRef} className="mt-4 overflow-x-auto pb-2" tabIndex={0} role="region" aria-label="Heatmap 365 hari; dapat digeser horizontal">
        <div className="grid w-[1028px] grid-flow-col grid-rows-7 gap-[2px]">
          {days.map((day, index) => <button key={day.date} type="button" onClick={() => setSelected(index)} onFocus={() => setSelected(index)} aria-label={`${format(day.date)}: ${day.completed} dari ${day.total} habit selesai, ${levels[day.level]}`} aria-pressed={selected === index} className={`size-4 rounded-[2px] border border-transparent ${selected === index ? 'ring-2 ring-emerald-300 ring-offset-2 ring-offset-zinc-900' : 'hover:border-zinc-400'}`} style={{ backgroundColor: colors[day.level] }} />)}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-zinc-500"><span>{format(active.date)}: {active.completed}/{active.total} selesai</span><span className="flex items-center gap-1" aria-label="Legenda intensitas">{colors.map((color, index) => <span key={levels[index]} className="size-3 rounded-[2px]" style={{ backgroundColor: color }} title={levels[index]} />)}</span></div>
      <button type="button" onClick={() => setShowTable(!showTable)} aria-expanded={showTable} className="mt-3 text-sm text-emerald-400 underline underline-offset-4">{showTable ? 'Sembunyikan' : 'Lihat'} tabel data</button>
      {showTable && <div className="mt-3 max-h-72 overflow-auto"><table className="w-full text-left text-xs text-zinc-300"><caption className="sr-only">Data heatmap 365 hari terakhir</caption><thead className="sticky top-0 bg-zinc-900"><tr><th className="p-2">Tanggal</th><th className="p-2">Selesai</th><th className="p-2">Tingkat</th></tr></thead><tbody>{days.filter((day) => day.completed > 0).map((day) => <tr key={day.date} className="border-t border-zinc-800"><td className="p-2">{format(day.date)}</td><td className="p-2">{day.completed}/{day.total}</td><td className="p-2">{levels[day.level]}</td></tr>)}</tbody></table>{days.every((day) => day.completed === 0) && <p className="p-3 text-sm text-zinc-500">Belum ada habit selesai pada rentang ini.</p>}</div>}
    </section>
  );
}
