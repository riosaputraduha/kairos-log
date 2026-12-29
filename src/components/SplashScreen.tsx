import { useEffect, useState } from 'react';

const KEY = 'kairos_splash_shown';

export default function SplashScreen() {
  const [visible, setVisible] = useState(() => {
    try {
      if (sessionStorage.getItem(KEY)) return false;
    } catch {
      /* storage blocked: still show once per load */
    }
    return typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    const leave = setTimeout(() => setLeaving(true), 1000);
    const hide = setTimeout(() => setVisible(false), 1250);
    return () => {
      clearTimeout(leave);
      clearTimeout(hide);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`splash fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#09090b] ${
        leaving ? 'splash-leave pointer-events-none' : ''
      }`}
    >
      <img src="/icons/icon-192x192.png" alt="" className="splash-logo h-24 w-24 rounded-3xl" />
      <span className="splash-text text-lg font-semibold tracking-wide text-white">Kairos</span>
    </div>
  );
}
