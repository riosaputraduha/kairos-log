import { CalendarCheck2, ChartNoAxesColumnIncreasing, ListChecks, Settings } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export type Tab = 'today' | 'progress' | 'habits' | 'settings';

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export default function BottomNav({ active, onChange }: BottomNavProps) {
  const { t } = useLanguage();

  const tabs = [
    { id: 'today', label: t.nav.today, icon: CalendarCheck2 },
    { id: 'progress', label: t.nav.progress, icon: ChartNoAxesColumnIncreasing },
    { id: 'habits', label: t.nav.habits, icon: ListChecks },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ] as const;

  return (
    <nav
      aria-label={t.common.mainNav}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={active === id ? 'page' : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
              active === id ? 'text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Icon size={21} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}