import { useEffect, useRef, useState } from 'react';
import BottomNav, { type Tab } from './components/BottomNav';
import PwaStatusBanner from './components/PwaStatusBanner';
import SplashScreen from './components/SplashScreen';
import { DEFAULT_SETTINGS, habitRepository } from './data/dexieRepository';
import type { AppSettings } from './domain/types';
import TodayPage from './features/today/TodayPage';
import ProgressPage from './features/progress/ProgressPage';
import HabitsPage from './features/habits/HabitsPage';
import SettingsPage from './features/settings/SettingsPage';

export default function App() {
  const [tab, setTab] = useState<Tab>('today');
  const [revision, setRevision] = useState(0);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    void habitRepository.getSettings().then((next) => { if (mounted.current) setSettings(next); });
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.style.colorScheme = settings.theme;
  }, [settings.theme]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100">
      <SplashScreen />
      <main className="mx-auto w-full max-w-lg px-4 pb-28 pt-5 sm:px-6">
        {tab === 'today' && <TodayPage key={revision} onOpenHabits={() => setTab('habits')} onOpenSettings={() => setTab('settings')} />}
        {tab === 'progress' && <ProgressPage key={revision} />}
        {tab === 'habits' && <HabitsPage key={revision} onChanged={() => setRevision((value) => value + 1)} />}
        {tab === 'settings' && <SettingsPage settings={settings} onChange={setSettings} />}
      </main>
      <PwaStatusBanner />
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
