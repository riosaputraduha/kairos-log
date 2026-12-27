# Panduan Penggunaan — Kairos

**Alamat Aplikasi:** `https://kairos-log.doehario.workers.dev/`

**Prinsip Utama:** *Setia dalam perkara kecil* — membangun konsistensi harian lewat check-in cepat (< 30 detik), terdokumentasi rapi, dan tersimpan 100% lokal di perangkatmu.

## 1. Privasi & Penyimpanan Data

* **Local-First (IndexedDB):** Seluruh daftar impian, kategori, habit, catatan singkat, dan refleksi harian hanya disimpan di browser perangkat yang sedang dipakai (HP atau laptop). Tidak ada data yang dikirim ke server atau cloud.
* **Sinkronisasi Antar Perangkat:** Karena tanpa server pusat, data di laptop dan HP tidak otomatis tersinkron. Gunakan fitur **Export JSON** dan **Import JSON** di tab **Pengaturan** untuk mencadangkan atau memindahkan data antar perangkat.
* **Aman untuk Publik:** Siapa pun yang membuka URL aplikasi hanya akan melihat aplikasi kosong di browser mereka sendiri hingga menambahkan habit atau mengimpor file backup JSON milik mereka.

## 2. Pemasangan Pertama Kali (Install PWA)

### Di HP (Android / Chrome)
1. Buka `https://kairos-log.doehario.workers.dev/` menggunakan **Chrome**.
2. Ketuk menu titik tiga (`⋮`) di pojok kanan atas browser.
3. Pilih **Add to Home screen** atau **Install app**.
4. Ikon **Kairos** akan muncul di layar utama dan dapat dibuka layaknya aplikasi biasa (termasuk saat offline).

### Di Laptop (Chrome / Edge)
1. Buka URL aplikasi di browser.
2. Klik ikon **Install** di sisi kanan kolom alamat (*address bar*).
3. Aplikasi akan berjalan di jendela terpisah.

## 3. Memasukkan Habit Awal (Manual atau via JSON)

* **Tambah Manual:** Buka tab **Habit**, buat **Kategori** terlebih dahulu (contoh: *Kesehatan*, *Pengembangan Diri*, *Istirahat*), lalu tambahkan habit pertamamu.
* **Import dari File JSON:** Jika kamu sudah memiliki file cadangan (mis. `contoh-seed.json`), buka tab **Pengaturan → Import JSON**, pilih file tersebut, lalu tunggu beberapa detik hingga halaman memuat ulang otomatis.

## 4. Alur Pemakaian Harian (Tab **Hari Ini**)

Aplikasi diurutkan mengikuti ritme harian dari pagi hingga malam. Berikut contoh alur penggunaan dengan data *dummy*:

### A. Pagi Hari
* **Konfirmasi Semalam (`checkin_offset: -1`):** Jika sebuah habit malam (contoh: *Tidur ≤ 22:30*) belum dicentang malam sebelumnya, kartu konfirmasi akan muncul di bagian atas keesokan paginya.
  * Tekan **Ya** jika semalam berhasil memenuhi target.
  * Tekan **Telat** jika melewati batas waktu.
  * *Catatan:* Pilihan ini otomatis tersimpan ke **tanggal kemarin**, bukan hari ini.
* **Contoh Habit Durasi (*Meditasi / Stretching `10–20 menit`*):**
  * Mencapai target minimum (**10 menit**) otomatis berstatus selesai (*streak* aman).
  * Mencapai target penuh (**20 menit**) akan ditandai sebagai pencapaian **Bonus / Penuh**.
* **Contoh Habit Hitungan (*Membaca Buku `15 halaman`*):**
  * Setelah dicentang, manfaatkan kolom catatan singkat untuk menulis progres bacaan (contoh: `Bab 2 — hal. 34`).

### B. Waktu Fleksibel
* **Contoh Habit Timer (*Olahraga Ringan / Plank `1–2 menit`*):**
  * Gunakan tombol timer bawaan langsung di baris habit untuk hitung mundur (`60` detik atau `120` detik), lengkap dengan fitur jeda. Hasil timer langsung tersimpan ke log hari ini.

### C. Malam Hari
* **Contoh Habit Malam (*Jauhkan Layar / Tidur Tepat Waktu*):** Bisa langsung ditekan sebelum tidur, atau dibiarkan untuk dikonfirmasi besok pagi saat bangun.
* **Refleksi Malam:** Luangkan 1–2 menit sebelum tidur untuk mengisi:
  * **Suasana hati** (`mood` skala 1–5)
  * **Hal yang disyukuri**
  * **Catatan singkat harian**
  * **Fokus esok hari**

> **Tips Hari Berat:** Jangan memaksakan kesempurnaan. Saat hari sedang sangat padat, kerjakan **versi minimum** (*tiny version*) yang kamu atur pada habit supaya rantai konsistensi tetap terjaga.

## 5. Memantau Konsistensi (Tab **Progres**)

* **Filter Progres:** Gunakan dropdown di bagian atas untuk melihat **Semua Habit**, per kategori, atau satu habit tertentu.
* **3 Metrik Utama:**
  * **Streak Saat Ini:** Jumlah hari beruntun yang terjaga.
  * **Streak Terbaik:** Rekor konsistensi terpanjangmu.
  * **Konsistensi 30 Hari:** Persentase keberhasilan berdasarkan hari terjadwal.
* **Heatmap 365 Hari:** Ketuk kotak tanggal mana pun untuk melihat rincian capaian hari tersebut.
* **Milestone & Riwayat:** Menampilkan lencana pencapaian (`7`, `21`, `30`, `90`, `180`, `365` hari) serta arsip catatan singkat dan refleksi harian.

## 6. Mengelola Impian, Kategori & Habit (Tab **Habit**)

* **Impian (`Dreams`):** Tulis tujuan besar beserta alasan personalnya (*why statement*) agar setiap kebiasaan kecil terasa bermakna.
* **Kategori:** Kelompokkan habit (contoh: `Kesehatan`, `Belajar`, `Produktivitas`) dengan warna aksen pilihanmu.
* **Daftar Habit:**
  * Atur tipe pencatatan (**Ya/Tidak**, **Hitungan**, atau **Durasi**).
  * Tentukan **hari aktif** (misalnya olahraga 4x seminggu) supaya hari istirahat tidak dianggap bolong.
  * Gunakan fitur **Arsipkan** (bukan hapus) jika suatu saat ingin menghentikan habit tanpa menghilangkan riwayat lamanya.

## 7. Pengaturan & Rutinitas Backup (Tab **Pengaturan**)

* **Tema:** Pilih tampilan **Gelap** atau **Terang**.
* **Motto Harian:** Ubah kalimat penyemangat yang tampil di header tab **Hari Ini**.
* **Grace Days per Pekan:** Tentukan kuota hari jeda/skip terencana per minggu agar *streak* tetap aman saat ada kondisi darurat atau istirahat.
* **Rekomendasi Backup Rutin:**
  * Lakukan **Export JSON** secara berkala (misalnya seminggu sekali) dan simpan file `kairos-backup-YYYY-MM-DD.json` di tempat yang aman.
  * Jika ganti perangkat atau membersihkan data browser (*Clear Site Data*), cukup gunakan **Import JSON** untuk mengembalikan seluruh riwayatmu.

## 8. Pembaruan Aplikasi

Jika ada pembaruan kode di GitHub (`main`), Cloudflare akan otomatis membangun ulang dan mempublikasikan versi terbaru ke `https://kairos-log.doehario.workers.dev/`. Karena memakai PWA (*autoUpdate*), cukup tutup dan buka ulang aplikasi untuk mendapatkan versi terbaru—data lokalmu tetap aman.