import { useState } from 'react';
import { BellRing, DatabaseBackup, Settings, X } from 'lucide-react';
import { exportAllData } from '../data/backup';
import { getBackupRecency } from '../domain/backupStatus';
import { useLanguage } from '../i18n/LanguageContext';
import { fill } from '../i18n/translations';

interface BackupReminderCardProps {
  lastBackupAt: string | null;
  /** `today` menampilkan aksi cepat Export JSON + buka Pengaturan; `settings` cukup pesan dan tutup. */
  variant: 'today' | 'settings';
  onDismiss: () => void;
  onExported?: (exportedAt: string, message: string) => void;
  onOpenSettings?: () => void;
}

export default function BackupReminderCard({
  lastBackupAt,
  variant,
  onDismiss,
  onExported,
  onOpenSettings,
}: BackupReminderCardProps) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const recency = getBackupRecency(lastBackupAt);
  const message = recency.kind === 'daysAgo' ? fill(t.backup.stale, { days: recency.days }) : t.backup.never;
  const titleId = `backup-reminder-title-${variant}`;

  async function handleExport() {
    setBusy(true);
    setError('');
    try {
      const { exportedAt, fileName } = await exportAllData();
      onExported?.(exportedAt, fill(t.backup.success, { fileName }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.backup.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby={titleId} className="rounded-2xl border border-amber-900/60 bg-amber-950/20 p-4">
      <div className="flex items-start gap-3">
        <BellRing size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-amber-100" />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-sm font-semibold text-amber-100">{t.backup.title}</h2>
          <p className="mt-1 text-sm text-zinc-300">{message}</p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">{t.backup.hint}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.backup.dismiss}
          title={t.backup.dismiss}
          className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {variant === 'today' && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleExport()}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
          >
            <DatabaseBackup size={16} aria-hidden="true" />
            {busy ? t.settings.processing : t.backup.exportNow}
          </button>
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-2 text-sm font-medium text-zinc-200 hover:border-emerald-500"
            >
              <Settings size={16} aria-hidden="true" />
              {t.backup.openSettings}
            </button>
          )}
        </div>
      )}

      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </section>
  );
}
