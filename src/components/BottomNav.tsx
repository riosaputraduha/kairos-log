import { CalendarCheck2, ChartNoAxesColumnIncreasing, ListChecks, Settings } from 'lucide-react';

export type Tab = 'today' | 'progress' | 'habits' | 'settings';

const tabs = [
  { id: 'today', label: 'Hari Ini', icon: CalendarCheck2 },
  { id: 'progress', label: 'Progres', icon: ChartNoAxesColumnIncreasing },
  { id: 'habits', label: 'Habit', icon: ListChecks },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
] as const;

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export default function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto grid max-w-lg grid-cols-4">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => onChange(id)} aria-current={active === id ? 'page' : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] transition-colors ${active === id ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <Icon size={21} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
