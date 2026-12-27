# Kairos

**Setia dalam perkara kecil.**

Kairos adalah aplikasi web *local-first* untuk mendokumentasikan konsistensi kebiasaan kecil (*micro-habits*) harian menuju tujuan besar. Dirancang mobile-first dengan mode gelap default, check-in super cepat (< 30 detik), serta dukungan **PWA offline** sehingga dapat dipasang langsung di layar utama HP maupun laptop.

- **Live App:** https://kairos-log.doehario.workers.dev/
- **Panduan Penggunaan:** Lihat [`USER_GUIDE.md`](./USER_GUIDE.md)
---

## Fitur Utama

- **Tab Hari Ini (`Today`):**
  - Header tanggal lokal **WIB (`YYYY-MM-DD`)**, motto harian, dan `ProgressRing`.
  - Kartu **Konfirmasi Semalam** (`checkin_offset: -1`) untuk habit malam seperti batas jam tidur yang otomatis tersimpan ke tanggal kemarin.
  - Pengelompokan jadwal harian **Pagi → Fleksibel → Malam**.
  - Mendukung tipe habit **Ya/Tidak (`boolean`)**, **Hitungan (`count` + catatan singkat)**, dan **Durasi (`duration` dengan target minimum & bonus penuh)**.
  - **Built-in Countdown Timer** untuk habit durasi (contoh: Plank 60/120 detik) dengan fitur jeda.
  - Form **Refleksi Malam** (suasana hati, hal yang disyukuri, catatan spiritual, fokus esok hari).
- **Tab Progres (`Progress`):**
  - *Contribution Heatmap* 365 hari dengan filter semua habit, per kategori, atau per habit.
  - Kalkulasi dinamis **Current Streak**, **Best Streak**, **Konsistensi 30 Hari**, serta lencana **Milestone** (7, 21, 30, 90, 180, 365 hari).
  - Arsip catatan singkat harian dan riwayat refleksi malam.
- **Tab Impian & Habit (`Habits`):**
  - CRUD lengkap untuk **Impian (`dreams`)**, **Kategori (`categories`)**, dan **Habit (`habits`)**.
  - Pengaturan hari aktif, versi minimum (*tiny version*), rentang target, serta arsip habit tanpa menghapus histori.
- **Tab Pengaturan (`Settings`):**
  - Toggle tema **Gelap / Terang**, pengaturan motto harian, dan kuota **Grace Days per pekan**.
  - **Export / Import JSON** untuk backup rutin atau memindahkan data antar perangkat.

---

## Privasi & Penyimpanan Data

- **100% Local-First:** Seluruh data disimpan secara lokal di browser perangkat masing-masing menggunakan **IndexedDB (Dexie.js)**.
- **Tanpa Cloud / Server Backend:** Tidak ada data habit atau catatan refleksi pribadi yang dikirim ke server mana pun.
- **Aman untuk Publik:** Siapa pun yang membuka URL aplikasi hanya melihat tampilan kosong di browser mereka sendiri hingga menambahkan habit atau mengimpor file backup JSON lokal mereka.

---

## Tech Stack

- **Framework & Build:** Vite + React 19 + TypeScript (Strict Mode)
- **Styling & Ikon:** Tailwind CSS v4 + Lucide React
- **Database Lokal:** Dexie.js (`IndexedDB`) dengan *Repository Pattern*
- **PWA Offline:** `vite-plugin-pwa`
- **Testing:** Vitest + `fake-indexeddb`
- **Hosting:** Cloudflare Workers & Pages

---

## Menjalankan Secara Lokal

```bash
# 1. Clone repositori
git clone https://github.com/riosaputraduha/kairos-log.git
cd kairos-log

# 2. Install dependencies
npm install

# 3. Jalankan dev server
npm run dev

# 4. Jalankan unit test
npm run test

# 5. Build produksi
npm run build
```

---

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT](./LICENSE).