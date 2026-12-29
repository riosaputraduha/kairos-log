import { useEffect, useRef } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { useLanguage } from '../i18n/LanguageContext';

const UPDATE_CHECK_INTERVAL_MS = 60_000;

export default function PwaStatusBanner() {
  const { t } = useLanguage();
  const { canInstall, promptInstall, dismiss } = usePwaInstall();
  const registrationRef = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const lastCheckRef = useRef(0);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      registrationRef.current = registration;
    },
  });

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastCheckRef.current < UPDATE_CHECK_INTERVAL_MS) return;
      lastCheckRef.current = now;
      void registrationRef.current?.update();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (!needRefresh && !canInstall) return null;

  const isUpdate = needRefresh;
  const title = isUpdate ? t.pwa.updateTitle : t.pwa.installTitle;
  const description = isUpdate ? t.pwa.updateDesc : t.pwa.installDesc;
  const actionLabel = isUpdate ? t.pwa.updateAction : t.pwa.installAction;
  const Icon = isUpdate ? RefreshCw : Download;

  return (
    <div data-pwa-banner className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 px-4 pb-2">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto mx-auto flex max-w-lg items-start gap-3 rounded-2xl border border-emerald-500/40 bg-white p-3 text-zinc-900 shadow-lg dark:bg-zinc-900 dark:text-zinc-100"
      >
        <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => void (isUpdate ? updateServiceWorker(true) : promptInstall())}
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              {actionLabel}
            </button>
            <button
              type="button"
              onClick={() => (isUpdate ? setNeedRefresh(false) : dismiss())}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {t.pwa.later}
            </button>
          </div>
        </div>
        <button
          type="button"
          aria-label={t.pwa.later}
          onClick={() => (isUpdate ? setNeedRefresh(false) : dismiss())}
          className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
