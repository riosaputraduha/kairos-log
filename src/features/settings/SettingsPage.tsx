import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Check, DatabaseBackup, Moon, Save, Sun } from 'lucide-react';
import { exportAllData, importAllData } from '../../data/backup';
import { DEFAULT_SETTINGS, habitRepository } from '../../data/dexieRepository';
import type { AppSettings } from '../../domain/types';

interface SettingsPageProps {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
}

export default function SettingsPage({ settings, onChange }: SettingsPageProps) {
  const [motto, setMotto] = useState(settings.daily_motto);
  const [graceDays, setGraceDays] = useState(settings.grace_days_per_week);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMotto(settings.daily_motto);
    setGraceDays(settings.grace_days_per_week);
  }, [settings]);

  async function save(input: Partial<AppSettings>) {
    setSaving(true);
    setMessage('');
    try {
      const next = await habitRepository.saveSettings(input);
      onChange(next);
      setMessage('Pengaturan tersimpan.');
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : 'Pengaturan gagal disimpan');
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
      setBackupMessage(`Backup berhasil diunduh: ${fileName}`);
    } catch (reason) {
      setBackupMessage(reason instanceof Error ? reason.message : 'Gagal mengekspor data.');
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
      setBackupMessage(
        `Berhasil impor ${result.habits} habit dan ${result.logs} log. Memuat ulang…`,
      );
      window.setTimeout(() => window.location.reload(), 600);
    } catch (reason) {
      setBackupMessage(reason instanceof Error ? reason.message : 'Gagal mengimpor file JSON.');
      setBackupBusy(false);
    }
  }

  return (
    <div className="space-y-7">
      <header className="pt-2">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">Sesuai ritmemu</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Pengaturan</h1>
        <p className="mt-2 text-sm text-zinc-500">Atur tampilan, motto, dan hari jeda terencana.</p>
      </header>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4" aria-labelledby="theme-title">
        <h2 id="theme-title" className="font-semibold text-white">Tema</h2>
        <p className="mt-1 text-sm text-zinc-500">Pilih tampilan yang nyaman digunakan.</p>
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
              {theme === 'dark' ? 'Gelap' : 'Terang'}
              {settings.theme === theme && <Check size={16} />}
            </button>
          ))}
        </div>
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
        <h2 className="font-semibold text-white">Ritme harian</h2>
        <label className="mt-4 block text-sm text-zinc-300">
          Motto harian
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
          Grace days per pekan
          <select
            value={graceDays}
            onChange={(event) => setGraceDays(Number(event.target.value))}
            className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"
          >
            {Array.from({ length: 8 }, (_, value) => (
              <option key={value} value={value}>
                {value} hari
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          Hari skip dalam kuota menjaga streak tanpa dihitung sebagai bolong.
        </p>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 font-semibold text-zinc-950 disabled:opacity-50"
        >
          <Save size={17} />
          {saving ? 'Menyimpan…' : 'Simpan pengaturan'}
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
          <h2 id="backup-title" className="font-semibold text-white">Data & Backup</h2>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          Data tersimpan lokal di perangkat ini. Gunakan Export/Import JSON untuk cadangan atau memindahkan data.
        </p>

        <p className="mt-3 text-sm text-zinc-400">
          Backup terakhir:{' '}
          {settings.last_backup_at
            ? new Intl.DateTimeFormat('id-ID', {
                dateStyle: 'long',
                timeStyle: 'short',
                timeZone: 'Asia/Jakarta',
              }).format(new Date(settings.last_backup_at))
            : 'Belum ada backup'}
        </p>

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
            {backupBusy ? 'Memproses…' : 'Export JSON'}
          </button>

          <button
            type="button"
            disabled={backupBusy}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border border-zinc-700 px-3 py-2.5 text-sm font-medium text-zinc-200 hover:border-emerald-500 disabled:opacity-50"
          >
            Import JSON
          </button>
        </div>

        {backupMessage && (
          <p role="status" className="mt-3 text-sm text-zinc-400">
            {backupMessage}
          </p>
        )}
      </section>
    </div>
  );
}