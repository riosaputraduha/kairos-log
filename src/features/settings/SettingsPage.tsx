import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Bug, Check, Code, DatabaseBackup, ExternalLink, Globe, Info, Moon, Save, Sun } from 'lucide-react';
import BackupReminderCard from '../../components/BackupReminderCard';
import {
  dismissBackupReminder,
  exportAllData,
  importAllData,
  isBackupReminderDismissed,
  readLastBackupAt,
} from '../../data/backup';
import { DEFAULT_SETTINGS, habitRepository } from '../../data/dexieRepository';
import { getBackupRecency, needsBackupReminder } from '../../domain/backupStatus';
import type { AppSettings } from '../../domain/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { fill } from '../../i18n/translations';
import { LOCALE_OPTIONS, type Locale } from '../../i18n/types';

interface SettingsPageProps {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
}

const REPO_URL = 'https://github.com/riosaputraduha/kairos-log';
const ISSUES_NEW_URL = `${REPO_URL}/issues/new`;
const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;

function isStandaloneMode(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export default function SettingsPage({ settings, onChange }: SettingsPageProps) {
  const { locale, intlLocale, setLocale, t } = useLanguage();
  const [motto, setMotto] = useState(settings.daily_motto);
  const [graceDays, setGraceDays] = useState(settings.grace_days_per_week);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const [habitCount, setHabitCount] = useState(0);
  const [reminderDismissed, setReminderDismissed] = useState(isBackupReminderDismissed);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMotto(settings.daily_motto);
    setGraceDays(settings.grace_days_per_week);
  }, [settings]);

  useEffect(() => {
    let active = true;
    void habitRepository
      .listHabits()
      .then((habits) => {
        if (active) setHabitCount(habits.length);
      })
      .catch(() => {
        /* pengingat tetap tampil untuk status belum pernah backup */
      });
    return () => {
      active = false;
    };
  }, []);

  async function save(input: Partial<AppSettings>) {
    setSaving(true);
    setMessage('');
    try {
      const next = await habitRepository.saveSettings(input);
      onChange(next);
      setMessage(t.settings.saved);
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : t.settings.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  async function handleExport() {
    setBackupBusy(true);
    setBackupMessage('');
    try {
      const { exportedAt, fileName } = await exportAllData();
      onChange({ ...settings, last_backup_at: exportedAt });
      setBackupMessage(fill(t.settings.exportSuccess, { fileName }));
    } catch (reason) {
      setBackupMessage(reason instanceof Error ? reason.message : t.settings.exportFailed);
    } finally {
      setBackupBusy(false);
    }
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBackupBusy(true);
    setBackupMessage('');
    try {
      const result = await importAllData(file);
      setBackupMessage(fill(t.settings.importSuccess, { habits: result.habits, logs: result.logs }));
      window.setTimeout(() => window.location.reload(), 600);
    } catch (reason) {
      setBackupMessage(reason instanceof Error ? reason.message : t.settings.importFailed);
      setBackupBusy(false);
    }
  }

  const lastBackupAt = readLastBackupAt() ?? settings.last_backup_at;
  const recency = getBackupRecency(lastBackupAt);
  const recencyLabel =
    recency.kind === 'never'
      ? t.settings.noBackup
      : recency.kind === 'today'
        ? t.settings.backupToday
        : fill(t.settings.backupDaysAgo, { n: recency.days });
  const lastBackupDetail =
    lastBackupAt && recency.kind !== 'never'
      ? new Intl.DateTimeFormat(intlLocale, { dateStyle: 'long', timeStyle: 'short' }).format(new Date(lastBackupAt))
      : null;
  const showReminder = !reminderDismissed && needsBackupReminder(lastBackupAt, habitCount);

  return (
    <div className="space-y-7">
      <header className="pt-2">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">{t.settings.kicker}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">{t.settings.title}</h1>
        <p className="mt-2 text-sm text-zinc-500">{t.settings.subtitle}</p>
      </header>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="theme-title">
        <h2 id="theme-title" className="font-semibold text-white">{t.settings.themeTitle}</h2>
        <p className="mt-1 text-sm text-zinc-500">{t.settings.themeDesc}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {(['dark', 'light'] as const).map((theme) => (
            <button
              key={theme}
              type="button"
              disabled={saving}
              onClick={() => void save({ theme })}
              aria-pressed={settings.theme === theme}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                settings.theme === theme
                  ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300'
                  : 'border-zinc-700 text-zinc-300'
              }`}
            >
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              {theme === 'dark' ? t.settings.dark : t.settings.light}
              {settings.theme === theme && <Check size={16} />}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="language-title">
        <div className="flex items-center gap-2 text-emerald-400">
          <Globe size={20} />
          <h2 id="language-title" className="font-semibold text-white">{t.settings.languageTitle}</h2>
        </div>
        <p className="mt-1 text-sm text-zinc-500">{t.settings.languageDesc}</p>
        <select
          aria-labelledby="language-title"
          value={locale}
          onChange={(event) => setLocale(event.target.value as Locale)}
          className="mt-3 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
        >
          {LOCALE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label}
            </option>
          ))}
        </select>
      </section>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save({
            daily_motto: motto.trim() || DEFAULT_SETTINGS.daily_motto,
            grace_days_per_week: graceDays,
          });
        }}
        className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"
      >
        <h2 className="font-semibold text-white">{t.settings.rhythmTitle}</h2>
        <label className="mt-4 block text-sm text-zinc-300">
          {t.settings.mottoLabel}
          <textarea
            required
            rows={3}
            maxLength={300}
            value={motto}
            onChange={(event) => setMotto(event.target.value)}
            className="mt-1.5 w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"
          />
        </label>
        <label className="mt-4 block text-sm text-zinc-300">
          {t.settings.graceLabel}
          <select
            value={graceDays}
            onChange={(event) => setGraceDays(Number(event.target.value))}
            className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"
          >
            {Array.from({ length: 8 }, (_, value) => (
              <option key={value} value={value}>
                {fill(t.common.days, { n: value })}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">{t.settings.graceHint}</p>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 font-semibold text-zinc-950 disabled:opacity-50"
        >
          <Save size={17} />
          {saving ? t.common.saving : t.settings.save}
        </button>
        {message && (
          <p role="status" className="mt-3 text-sm text-zinc-400">
            {message}
          </p>
        )}
      </form>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="backup-title">
        <div className="flex items-center gap-2 text-emerald-400">
          <DatabaseBackup size={20} />
          <h2 id="backup-title" className="font-semibold text-white">{t.settings.backupTitle}</h2>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-zinc-500">{t.settings.backupDesc}</p>

        <p className="mt-3 text-sm text-zinc-400">
          {t.settings.lastBackup} <span className="font-medium text-white">{recencyLabel}</span>
        </p>
        {lastBackupDetail && <p className="mt-0.5 text-xs text-zinc-500">{lastBackupDetail}</p>}

        {showReminder && (
          <div className="mt-3">
            <BackupReminderCard
              variant="settings"
              lastBackupAt={lastBackupAt}
              onDismiss={() => {
                dismissBackupReminder();
                setReminderDismissed(true);
              }}
            />
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => void handleImport(event)}
        />

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={backupBusy}
            onClick={() => void handleExport()}
            className="rounded-xl border border-zinc-700 px-3 py-2.5 text-sm font-medium text-zinc-200 hover:border-emerald-500 disabled:opacity-50"
          >
            {backupBusy ? t.settings.processing : t.settings.export}
          </button>

          <button
            type="button"
            disabled={backupBusy}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border border-zinc-700 px-3 py-2.5 text-sm font-medium text-zinc-200 hover:border-emerald-500 disabled:opacity-50"
          >
            {t.settings.import}
          </button>
        </div>

        {backupMessage && (
          <p role="status" className="mt-3 text-sm text-zinc-400">
            {backupMessage}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="about-title">
        <div className="flex items-center gap-2 text-emerald-400">
          <Info size={20} aria-hidden="true" />
          <h2 id="about-title" className="font-semibold text-white">{t.about.title}</h2>
        </div>

        <dl className="mt-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-zinc-500">{t.about.version}</dt>
            <dd className="font-medium text-zinc-200">Kairos v{__APP_VERSION__}</dd>
          </div>
        </dl>

        <div className="mt-4 grid gap-2">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 rounded-xl border border-zinc-700 px-3 py-2.5 text-sm font-medium text-zinc-200 hover:border-emerald-500"
          >
            <span className="flex items-center gap-2">
              <Code size={16} aria-hidden="true" className="text-emerald-400" />
              {t.about.repository}
            </span>
            <ExternalLink size={14} aria-hidden="true" className="text-zinc-500" />
          </a>
          <a
            href={`${ISSUES_NEW_URL}?${new URLSearchParams({
              title: t.about.feedbackTitle,
              body: fill(t.about.feedbackBody, {
                version: __APP_VERSION__,
                locale,
                mode: isStandaloneMode() ? t.about.standalone : t.about.browser,
              }),
            }).toString()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 rounded-xl border border-zinc-700 px-3 py-2.5 text-sm font-medium text-zinc-200 hover:border-emerald-500"
          >
            <span className="flex items-center gap-2">
              <Bug size={16} aria-hidden="true" className="text-emerald-400" />
              {t.about.feedback}
            </span>
            <ExternalLink size={14} aria-hidden="true" className="text-zinc-500" />
          </a>
        </div>

        <p className="mt-4 border-t border-zinc-800 pt-3 text-center text-xs text-zinc-500">
          <span>{t.about.license}: </span>
          <a
            href={LICENSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 hover:text-zinc-300 hover:underline"
          >
            MIT License · © 2026 Rio Saputra Duha
          </a>
        </p>
      </section>
    </div>
  );
}
