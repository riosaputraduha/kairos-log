import type { Locale } from './types';

/** Ganti semua placeholder `{nama}` pada template. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export interface Translations {
  nav: { today: string; progress: string; habits: string; settings: string };
  groups: { morning: string; flexible: string; evening: string };
  common: {
    mainNav: string;
    save: string;
    saving: string;
    add: string;
    closeForm: string;
    days: string;
    progressAria: string;
    doneCount: string;
    loadFailed: string;
  };
  today: {
    stepTitle: string;
    cardTitle: string;
    subtitle: string;
    markDone: string;
    loading: string;
    defaultMotto: string;
    dailyProgressAria: string;
    lastNightTitle: string;
    lastNightQuestionTime: string;
    lastNightQuestionGeneric: string;
    yes: string;
    late: string;
    lateNote: string;
    confirmFailed: string;
    emptyTitle: string;
    emptyBody: string;
    emptyAction: string;
    checkinFailed: string;
    minimumVersion: string;
    bonusFull: string;
    minimumBadge: string;
    undoCheckin: string;
    logOnTime: string;
    decreaseAria: string;
    increaseAria: string;
    amountAria: string;
    durationAria: string;
    noteAria: string;
    notePlaceholder: string;
    startSeconds: string;
    minimumDone: string;
    noteLabel: string;
    previousDay: string;
    nextDay: string;
    backToToday: string;
    undo: string;
    toastFull: string;
    toastMinimum: string;
    toastSkip: string;
    toastPartial: string;
    toastRemoved: string;
    toastUndone: string;
  };
  reflection: {
    title: string;
    subtitle: string;
    mood: string;
    moodPlaceholder: string;
    mood1: string;
    mood2: string;
    mood3: string;
    mood4: string;
    mood5: string;
    gratitude: string;
    gratitudePlaceholder: string;
    spiritual: string;
    spiritualPlaceholder: string;
    focus: string;
    focusPlaceholder: string;
    save: string;
    saved: string;
    saveFailed: string;
  };
  progress: {
    title: string;
    kicker: string;
    subtitle: string;
    loading: string;
    loadFailed: string;
    filterLabel: string;
    allHabits: string;
    byCategory: string;
    byHabit: string;
    summaryAria: string;
    currentStreak: string;
    bestStreak: string;
    consistency30: string;
    combinedNote: string;
    milestoneTitle: string;
    achieved: string;
    notYet: string;
    notesTitle: string;
    notesEmpty: string;
    deletedHabit: string;
    reflectionsTitle: string;
    reflectionsEmpty: string;
    moodSummary: string;
    range: string;
    weeklyTitle: string;
    weeklyDesc: string;
    weeklyActiveHistory: string;
    weeklyConsistency: string;
    weeklyLongestStreak: string;
    weeklyMostMissed: string;
    weeklyTargets: string;
    noTargets7d: string;
    mostMissedDetail: string;
    noMissed: string;
  };
  heatmap: {
    title: string;
    desc: string;
    scrollLeft: string;
    scrollRight: string;
    regionAria: string;
    cellAria: string;
    selectedSummary: string;
    legendAria: string;
    level0: string;
    level1: string;
    level2: string;
    level3: string;
    level4: string;
    showTable: string;
    hideTable: string;
    caption: string;
    dateColumn: string;
    completedColumn: string;
    levelColumn: string;
    empty: string;
  };
  habits: {
    kicker: string;
    title: string;
    subtitle: string;
    loading: string;
    reorderFailed: string;
    selectDayError: string;
    saveFailed: string;
    deleteFailed: string;
    archiveFailed: string;
    dreams: string;
    dreamsEmpty: string;
    targetDate: string;
    editDream: string;
    deleteDream: string;
    deleteDreamConfirm: string;
    categories: string;
    categoriesEmpty: string;
    orderLabel: string;
    editCategory: string;
    deleteCategory: string;
    deleteCategoryConfirm: string;
    habitsTitle: string;
    habitsEmpty: string;
    categoryMissing: string;
    moveUp: string;
    moveDown: string;
    editHabit: string;
    activateHabit: string;
    archiveHabit: string;
    deleteHabit: string;
    deleteHabitConfirm: string;
    archived: string;
    activeDays: string;
    addDream: string;
    addCategory: string;
    addHabit: string;
    name: string;
    color: string;
    iconName: string;
    order: string;
    titleLabel: string;
    why: string;
    targetDateLabel: string;
    status: string;
    statusActive: string;
    statusAchieved: string;
    statusPaused: string;
    habitTitle: string;
    categoryLabel: string;
    dreamOptional: string;
    noDream: string;
    minimumVersionLabel: string;
    type: string;
    unit: string;
    target: string;
    targetMax: string;
    scheduleTime: string;
    timeRule: string;
    timeRuleNone: string;
    timeRuleBefore: string;
    checkinLabel: string;
    sameDay: string;
    nextMorning: string;
    activeDaysLabel: string;
    externalLink: string;
    saveChanges: string;
    basicSection: string;
    advancedSection: string;
    advancedFilled: string;
    newCategory: string;
    newCategoryName: string;
    newCategoryAdd: string;
    newCategoryCancel: string;
    defaultCategoryName: string;
    scheduleHelper: string;
  };
  starter: {
    title: string;
    subtitle: string;
    apply: string;
    applying: string;
    applied: string;
    alreadyApplied: string;
    failed: string;
    habitsCount: string;
  };
  timer: {
    focusTitle: string;
    close: string;
    recorded: string;
    unitDefault: string;
    target: string;
    bonus: string;
    start: string;
    pause: string;
    resume: string;
    saveFailed: string;
  };
  backup: {
    title: string;
    never: string;
    stale: string;
    hint: string;
    exportNow: string;
    openSettings: string;
    dismiss: string;
    success: string;
    failed: string;
  };
  settings: {
    title: string;
    kicker: string;
    subtitle: string;
    themeTitle: string;
    themeDesc: string;
    dark: string;
    light: string;
    languageTitle: string;
    languageDesc: string;
    rhythmTitle: string;
    mottoLabel: string;
    graceLabel: string;
    graceHint: string;
    save: string;
    saved: string;
    saveFailed: string;
    backupTitle: string;
    backupDesc: string;
    lastBackup: string;
    noBackup: string;
    backupToday: string;
    backupDaysAgo: string;
    processing: string;
    export: string;
    import: string;
    exportSuccess: string;
    importSuccess: string;
    exportFailed: string;
    importFailed: string;
  };
  about: {
    title: string;
    version: string;
    repository: string;
    feedback: string;
    feedbackTitle: string;
    feedbackBody: string;
    license: string;
    standalone: string;
    browser: string;
  };
  pwa: {
    updateTitle: string;
    updateDesc: string;
    updateAction: string;
    installTitle: string;
    installDesc: string;
    installAction: string;
    later: string;
  };
}

export const translations: Record<Locale, Translations> = {
  id: {
    nav: { today: 'Hari Ini', progress: 'Progres', habits: 'Habit', settings: 'Pengaturan' },
    groups: { morning: 'Pagi', flexible: 'Fleksibel', evening: 'Malam' },
    common: {
      mainNav: 'Navigasi utama',
      save: 'Simpan',
      saving: 'Menyimpan…',
      add: 'Tambah',
      closeForm: 'Tutup formulir',
      days: '{n} hari',
      progressAria: '{completed} dari {total} habit selesai, {percentage} persen',
      doneCount: '{completed}/{total} selesai',
      loadFailed: 'Data gagal dimuat',
    },
    today: {
      stepTitle: 'Langkah hari ini',
      cardTitle: 'Kecil, tetapi konsisten.',
      subtitle: 'Selesaikan versi minimum saat hari berat.',
      markDone: 'Tandai selesai',
      loading: 'Memuat rencana hari ini…',
      defaultMotto: 'Setia dalam perkara kecil',
      dailyProgressAria: 'Progres harian',
      lastNightTitle: 'Konfirmasi semalam',
      lastNightQuestionTime: 'Apakah target ≤ {time} tercapai?',
      lastNightQuestionGeneric: 'Apakah target semalam tercapai?',
      yes: 'Ya',
      late: 'Telat',
      lateNote: 'Konfirmasi semalam: terlambat',
      confirmFailed: 'Konfirmasi gagal disimpan',
      emptyTitle: 'Mulai dari satu kebiasaan kecil',
      emptyBody: 'Belum ada habit. Tambahkan kebiasaanmu sendiri untuk mulai mencatat konsistensi.',
      emptyAction: 'Buka daftar habit',
      checkinFailed: 'Check-in gagal disimpan',
      minimumVersion: 'Versi minimum: {version}',
      bonusFull: 'Bonus penuh',
      minimumBadge: 'Versi minimum · streak aman',
      undoCheckin: 'Batalkan check-in',
      logOnTime: 'Catat tepat waktu',
      decreaseAria: 'Kurangi {title}',
      increaseAria: 'Tambah {title}',
      amountAria: 'Jumlah {title}',
      durationAria: 'Durasi {title}',
      noteAria: 'Catatan {title}',
      notePlaceholder: 'Catatan opsional · ikut tersimpan dengan Simpan',
      startSeconds: 'Mulai {seconds}s',
      minimumDone: 'Sudah versi minimum',
      noteLabel: 'Catatan: {note}',
      previousDay: 'Hari sebelumnya',
      nextDay: 'Hari berikutnya',
      backToToday: 'Kembali ke hari ini',
      undo: 'Urungkan',
      toastFull: 'Habit ditandai selesai',
      toastMinimum: 'Habit dicatat versi minimum',
      toastSkip: 'Habit dilewati',
      toastPartial: 'Check-in disimpan',
      toastRemoved: 'Check-in dibatalkan',
      toastUndone: 'Check-in diurungkan',
    },
    reflection: {
      title: 'Refleksi malam',
      subtitle: 'Tutup hari dengan singkat dan jujur.',
      mood: 'Suasana hati',
      moodPlaceholder: 'Pilih suasana',
      mood1: 'Berat',
      mood2: 'Kurang baik',
      mood3: 'Netral',
      mood4: 'Baik',
      mood5: 'Sangat baik',
      gratitude: 'Hal yang disyukuri',
      gratitudePlaceholder: 'Satu hal baik hari ini…',
      spiritual: 'Catatan spiritual',
      spiritualPlaceholder: 'Refleksi perjalanan rohani…',
      focus: 'Fokus esok',
      focusPlaceholder: 'Satu niat kecil untuk esok…',
      save: 'Simpan refleksi',
      saved: 'Refleksi tersimpan.',
      saveFailed: 'Refleksi gagal disimpan',
    },
    progress: {
      title: 'Progres',
      kicker: 'Jejak konsistensi',
      subtitle: 'Lihat langkah kecil yang telah kamu jaga.',
      loading: 'Menghitung progres…',
      loadFailed: 'Progres gagal dimuat',
      filterLabel: 'Tampilkan progres',
      allHabits: 'Semua Habit',
      byCategory: 'Per kategori',
      byHabit: 'Per habit',
      summaryAria: 'Ringkasan progres',
      currentStreak: 'Streak saat ini',
      bestStreak: 'Streak terbaik',
      consistency30: 'Konsistensi 30 hari',
      combinedNote:
        'Streak gabungan hanya berlanjut jika semua habit terjadwal selesai. Konsistensi memakai total hari terjadwal.',
      milestoneTitle: 'Milestone streak terbaik',
      achieved: 'Tercapai',
      notYet: 'Belum tercapai',
      notesTitle: 'Catatan terbaru',
      notesEmpty: 'Belum ada catatan pada filter ini.',
      deletedHabit: 'Habit terhapus',
      reflectionsTitle: 'Riwayat refleksi',
      reflectionsEmpty: 'Belum ada refleksi tersimpan.',
      moodSummary: ' · Suasana {mood}/5',
      range: 'Rentang heatmap: {start} sampai {end}',
      weeklyTitle: 'Ringkasan mingguan',
      weeklyDesc: 'Tiga angka cepat dari riwayat habit aktif.',
      weeklyActiveHistory: 'dari riwayat habit aktif',
      weeklyConsistency: 'Konsistensi 7 hari terakhir',
      weeklyLongestStreak: 'Streak terpanjang',
      weeklyMostMissed: 'Habit paling sering terlewat',
      weeklyTargets: '{completed}/{total} target selesai',
      noTargets7d: 'Belum ada target dalam 7 hari terakhir',
      mostMissedDetail: '{missed} dari {scheduled} target terlewat · {days} hari',
      noMissed: 'Tidak ada yang terlewat',
    },
    heatmap: {
      title: '365 hari terakhir',
      desc: 'Ketukan pada sel menampilkan rincian tanggal.',
      scrollLeft: 'Geser heatmap ke kiri',
      scrollRight: 'Geser heatmap ke kanan',
      regionAria: 'Heatmap 365 hari; dapat digeser horizontal',
      cellAria: '{date}: {completed} dari {total} habit selesai, {level}',
      selectedSummary: '{date}: {completed}/{total} selesai',
      legendAria: 'Legenda intensitas',
      level0: 'Belum selesai',
      level1: '1–25% selesai',
      level2: '26–50% selesai',
      level3: '51–75% selesai',
      level4: '76–100% selesai',
      showTable: 'Lihat tabel data',
      hideTable: 'Sembunyikan tabel data',
      caption: 'Data heatmap 365 hari terakhir',
      dateColumn: 'Tanggal',
      completedColumn: 'Selesai',
      levelColumn: 'Tingkat',
      empty: 'Belum ada habit selesai pada rentang ini.',
    },
    habits: {
      kicker: 'Rencana yang bermakna',
      title: 'Impian & Habit',
      subtitle: 'Hubungkan langkah kecil dengan alasan besarmu.',
      loading: 'Memuat pengelolaan habit…',
      reorderFailed: 'Urutan gagal disimpan',
      selectDayError: 'Pilih minimal satu hari aktif',
      saveFailed: 'Perubahan gagal disimpan',
      deleteFailed: 'Data gagal dihapus',
      archiveFailed: 'Status arsip gagal diubah',
      dreams: 'Impian',
      dreamsEmpty: 'Belum ada impian. Tambahkan tujuan besar yang ingin dicapai.',
      targetDate: ' · Target {date}',
      editDream: 'Ubah impian',
      deleteDream: 'Hapus impian',
      deleteDreamConfirm:
        'Hapus impian “{title}”? Habit terkait tetap ada, tetapi tautan impian dilepas.',
      categories: 'Kategori',
      categoriesEmpty: 'Buat kategori terlebih dahulu untuk menambahkan habit.',
      orderLabel: 'urutan {order}',
      editCategory: 'Ubah kategori',
      deleteCategory: 'Hapus kategori',
      deleteCategoryConfirm: 'Hapus kategori “{name}”?',
      habitsTitle: 'Daftar Habit',
      habitsEmpty: 'Belum ada habit. Mulai dari satu tindakan kecil yang bisa diulang.',
      categoryMissing: 'Kategori tidak ditemukan',
      moveUp: 'Naikkan urutan habit',
      moveDown: 'Turunkan urutan habit',
      editHabit: 'Ubah habit',
      activateHabit: 'Aktifkan habit',
      archiveHabit: 'Arsipkan habit',
      deleteHabit: 'Hapus habit',
      deleteHabitConfirm:
        'Hapus habit “{title}” dan seluruh riwayatnya? Tindakan ini tidak dapat dibatalkan.',
      archived: 'Diarsipkan',
      activeDays: 'Aktif: {days}',
      addDream: 'Tambah impian',
      addCategory: 'Tambah kategori',
      addHabit: 'Tambah habit',
      name: 'Nama',
      color: 'Warna',
      iconName: 'Nama ikon Lucide',
      order: 'Urutan',
      titleLabel: 'Judul',
      why: 'Alasan (why statement)',
      targetDateLabel: 'Target tanggal',
      status: 'Status',
      statusActive: 'Aktif',
      statusAchieved: 'Tercapai',
      statusPaused: 'Jeda',
      habitTitle: 'Judul habit',
      categoryLabel: 'Kategori',
      dreamOptional: 'Impian (opsional)',
      noDream: 'Tanpa impian',
      minimumVersionLabel: 'Versi minimum',
      type: 'Tipe',
      unit: 'Satuan',
      target: 'Target',
      targetMax: 'Target maksimum',
      scheduleTime: 'Jam jadwal',
      timeRule: 'Aturan waktu',
      timeRuleNone: 'Tanpa batas',
      timeRuleBefore: 'Sebelum jam',
      checkinLabel: 'Konfirmasi',
      sameDay: 'Hari yang sama',
      nextMorning: 'Pagi berikutnya untuk kemarin',
      activeDaysLabel: 'Hari aktif',
      externalLink: 'Tautan eksternal',
      saveChanges: 'Simpan perubahan',
      basicSection: 'Dasar',
      advancedSection: 'Pengaturan lanjutan',
      advancedFilled: 'Ada pengaturan lanjutan yang terisi',
      newCategory: '+ Kategori baru',
      newCategoryName: 'Nama kategori baru',
      newCategoryAdd: 'Buat',
      newCategoryCancel: 'Batal',
      defaultCategoryName: 'Umum',
      scheduleHelper: 'Jam sebelum 12.00 masuk kelompok Pagi; tanpa jam atau jam 12.00 ke atas masuk kelompok Fleksibel/Malam.',
    },
    starter: {
      title: 'Mulai cepat dengan Starter Pack',
      subtitle: 'Pilih paket siap pakai. Kategori dan habit dibuat otomatis, bisa diubah kapan saja.',
      apply: 'Tambahkan paket',
      applying: 'Menambahkan…',
      applied: 'Paket ditambahkan: {created} habit baru.',
      alreadyApplied: 'Semua habit di paket ini sudah ada.',
      failed: 'Gagal menambahkan paket',
      habitsCount: '{count} habit',
    },
    timer: {
      focusTitle: 'Timer fokus',
      close: 'Tutup timer',
      recorded: '{value} {unit} tercatat',
      unitDefault: 'detik',
      target: 'Target {seconds}s',
      bonus: 'Bonus {seconds}s',
      start: 'Mulai',
      pause: 'Jeda',
      resume: 'Lanjut',
      saveFailed: 'Gagal menyimpan timer',
    },
    backup: {
      title: 'Pengingat backup',
      never: 'Belum pernah backup data Kairos.',
      stale: 'Backup terakhir {days} hari lalu.',
      hint: 'Data hanya tersimpan di perangkat ini. Unduh cadangan JSON agar aman.',
      exportNow: 'Backup sekarang',
      openSettings: 'Buka Pengaturan',
      dismiss: 'Tutup pengingat backup',
      success: 'Backup berhasil diunduh: {fileName}',
      failed: 'Gagal mengekspor data.',
    },
    settings: {
      title: 'Pengaturan',
      kicker: 'Sesuai ritmemu',
      subtitle: 'Atur tampilan, motto, dan hari jeda terencana.',
      themeTitle: 'Tema',
      themeDesc: 'Pilih tampilan yang nyaman digunakan.',
      dark: 'Gelap',
      light: 'Terang',
      languageTitle: 'Bahasa',
      languageDesc: 'Pilih bahasa tampilan aplikasi.',
      rhythmTitle: 'Ritme harian',
      mottoLabel: 'Motto harian',
      graceLabel: 'Grace days per pekan',
      graceHint: 'Hari skip dalam kuota menjaga streak tanpa dihitung sebagai bolong.',
      save: 'Simpan pengaturan',
      saved: 'Pengaturan tersimpan.',
      saveFailed: 'Pengaturan gagal disimpan',
      backupTitle: 'Data & Backup',
      backupDesc:
        'Data tersimpan lokal di perangkat ini. Gunakan Export/Import JSON untuk cadangan atau memindahkan data.',
      lastBackup: 'Terakhir di-backup:',
      noBackup: 'Belum pernah',
      backupToday: 'Hari ini',
      backupDaysAgo: '{n} hari lalu',
      processing: 'Memproses…',
      export: 'Export JSON',
      import: 'Import JSON',
      exportSuccess: 'Backup berhasil diunduh: {fileName}',
      importSuccess: 'Berhasil impor {habits} habit dan {logs} log. Memuat ulang…',
      exportFailed: 'Gagal mengekspor data.',
      importFailed: 'Gagal mengimpor file JSON.',
    },
    about: {
      title: 'Tentang Aplikasi',
      version: 'Versi',
      repository: 'Repositori GitHub',
      feedback: 'Kirim Saran / Lapor Bug',
      feedbackTitle: '[Umpan Balik] ',
      feedbackBody: 'Jelaskan saran atau bug yang kamu temui:\n\n---\nVersion: v{version}\nLanguage: {locale}\nMode: {mode}\n',
      license: 'Lisensi',
      standalone: 'PWA (standalone)',
      browser: 'Browser',
    },
    pwa: {
      updateTitle: 'Versi baru tersedia',
      updateDesc: 'Perbarui Kairos untuk memakai versi terbaru.',
      updateAction: 'Perbarui sekarang',
      installTitle: 'Pasang Kairos',
      installDesc: 'Pasang Kairos di perangkatmu untuk akses cepat dan offline.',
      installAction: 'Install',
      later: 'Nanti',
    },
  },
  en: {
    nav: { today: 'Today', progress: 'Progress', habits: 'Habits', settings: 'Settings' },
    groups: { morning: 'Morning', flexible: 'Flexible', evening: 'Evening' },
    common: {
      mainNav: 'Main navigation',
      save: 'Save',
      saving: 'Saving…',
      add: 'Add',
      closeForm: 'Close form',
      days: '{n} days',
      progressAria: '{completed} of {total} habits complete, {percentage} percent',
      doneCount: '{completed}/{total} done',
      loadFailed: 'Failed to load data',
    },
    today: {
      stepTitle: "Today's steps",
      cardTitle: 'Small, but consistent.',
      subtitle: 'Complete the minimum version on tough days.',
      markDone: 'Mark complete',
      loading: "Loading today's plan…",
      defaultMotto: 'Faithful in small things',
      dailyProgressAria: 'Daily progress',
      lastNightTitle: 'Last night confirmation',
      lastNightQuestionTime: 'Did you hit the ≤ {time} target?',
      lastNightQuestionGeneric: 'Did you hit last night’s target?',
      yes: 'Yes',
      late: 'Late',
      lateNote: 'Last night check-in: late',
      confirmFailed: 'Failed to save confirmation',
      emptyTitle: 'Start with one small habit',
      emptyBody: 'No habits yet. Add your own to start tracking consistency.',
      emptyAction: 'Open habit list',
      checkinFailed: 'Failed to save check-in',
      minimumVersion: 'Minimum version: {version}',
      bonusFull: 'Full bonus',
      minimumBadge: 'Minimum version · streak safe',
      undoCheckin: 'Undo check-in',
      logOnTime: 'Log on time',
      decreaseAria: 'Decrease {title}',
      increaseAria: 'Increase {title}',
      amountAria: 'Amount for {title}',
      durationAria: 'Duration for {title}',
      noteAria: 'Note for {title}',
      notePlaceholder: 'Optional note · saved with Save',
      startSeconds: 'Start {seconds}s',
      minimumDone: 'Minimum version done',
      noteLabel: 'Note: {note}',
      previousDay: 'Previous day',
      nextDay: 'Next day',
      backToToday: 'Back to today',
      undo: 'Undo',
      toastFull: 'Habit marked complete',
      toastMinimum: 'Habit logged as minimum version',
      toastSkip: 'Habit skipped',
      toastPartial: 'Check-in saved',
      toastRemoved: 'Check-in removed',
      toastUndone: 'Check-in undone',
    },
    reflection: {
      title: 'Evening reflection',
      subtitle: 'Close the day briefly and honestly.',
      mood: 'Mood',
      moodPlaceholder: 'Choose mood',
      mood1: 'Heavy',
      mood2: 'Not great',
      mood3: 'Neutral',
      mood4: 'Good',
      mood5: 'Very good',
      gratitude: 'Grateful for',
      gratitudePlaceholder: 'One good thing today…',
      spiritual: 'Spiritual note',
      spiritualPlaceholder: 'Reflect on your spiritual journey…',
      focus: "Tomorrow's focus",
      focusPlaceholder: 'One small intention for tomorrow…',
      save: 'Save reflection',
      saved: 'Reflection saved.',
      saveFailed: 'Failed to save reflection',
    },
    progress: {
      title: 'Progress',
      kicker: 'Consistency trail',
      subtitle: 'See the small steps you have kept.',
      loading: 'Calculating progress…',
      loadFailed: 'Failed to load progress',
      filterLabel: 'Show progress for',
      allHabits: 'All habits',
      byCategory: 'By category',
      byHabit: 'By habit',
      summaryAria: 'Progress summary',
      currentStreak: 'Current streak',
      bestStreak: 'Best streak',
      consistency30: '30-day consistency',
      combinedNote:
        'The combined streak continues only if every scheduled habit is done. Consistency uses all scheduled days.',
      milestoneTitle: 'Best streak milestones',
      achieved: 'Reached',
      notYet: 'Not yet',
      notesTitle: 'Recent notes',
      notesEmpty: 'No notes under this filter yet.',
      deletedHabit: 'Deleted habit',
      reflectionsTitle: 'Reflection history',
      reflectionsEmpty: 'No saved reflections yet.',
      moodSummary: ' · Mood {mood}/5',
      range: 'Heatmap range: {start} to {end}',
      weeklyTitle: 'Weekly summary',
      weeklyDesc: 'Three quick numbers from your active habit history.',
      weeklyActiveHistory: 'from active habit history',
      weeklyConsistency: '7-day consistency',
      weeklyLongestStreak: 'Longest streak',
      weeklyMostMissed: 'Most missed habit',
      weeklyTargets: '{completed}/{total} targets done',
      noTargets7d: 'No targets in the last 7 days',
      mostMissedDetail: '{missed} of {scheduled} targets missed · {days} days',
      noMissed: 'Nothing missed',
    },
    heatmap: {
      title: 'Last 365 days',
      desc: 'Tap a cell to see that day in detail.',
      scrollLeft: 'Scroll heatmap left',
      scrollRight: 'Scroll heatmap right',
      regionAria: '365-day heatmap; scrolls horizontally',
      cellAria: '{date}: {completed} of {total} habits complete, {level}',
      selectedSummary: '{date}: {completed}/{total} done',
      legendAria: 'Intensity legend',
      level0: 'Nothing done',
      level1: '1–25% done',
      level2: '26–50% done',
      level3: '51–75% done',
      level4: '76–100% done',
      showTable: 'Show data table',
      hideTable: 'Hide data table',
      caption: 'Heatmap data for the last 365 days',
      dateColumn: 'Date',
      completedColumn: 'Done',
      levelColumn: 'Level',
      empty: 'No habits completed in this range yet.',
    },
    habits: {
      kicker: 'A meaningful plan',
      title: 'Dreams & Habits',
      subtitle: 'Tie small steps to your bigger reason.',
      loading: 'Loading habit management…',
      reorderFailed: 'Failed to save order',
      selectDayError: 'Pick at least one active day',
      saveFailed: 'Failed to save changes',
      deleteFailed: 'Failed to delete data',
      archiveFailed: 'Failed to change archive status',
      dreams: 'Dreams',
      dreamsEmpty: 'No dreams yet. Add a big goal you want to reach.',
      targetDate: ' · Due {date}',
      editDream: 'Edit dream',
      deleteDream: 'Delete dream',
      deleteDreamConfirm:
        'Delete the dream “{title}”? Related habits stay, but the link is removed.',
      categories: 'Categories',
      categoriesEmpty: 'Create a category first to add habits.',
      orderLabel: 'order {order}',
      editCategory: 'Edit category',
      deleteCategory: 'Delete category',
      deleteCategoryConfirm: 'Delete category “{name}”?',
      habitsTitle: 'Habit list',
      habitsEmpty: 'No habits yet. Start with one small repeatable action.',
      categoryMissing: 'Category not found',
      moveUp: 'Move habit up',
      moveDown: 'Move habit down',
      editHabit: 'Edit habit',
      activateHabit: 'Activate habit',
      archiveHabit: 'Archive habit',
      deleteHabit: 'Delete habit',
      deleteHabitConfirm:
        'Delete “{title}” and its entire history? This cannot be undone.',
      archived: 'Archived',
      activeDays: 'Active: {days}',
      addDream: 'Add dream',
      addCategory: 'Add category',
      addHabit: 'Add habit',
      name: 'Name',
      color: 'Color',
      iconName: 'Lucide icon name',
      order: 'Order',
      titleLabel: 'Title',
      why: 'Reason (why statement)',
      targetDateLabel: 'Target date',
      status: 'Status',
      statusActive: 'Active',
      statusAchieved: 'Achieved',
      statusPaused: 'Paused',
      habitTitle: 'Habit title',
      categoryLabel: 'Category',
      dreamOptional: 'Dream (optional)',
      noDream: 'No dream',
      minimumVersionLabel: 'Minimum version',
      type: 'Type',
      unit: 'Unit',
      target: 'Target',
      targetMax: 'Max target',
      scheduleTime: 'Scheduled time',
      timeRule: 'Time rule',
      timeRuleNone: 'No limit',
      timeRuleBefore: 'Before time',
      checkinLabel: 'Check-in timing',
      sameDay: 'Same day',
      nextMorning: 'Next morning for yesterday',
      activeDaysLabel: 'Active days',
      externalLink: 'External link',
      saveChanges: 'Save changes',
      basicSection: 'Basics',
      advancedSection: 'Advanced settings',
      advancedFilled: 'Some advanced settings are filled in',
      newCategory: '+ New category',
      newCategoryName: 'New category name',
      newCategoryAdd: 'Create',
      newCategoryCancel: 'Cancel',
      defaultCategoryName: 'General',
      scheduleHelper: 'Times before 12:00 go to Morning; no time or 12:00 onward go to Flexible/Evening.',
    },
    starter: {
      title: 'Quick start with a Starter Pack',
      subtitle: 'Pick a ready-made pack. Categories and habits are created automatically and can be edited anytime.',
      apply: 'Add pack',
      applying: 'Adding…',
      applied: 'Pack added: {created} new habits.',
      alreadyApplied: 'All habits in this pack already exist.',
      failed: 'Failed to add pack',
      habitsCount: '{count} habits',
    },
    timer: {
      focusTitle: 'Focus timer',
      close: 'Close timer',
      recorded: '{value} {unit} logged',
      unitDefault: 'seconds',
      target: 'Target {seconds}s',
      bonus: 'Bonus {seconds}s',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      saveFailed: 'Failed to save timer',
    },
    backup: {
      title: 'Backup reminder',
      never: 'You have never backed up your Kairos data.',
      stale: 'Last backup was {days} days ago.',
      hint: 'Data lives only on this device. Download a JSON backup to keep it safe.',
      exportNow: 'Back up now',
      openSettings: 'Open Settings',
      dismiss: 'Dismiss backup reminder',
      success: 'Backup downloaded: {fileName}',
      failed: 'Failed to export data.',
    },
    settings: {
      title: 'Settings',
      kicker: 'At your own rhythm',
      subtitle: 'Adjust appearance, motto, and planned rest days.',
      themeTitle: 'Theme',
      themeDesc: 'Choose the look you find comfortable.',
      dark: 'Dark',
      light: 'Light',
      languageTitle: 'Language',
      languageDesc: 'Choose the display language.',
      rhythmTitle: 'Daily rhythm',
      mottoLabel: 'Daily motto',
      graceLabel: 'Grace days per week',
      graceHint:
        'Skipped days within your quota keep the streak without counting as a miss.',
      save: 'Save settings',
      saved: 'Settings saved.',
      saveFailed: 'Failed to save settings',
      backupTitle: 'Data & backup',
      backupDesc:
        'Data is stored locally on this device. Use Export/Import JSON to back it up or move it.',
      lastBackup: 'Last backed up:',
      noBackup: 'Never',
      backupToday: 'Today',
      backupDaysAgo: '{n} days ago',
      processing: 'Processing…',
      export: 'Export JSON',
      import: 'Import JSON',
      exportSuccess: 'Backup downloaded: {fileName}',
      importSuccess: 'Imported {habits} habits and {logs} logs. Reloading…',
      exportFailed: 'Failed to export data.',
      importFailed: 'Failed to import the JSON file.',
    },
    about: {
      title: 'About',
      version: 'Version',
      repository: 'GitHub Repository',
      feedback: 'Send Feedback / Report Bug',
      feedbackTitle: '[Feedback] ',
      feedbackBody: 'Describe your suggestion or the bug you found:\n\n---\nVersion: v{version}\nLanguage: {locale}\nMode: {mode}\n',
      license: 'License',
      standalone: 'PWA (standalone)',
      browser: 'Browser',
    },
    pwa: {
      updateTitle: 'New version available',
      updateDesc: 'Update Kairos to use the latest version.',
      updateAction: 'Update now',
      installTitle: 'Install Kairos',
      installDesc: 'Install Kairos on your device for quick, offline access.',
      installAction: 'Install',
      later: 'Later',
    },
  },
  es: {
    nav: { today: 'Hoy', progress: 'Progreso', habits: 'Hábitos', settings: 'Ajustes' },
    groups: { morning: 'Mañana', flexible: 'Flexible', evening: 'Noche' },
    common: {
      mainNav: 'Navegación principal',
      save: 'Guardar',
      saving: 'Guardando…',
      add: 'Añadir',
      closeForm: 'Cerrar formulario',
      days: '{n} días',
      progressAria: '{completed} de {total} hábitos completados, {percentage} por ciento',
      doneCount: '{completed}/{total} hechos',
      loadFailed: 'No se pudieron cargar los datos',
    },
    today: {
      stepTitle: 'Pasos de hoy',
      cardTitle: 'Pequeño, pero constante.',
      subtitle: 'Completa la versión mínima en días difíciles.',
      markDone: 'Marcar como hecho',
      loading: 'Cargando el plan de hoy…',
      defaultMotto: 'Fiel en las cosas pequeñas',
      dailyProgressAria: 'Progreso diario',
      lastNightTitle: 'Confirmación de anoche',
      lastNightQuestionTime: '¿Cumpliste el objetivo de ≤ {time}?',
      lastNightQuestionGeneric: '¿Cumpliste el objetivo de anoche?',
      yes: 'Sí',
      late: 'Tarde',
      lateNote: 'Confirmación de anoche: tarde',
      confirmFailed: 'No se pudo guardar la confirmación',
      emptyTitle: 'Empieza con un hábito pequeño',
      emptyBody:
        'Aún no hay hábitos. Añade los tuyos para empezar a registrar la constancia.',
      emptyAction: 'Abrir lista de hábitos',
      checkinFailed: 'No se pudo guardar el registro',
      minimumVersion: 'Versión mínima: {version}',
      bonusFull: 'Bono completo',
      minimumBadge: 'Versión mínima · racha a salvo',
      undoCheckin: 'Deshacer registro',
      logOnTime: 'Registrar a tiempo',
      decreaseAria: 'Reducir {title}',
      increaseAria: 'Aumentar {title}',
      amountAria: 'Cantidad de {title}',
      durationAria: 'Duración de {title}',
      noteAria: 'Nota de {title}',
      notePlaceholder: 'Nota opcional · se guarda con Guardar',
      startSeconds: 'Iniciar {seconds}s',
      minimumDone: 'Ya hice la versión mínima',
      noteLabel: 'Nota: {note}',
      previousDay: 'Día anterior',
      nextDay: 'Día siguiente',
      backToToday: 'Volver a hoy',
      undo: 'Deshacer',
      toastFull: 'Hábito marcado como hecho',
      toastMinimum: 'Hábito registrado como versión mínima',
      toastSkip: 'Hábito omitido',
      toastPartial: 'Registro guardado',
      toastRemoved: 'Registro eliminado',
      toastUndone: 'Registro deshecho',
    },
    reflection: {
      title: 'Reflexión nocturna',
      subtitle: 'Cierra el día con brevedad y honestidad.',
      mood: 'Estado de ánimo',
      moodPlaceholder: 'Elige el estado de ánimo',
      mood1: 'Pesado',
      mood2: 'No muy bien',
      mood3: 'Neutral',
      mood4: 'Bien',
      mood5: 'Muy bien',
      gratitude: 'Motivo de gratitud',
      gratitudePlaceholder: 'Una cosa buena de hoy…',
      spiritual: 'Nota espiritual',
      spiritualPlaceholder: 'Reflexiona sobre tu camino espiritual…',
      focus: 'Enfoque de mañana',
      focusPlaceholder: 'Una pequeña intención para mañana…',
      save: 'Guardar reflexión',
      saved: 'Reflexión guardada.',
      saveFailed: 'No se pudo guardar la reflexión',
    },
    progress: {
      title: 'Progreso',
      kicker: 'Rastro de constancia',
      subtitle: 'Mira los pequeños pasos que has mantenido.',
      loading: 'Calculando el progreso…',
      loadFailed: 'No se pudo cargar el progreso',
      filterLabel: 'Mostrar progreso de',
      allHabits: 'Todos los hábitos',
      byCategory: 'Por categoría',
      byHabit: 'Por hábito',
      summaryAria: 'Resumen del progreso',
      currentStreak: 'Racha actual',
      bestStreak: 'Mejor racha',
      consistency30: 'Constancia de 30 días',
      combinedNote:
        'La racha combinada solo continúa si se completan todos los hábitos programados. La constancia usa todos los días programados.',
      milestoneTitle: 'Hitos de la mejor racha',
      achieved: 'Logrado',
      notYet: 'Aún no',
      notesTitle: 'Notas recientes',
      notesEmpty: 'Aún no hay notas con este filtro.',
      deletedHabit: 'Hábito eliminado',
      reflectionsTitle: 'Historial de reflexiones',
      reflectionsEmpty: 'Aún no hay reflexiones guardadas.',
      moodSummary: ' · Ánimo {mood}/5',
      range: 'Rango del mapa: de {start} a {end}',
      weeklyTitle: 'Resumen semanal',
      weeklyDesc: 'Tres cifras rápidas de tu historial de hábitos activos.',
      weeklyActiveHistory: 'del historial de hábitos activos',
      weeklyConsistency: 'Constancia de 7 días',
      weeklyLongestStreak: 'Racha más larga',
      weeklyMostMissed: 'Hábito más omitido',
      weeklyTargets: '{completed}/{total} objetivos cumplidos',
      noTargets7d: 'Sin objetivos en los últimos 7 días',
      mostMissedDetail: '{missed} de {scheduled} objetivos omitidos · {days} días',
      noMissed: 'Nada omitido',
    },
    heatmap: {
      title: 'Últimos 365 días',
      desc: 'Toca una celda para ver el detalle del día.',
      scrollLeft: 'Desplazar el mapa a la izquierda',
      scrollRight: 'Desplazar el mapa a la derecha',
      regionAria: 'Mapa de 365 días; se desplaza horizontalmente',
      cellAria: '{date}: {completed} de {total} hábitos completados, {level}',
      selectedSummary: '{date}: {completed}/{total} hechos',
      legendAria: 'Leyenda de intensidad',
      level0: 'Sin completar',
      level1: '1–25% hecho',
      level2: '26–50% hecho',
      level3: '51–75% hecho',
      level4: '76–100% hecho',
      showTable: 'Ver la tabla de datos',
      hideTable: 'Ocultar la tabla de datos',
      caption: 'Datos del mapa de los últimos 365 días',
      dateColumn: 'Fecha',
      completedColumn: 'Hechos',
      levelColumn: 'Nivel',
      empty: 'Aún no hay hábitos completados en este rango.',
    },
    habits: {
      kicker: 'Un plan con sentido',
      title: 'Sueños y hábitos',
      subtitle: 'Conecta los pasos pequeños con tu gran motivo.',
      loading: 'Cargando la gestión de hábitos…',
      reorderFailed: 'No se pudo guardar el orden',
      selectDayError: 'Elige al menos un día activo',
      saveFailed: 'No se pudieron guardar los cambios',
      deleteFailed: 'No se pudieron borrar los datos',
      archiveFailed: 'No se pudo cambiar el estado de archivo',
      dreams: 'Sueños',
      dreamsEmpty: 'Aún no hay sueños. Añade una gran meta que quieras alcanzar.',
      targetDate: ' · Meta {date}',
      editDream: 'Editar sueño',
      deleteDream: 'Eliminar sueño',
      deleteDreamConfirm:
        '¿Eliminar el sueño «{title}»? Los hábitos relacionados se mantienen, pero se quita el vínculo.',
      categories: 'Categorías',
      categoriesEmpty: 'Crea una categoría primero para añadir hábitos.',
      orderLabel: 'orden {order}',
      editCategory: 'Editar categoría',
      deleteCategory: 'Eliminar categoría',
      deleteCategoryConfirm: '¿Eliminar la categoría «{name}»?',
      habitsTitle: 'Lista de hábitos',
      habitsEmpty: 'Aún no hay hábitos. Empieza con una acción pequeña y repetible.',
      categoryMissing: 'Categoría no encontrada',
      moveUp: 'Subir el hábito',
      moveDown: 'Bajar el hábito',
      editHabit: 'Editar hábito',
      activateHabit: 'Activar hábito',
      archiveHabit: 'Archivar hábito',
      deleteHabit: 'Eliminar hábito',
      deleteHabitConfirm:
        '¿Eliminar «{title}» y todo su historial? Esta acción no se puede deshacer.',
      archived: 'Archivado',
      activeDays: 'Activo: {days}',
      addDream: 'Añadir sueño',
      addCategory: 'Añadir categoría',
      addHabit: 'Añadir hábito',
      name: 'Nombre',
      color: 'Color',
      iconName: 'Nombre del icono Lucide',
      order: 'Orden',
      titleLabel: 'Título',
      why: 'Razón (why statement)',
      targetDateLabel: 'Fecha objetivo',
      status: 'Estado',
      statusActive: 'Activo',
      statusAchieved: 'Logrado',
      statusPaused: 'En pausa',
      habitTitle: 'Título del hábito',
      categoryLabel: 'Categoría',
      dreamOptional: 'Sueño (opcional)',
      noDream: 'Sin sueño',
      minimumVersionLabel: 'Versión mínima',
      type: 'Tipo',
      unit: 'Unidad',
      target: 'Objetivo',
      targetMax: 'Objetivo máximo',
      scheduleTime: 'Hora programada',
      timeRule: 'Regla de tiempo',
      timeRuleNone: 'Sin límite',
      timeRuleBefore: 'Antes de la hora',
      checkinLabel: 'Confirmación',
      sameDay: 'El mismo día',
      nextMorning: 'A la mañana siguiente, por ayer',
      activeDaysLabel: 'Días activos',
      externalLink: 'Enlace externo',
      saveChanges: 'Guardar cambios',
      basicSection: 'Básico',
      advancedSection: 'Ajustes avanzados',
      advancedFilled: 'Hay ajustes avanzados completados',
      newCategory: '+ Nueva categoría',
      newCategoryName: 'Nombre de la nueva categoría',
      newCategoryAdd: 'Crear',
      newCategoryCancel: 'Cancelar',
      defaultCategoryName: 'General',
      scheduleHelper: 'Las horas antes de las 12:00 van a Mañana; sin hora o desde las 12:00 van a Flexible/Noche.',
    },
    starter: {
      title: 'Empieza rápido con un Starter Pack',
      subtitle: 'Elige un paquete listo. Las categorías y hábitos se crean automáticamente y se pueden editar cuando quieras.',
      apply: 'Añadir paquete',
      applying: 'Añadiendo…',
      applied: 'Paquete añadido: {created} hábitos nuevos.',
      alreadyApplied: 'Todos los hábitos de este paquete ya existen.',
      failed: 'No se pudo añadir el paquete',
      habitsCount: '{count} hábitos',
    },
    timer: {
      focusTitle: 'Temporizador de enfoque',
      close: 'Cerrar temporizador',
      recorded: '{value} {unit} registrados',
      unitDefault: 'segundos',
      target: 'Objetivo {seconds}s',
      bonus: 'Bono {seconds}s',
      start: 'Iniciar',
      pause: 'Pausar',
      resume: 'Continuar',
      saveFailed: 'No se pudo guardar el temporizador',
    },
    backup: {
      title: 'Recordatorio de respaldo',
      never: 'Aún no has respaldado tus datos de Kairos.',
      stale: 'El último respaldo fue hace {days} días.',
      hint: 'Los datos solo viven en este dispositivo. Descarga un respaldo JSON para mantenerlos seguros.',
      exportNow: 'Respaldar ahora',
      openSettings: 'Abrir Ajustes',
      dismiss: 'Cerrar recordatorio de respaldo',
      success: 'Respaldo descargado: {fileName}',
      failed: 'No se pudieron exportar los datos.',
    },
    settings: {
      title: 'Ajustes',
      kicker: 'A tu propio ritmo',
      subtitle: 'Ajusta la apariencia, el lema y los días de descanso.',
      themeTitle: 'Tema',
      themeDesc: 'Elige el aspecto más cómodo.',
      dark: 'Oscuro',
      light: 'Claro',
      languageTitle: 'Idioma',
      languageDesc: 'Elige el idioma de la aplicación.',
      rhythmTitle: 'Ritmo diario',
      mottoLabel: 'Lema diario',
      graceLabel: 'Días de gracia por semana',
      graceHint:
        'Los días omitidos dentro de tu cupo mantienen la racha sin contar como fallo.',
      save: 'Guardar ajustes',
      saved: 'Ajustes guardados.',
      saveFailed: 'No se pudieron guardar los ajustes',
      backupTitle: 'Datos y respaldo',
      backupDesc:
        'Los datos se guardan localmente en este dispositivo. Usa Exportar/Importar JSON para respaldarlos o moverlos.',
      lastBackup: 'Último respaldo:',
      noBackup: 'Nunca',
      backupToday: 'Hoy',
      backupDaysAgo: 'Hace {n} días',
      processing: 'Procesando…',
      export: 'Exportar JSON',
      import: 'Importar JSON',
      exportSuccess: 'Respaldo descargado: {fileName}',
      importSuccess: 'Se importaron {habits} hábitos y {logs} registros. Recargando…',
      exportFailed: 'No se pudieron exportar los datos.',
      importFailed: 'No se pudo importar el archivo JSON.',
    },
    about: {
      title: 'Acerca de la aplicación',
      version: 'Versión',
      repository: 'Repositorio de GitHub',
      feedback: 'Enviar sugerencia / Reportar error',
      feedbackTitle: '[Comentarios] ',
      feedbackBody: 'Describe tu sugerencia o el error que encontraste:\n\n---\nVersion: v{version}\nLanguage: {locale}\nMode: {mode}\n',
      license: 'Licencia',
      standalone: 'PWA (standalone)',
      browser: 'Navegador',
    },
    pwa: {
      updateTitle: 'Nueva versión disponible',
      updateDesc: 'Actualiza Kairos para usar la última versión.',
      updateAction: 'Actualizar ahora',
      installTitle: 'Instala Kairos',
      installDesc: 'Instala Kairos en tu dispositivo para un acceso rápido y sin conexión.',
      installAction: 'Instalar',
      later: 'Ahora no',
    },
  },
  zh: {
    nav: { today: '今天', progress: '进度', habits: '习惯', settings: '设置' },
    groups: { morning: '早晨', flexible: '灵活', evening: '晚上' },
    common: {
      mainNav: '主导航',
      save: '保存',
      saving: '正在保存…',
      add: '添加',
      closeForm: '关闭表单',
      days: '{n} 天',
      progressAria: '已完成 {completed}/{total} 个习惯，{percentage}%',
      doneCount: '{completed}/{total} 已完成',
      loadFailed: '数据加载失败',
    },
    today: {
      stepTitle: '今日步骤',
      cardTitle: '微小，但持之以恒。',
      subtitle: '在艰难的日子里完成最低目标即可。',
      markDone: '标记完成',
      loading: '正在加载今天的计划…',
      defaultMotto: '在小事上忠心',
      dailyProgressAria: '每日进度',
      lastNightTitle: '昨晚确认',
      lastNightQuestionTime: '是否达成 ≤ {time} 的目标？',
      lastNightQuestionGeneric: '昨晚的目标达成了吗？',
      yes: '是',
      late: '迟到',
      lateNote: '昨晚确认：迟到',
      confirmFailed: '确认保存失败',
      emptyTitle: '从一个小习惯开始',
      emptyBody: '还没有习惯。添加自己的习惯，开始记录坚持。',
      emptyAction: '打开习惯列表',
      checkinFailed: '打卡保存失败',
      minimumVersion: '最低版本：{version}',
      bonusFull: '额外奖励',
      minimumBadge: '最低版本 · 连续记录安全',
      undoCheckin: '取消打卡',
      logOnTime: '按时记录',
      decreaseAria: '减少 {title}',
      increaseAria: '增加 {title}',
      amountAria: '{title} 的数量',
      durationAria: '{title} 的时长',
      noteAria: '{title} 的备注',
      notePlaceholder: '可选备注 · 随保存一并记录',
      startSeconds: '开始 {seconds} 秒',
      minimumDone: '已完成最低版本',
      noteLabel: '备注：{note}',
      previousDay: '前一天',
      nextDay: '后一天',
      backToToday: '回到今天',
      undo: '撤销',
      toastFull: '习惯已标记完成',
      toastMinimum: '习惯已记录为最低版本',
      toastSkip: '已跳过习惯',
      toastPartial: '打卡已保存',
      toastRemoved: '打卡已取消',
      toastUndone: '打卡已撤销',
    },
    reflection: {
      title: '晚间反思',
      subtitle: '简短而诚实地结束这一天。',
      mood: '心情',
      moodPlaceholder: '选择心情',
      mood1: '沉重',
      mood2: '不太好',
      mood3: '一般',
      mood4: '良好',
      mood5: '很好',
      gratitude: '值得感恩的事',
      gratitudePlaceholder: '今天的一件好事…',
      spiritual: '灵性笔记',
      spiritualPlaceholder: '记录灵性旅程的反思…',
      focus: '明日重点',
      focusPlaceholder: '为明天定一个小目标…',
      save: '保存反思',
      saved: '反思已保存。',
      saveFailed: '反思保存失败',
    },
    progress: {
      title: '进度',
      kicker: '坚持的足迹',
      subtitle: '看看你坚持下来的每一步。',
      loading: '正在计算进度…',
      loadFailed: '进度加载失败',
      filterLabel: '显示进度：',
      allHabits: '全部习惯',
      byCategory: '按分类',
      byHabit: '按习惯',
      summaryAria: '进度概览',
      currentStreak: '当前连续',
      bestStreak: '最佳连续',
      consistency30: '30 天稳定度',
      combinedNote: '只有完成所有已排程习惯，合并连续才会延续。稳定度按全部排程日计算。',
      milestoneTitle: '最佳连续里程碑',
      achieved: '已达成',
      notYet: '未达成',
      notesTitle: '最近备注',
      notesEmpty: '此筛选下还没有备注。',
      deletedHabit: '已删除的习惯',
      reflectionsTitle: '反思记录',
      reflectionsEmpty: '还没有保存的反思。',
      moodSummary: ' · 心情 {mood}/5',
      range: '热力图范围：{start} 至 {end}',
      weeklyTitle: '每周摘要',
      weeklyDesc: '来自活跃习惯历史的三项速览数据。',
      weeklyActiveHistory: '来自活跃习惯历史',
      weeklyConsistency: '近 7 天稳定度',
      weeklyLongestStreak: '最长连续',
      weeklyMostMissed: '最常遗漏的习惯',
      weeklyTargets: '已完成 {completed}/{total} 个目标',
      noTargets7d: '近 7 天没有目标',
      mostMissedDetail: '{scheduled} 个目标中遗漏 {missed} 个 · {days} 天',
      noMissed: '没有遗漏',
    },
    heatmap: {
      title: '最近 365 天',
      desc: '点击单元格查看当天详情。',
      scrollLeft: '向左滚动热力图',
      scrollRight: '向右滚动热力图',
      regionAria: '365 天热力图；可横向滚动',
      cellAria: '{date}: 已完成 {completed}/{total} 个习惯，{level}',
      selectedSummary: '{date}：{completed}/{total} 已完成',
      legendAria: '强度图例',
      level0: '尚未完成',
      level1: '完成 1–25%',
      level2: '完成 26–50%',
      level3: '完成 51–75%',
      level4: '完成 76–100%',
      showTable: '查看数据表',
      hideTable: '隐藏数据表',
      caption: '最近 365 天热力图数据',
      dateColumn: '日期',
      completedColumn: '已完成',
      levelColumn: '强度',
      empty: '此范围内还没有完成的习惯。',
    },
    habits: {
      kicker: '有意义的计划',
      title: '梦想与习惯',
      subtitle: '让微小的行动与更大的理由相连。',
      loading: '正在加载习惯管理…',
      reorderFailed: '排序保存失败',
      selectDayError: '请至少选择一天',
      saveFailed: '更改保存失败',
      deleteFailed: '数据删除失败',
      archiveFailed: '归档状态更新失败',
      dreams: '梦想',
      dreamsEmpty: '还没有梦想。添加一个你想实现的大目标。',
      targetDate: ' · 目标 {date}',
      editDream: '编辑梦想',
      deleteDream: '删除梦想',
      deleteDreamConfirm: '删除梦想“{title}”？相关习惯会保留，但会解除关联。',
      categories: '分类',
      categoriesEmpty: '请先创建分类，再添加习惯。',
      orderLabel: '顺序 {order}',
      editCategory: '编辑分类',
      deleteCategory: '删除分类',
      deleteCategoryConfirm: '删除分类“{name}”？',
      habitsTitle: '习惯列表',
      habitsEmpty: '还没有习惯。从一个可重复的小行动开始。',
      categoryMissing: '未找到分类',
      moveUp: '上移习惯',
      moveDown: '下移习惯',
      editHabit: '编辑习惯',
      activateHabit: '启用习惯',
      archiveHabit: '归档习惯',
      deleteHabit: '删除习惯',
      deleteHabitConfirm: '删除习惯“{title}”及其全部记录？此操作无法撤销。',
      archived: '已归档',
      activeDays: '启用日：{days}',
      addDream: '添加梦想',
      addCategory: '添加分类',
      addHabit: '添加习惯',
      name: '名称',
      color: '颜色',
      iconName: 'Lucide 图标名称',
      order: '顺序',
      titleLabel: '标题',
      why: '理由（why statement）',
      targetDateLabel: '目标日期',
      status: '状态',
      statusActive: '启用',
      statusAchieved: '已实现',
      statusPaused: '暂停',
      habitTitle: '习惯标题',
      categoryLabel: '分类',
      dreamOptional: '梦想（可选）',
      noDream: '无关联梦想',
      minimumVersionLabel: '最低版本',
      type: '类型',
      unit: '单位',
      target: '目标',
      targetMax: '目标上限',
      scheduleTime: '计划时间',
      timeRule: '时间规则',
      timeRuleNone: '不限',
      timeRuleBefore: '在时间之前',
      checkinLabel: '确认时机',
      sameDay: '当天',
      nextMorning: '次日早晨确认昨天',
      activeDaysLabel: '启用日',
      externalLink: '外部链接',
      saveChanges: '保存更改',
      basicSection: '基础',
      advancedSection: '高级设置',
      advancedFilled: '部分高级设置已填写',
      newCategory: '+ 新分类',
      newCategoryName: '新分类名称',
      newCategoryAdd: '创建',
      newCategoryCancel: '取消',
      defaultCategoryName: '通用',
      scheduleHelper: '12:00 前的时间归入“早晨”；未设置时间或 12:00 及之后归入“灵活/晚上”。',
    },
    starter: {
      title: '用 Starter Pack 快速开始',
      subtitle: '选择一个现成套餐。分类和习惯会自动创建，可随时修改。',
      apply: '添加套餐',
      applying: '添加中…',
      applied: '已添加套餐：{created} 个新习惯。',
      alreadyApplied: '此套餐中的所有习惯都已存在。',
      failed: '添加套餐失败',
      habitsCount: '{count} 个习惯',
    },
    timer: {
      focusTitle: '专注计时器',
      close: '关闭计时器',
      recorded: '已记录 {value} {unit}',
      unitDefault: '秒',
      target: '目标 {seconds} 秒',
      bonus: '额外 {seconds} 秒',
      start: '开始',
      pause: '暂停',
      resume: '继续',
      saveFailed: '计时器保存失败',
    },
    backup: {
      title: '备份提醒',
      never: '你还没有备份 Kairos 数据。',
      stale: '上次备份是在 {days} 天前。',
      hint: '数据只保存在本设备上。下载 JSON 备份以确保安全。',
      exportNow: '立即备份',
      openSettings: '打开设置',
      dismiss: '关闭备份提醒',
      success: '备份已下载：{fileName}',
      failed: '数据导出失败。',
    },
    settings: {
      title: '设置',
      kicker: '按自己的节奏',
      subtitle: '调整外观、箴言与计划休息日。',
      themeTitle: '主题',
      themeDesc: '选择舒适的外观。',
      dark: '深色',
      light: '浅色',
      languageTitle: '语言',
      languageDesc: '选择应用显示语言。',
      rhythmTitle: '每日节奏',
      mottoLabel: '每日箴言',
      graceLabel: '每周宽限天数',
      graceHint: '额度内的跳过日会保留连续记录，不算遗漏。',
      save: '保存设置',
      saved: '设置已保存。',
      saveFailed: '设置保存失败',
      backupTitle: '数据与备份',
      backupDesc: '数据保存在本设备本地。使用导出/导入 JSON 进行备份或迁移。',
      lastBackup: '上次备份：',
      noBackup: '从未备份',
      backupToday: '今天',
      backupDaysAgo: '{n} 天前',
      processing: '处理中…',
      export: '导出 JSON',
      import: '导入 JSON',
      exportSuccess: '备份已下载：{fileName}',
      importSuccess: '已导入 {habits} 个习惯和 {logs} 条记录。正在重新加载…',
      exportFailed: '数据导出失败。',
      importFailed: 'JSON 文件导入失败。',
    },
    about: {
      title: '关于应用',
      version: '版本',
      repository: 'GitHub 仓库',
      feedback: '反馈建议 / 报告问题',
      feedbackTitle: '[反馈] ',
      feedbackBody: '请描述你的建议或遇到的问题：\n\n---\nVersion: v{version}\nLanguage: {locale}\nMode: {mode}\n',
      license: '许可证',
      standalone: 'PWA（独立模式）',
      browser: '浏览器',
    },
    pwa: {
      updateTitle: '新版本可用',
      updateDesc: '更新 Kairos 以使用最新版本。',
      updateAction: '立即更新',
      installTitle: '安装 Kairos',
      installDesc: '将 Kairos 安装到你的设备，随时快速离线访问。',
      installAction: '安装',
      later: '稍后',
    },
  },
  hi: {
    nav: { today: 'आज', progress: 'प्रगति', habits: 'आदतें', settings: 'सेटिंग्स' },
    groups: { morning: 'सुबह', flexible: 'लचीला', evening: 'शाम' },
    common: {
      mainNav: 'मुख्य नेविगेशन',
      save: 'सहेजें',
      saving: 'सहेजा जा रहा है…',
      add: 'जोड़ें',
      closeForm: 'फ़ॉर्म बंद करें',
      days: '{n} दिन',
      progressAria: '{total} में से {completed} आदतें पूरी, {percentage} प्रतिशत',
      doneCount: '{completed}/{total} पूर्ण',
      loadFailed: 'डेटा लोड नहीं हो सका',
    },
    today: {
      stepTitle: 'आज के कदम',
      cardTitle: 'छोटा, पर निरंतर।',
      subtitle: 'कठिन दिनों में न्यूनतम संस्करण पूरा करें।',
      markDone: 'पूर्ण चिह्नित करें',
      loading: 'आज की योजना लोड हो रही है…',
      defaultMotto: 'छोटी बातों में ईमानदार',
      dailyProgressAria: 'दैनिक प्रगति',
      lastNightTitle: 'कल रात की पुष्टि',
      lastNightQuestionTime: 'क्या ≤ {time} का लक्ष्य पूरा हुआ?',
      lastNightQuestionGeneric: 'क्या कल रात का लक्ष्य पूरा हुआ?',
      yes: 'हाँ',
      late: 'देर से',
      lateNote: 'कल रात की पुष्टि: देर से',
      confirmFailed: 'पुष्टि सहेजी नहीं जा सकी',
      emptyTitle: 'एक छोटी आदत से शुरू करें',
      emptyBody: 'अभी कोई आदत नहीं। निरंतरता दर्ज करने के लिए अपनी आदतें जोड़ें।',
      emptyAction: 'आदत सूची खोलें',
      checkinFailed: 'चेक-इन सहेजा नहीं जा सका',
      minimumVersion: 'न्यूनतम संस्करण: {version}',
      bonusFull: 'पूरा बोनस',
      minimumBadge: 'न्यूनतम संस्करण · स्ट्रीक सुरक्षित',
      undoCheckin: 'चेक-इन रद्द करें',
      logOnTime: 'समय पर दर्ज करें',
      decreaseAria: '{title} घटाएँ',
      increaseAria: '{title} बढ़ाएँ',
      amountAria: '{title} की मात्रा',
      durationAria: '{title} की अवधि',
      noteAria: '{title} का नोट',
      notePlaceholder: 'वैकल्पिक नोट · सहेजें के साथ दर्ज होगा',
      startSeconds: '{seconds} सेकंड शुरू करें',
      minimumDone: 'न्यूनतम संस्करण हो गया',
      noteLabel: 'नोट: {note}',
      previousDay: 'पिछला दिन',
      nextDay: 'अगला दिन',
      backToToday: 'आज पर वापस जाएँ',
      undo: 'पूर्ववत करें',
      toastFull: 'आदत पूर्ण चिह्नित',
      toastMinimum: 'आदत न्यूनतम संस्करण में दर्ज',
      toastSkip: 'आदत छोड़ी गई',
      toastPartial: 'चेक-इन सहेजा गया',
      toastRemoved: 'चेक-इन हटाया गया',
      toastUndone: 'चेक-इन पूर्ववत किया गया',
    },
    reflection: {
      title: 'शाम का चिंतन',
      subtitle: 'दिन को संक्षेप में और ईमानदारी से समेटें।',
      mood: 'मनोदशा',
      moodPlaceholder: 'मनोदशा चुनें',
      mood1: 'भारी',
      mood2: 'ठीक नहीं',
      mood3: 'सामान्य',
      mood4: 'अच्छा',
      mood5: 'बहुत अच्छा',
      gratitude: 'कृतज्ञता',
      gratitudePlaceholder: 'आज की एक अच्छी बात…',
      spiritual: 'आध्यात्मिक नोट',
      spiritualPlaceholder: 'आध्यात्मिक यात्रा पर चिंतन…',
      focus: 'कल का फोकस',
      focusPlaceholder: 'कल के लिए एक छोटा संकल्प…',
      save: 'चिंतन सहेजें',
      saved: 'चिंतन सहेजा गया।',
      saveFailed: 'चिंतन सहेजा नहीं जा सका',
    },
    progress: {
      title: 'प्रगति',
      kicker: 'निरंतरता की राह',
      subtitle: 'देखें कि आपने कौन-कौन से छोटे कदम निभाए।',
      loading: 'प्रगति की गणना हो रही है…',
      loadFailed: 'प्रगति लोड नहीं हो सकी',
      filterLabel: 'प्रगति दिखाएँ',
      allHabits: 'सभी आदतें',
      byCategory: 'श्रेणी के अनुसार',
      byHabit: 'आदत के अनुसार',
      summaryAria: 'प्रगति सारांश',
      currentStreak: 'वर्तमान स्ट्रीक',
      bestStreak: 'सर्वश्रेष्ठ स्ट्रीक',
      consistency30: '30-दिन की निरंतरता',
      combinedNote:
        'संयुक्त स्ट्रीक तभी जारी रहता है जब सभी निर्धारित आदतें पूरी हों। निरंतरता सभी निर्धारित दिनों पर आधारित है।',
      milestoneTitle: 'सर्वश्रेष्ठ स्ट्रीक के पड़ाव',
      achieved: 'प्राप्त',
      notYet: 'अभी नहीं',
      notesTitle: 'हाल के नोट',
      notesEmpty: 'इस फ़िल्टर में अभी कोई नोट नहीं।',
      deletedHabit: 'हटाई गई आदत',
      reflectionsTitle: 'चिंतन इतिहास',
      reflectionsEmpty: 'अभी कोई चिंतन सहेजा नहीं गया।',
      moodSummary: ' · मनोदशा {mood}/5',
      range: 'हीटमैप सीमा: {start} से {end} तक',
      weeklyTitle: 'साप्ताहिक सारांश',
      weeklyDesc: 'सक्रिय आदत इतिहास से तीन त्वरित आँकड़े।',
      weeklyActiveHistory: 'सक्रिय आदत इतिहास से',
      weeklyConsistency: 'पिछले 7 दिनों की निरंतरता',
      weeklyLongestStreak: 'सबसे लंबी स्ट्रीक',
      weeklyMostMissed: 'सबसे अधिक छूटी आदत',
      weeklyTargets: '{total} में से {completed} लक्ष्य पूरे',
      noTargets7d: 'पिछले 7 दिनों में कोई लक्ष्य नहीं',
      mostMissedDetail: '{scheduled} में से {missed} लक्ष्य छूटे · {days} दिन',
      noMissed: 'कुछ नहीं छूटा',
    },
    heatmap: {
      title: 'पिछले 365 दिन',
      desc: 'किसी सेल पर टैप करें तो उस दिन का विवरण दिखेगा।',
      scrollLeft: 'हीटमैप बाईं ओर खिसकाएँ',
      scrollRight: 'हीटमैप दाईं ओर खिसकाएँ',
      regionAria: '365-दिन हीटमैप; क्षैतिज रूप से स्क्रॉल हो सकता है',
      cellAria: '{date}: {total} में से {completed} आदतें पूरी, {level}',
      selectedSummary: '{date}: {completed}/{total} पूर्ण',
      legendAria: 'तीव्रता संकेत',
      level0: 'कुछ नहीं हुआ',
      level1: '1–25% पूर्ण',
      level2: '26–50% पूर्ण',
      level3: '51–75% पूर्ण',
      level4: '76–100% पूर्ण',
      showTable: 'डेटा तालिका देखें',
      hideTable: 'डेटा तालिका छिपाएँ',
      caption: 'पिछले 365 दिनों के हीटमैप डेटा',
      dateColumn: 'तारीख',
      completedColumn: 'पूर्ण',
      levelColumn: 'स्तर',
      empty: 'इस अवधि में अभी कोई आदत पूरी नहीं हुई।',
    },
    habits: {
      kicker: 'अर्थपूर्ण योजना',
      title: 'सपने और आदतें',
      subtitle: 'छोटे कदमों को अपने बड़े कारण से जोड़ें।',
      loading: 'आदत प्रबंधन लोड हो रहा है…',
      reorderFailed: 'क्रम सहेजा नहीं जा सका',
      selectDayError: 'कम से कम एक सक्रिय दिन चुनें',
      saveFailed: 'बदलाव सहेजे नहीं जा सके',
      deleteFailed: 'डेटा हटाया नहीं जा सका',
      archiveFailed: 'संग्रह स्थिति बदली नहीं जा सकी',
      dreams: 'सपने',
      dreamsEmpty: 'अभी कोई सपना नहीं। कोई बड़ा लक्ष्य जोड़ें जिसे पाना चाहते हैं।',
      targetDate: ' · लक्ष्य {date}',
      editDream: 'सपना बदलें',
      deleteDream: 'सपना हटाएँ',
      deleteDreamConfirm:
        'सपना “{title}” हटाएँ? संबंधित आदतें बनी रहेंगी, पर लिंक हट जाएगा।',
      categories: 'श्रेणियाँ',
      categoriesEmpty: 'आदतें जोड़ने से पहले एक श्रेणी बनाएँ।',
      orderLabel: 'क्रम {order}',
      editCategory: 'श्रेणी बदलें',
      deleteCategory: 'श्रेणी हटाएँ',
      deleteCategoryConfirm: 'श्रेणी “{name}” हटाएँ?',
      habitsTitle: 'आदत सूची',
      habitsEmpty: 'अभी कोई आदत नहीं। एक छोटी, दोहराने योग्य क्रिया से शुरू करें।',
      categoryMissing: 'श्रेणी नहीं मिली',
      moveUp: 'आदत ऊपर करें',
      moveDown: 'आदत नीचे करें',
      editHabit: 'आदत बदलें',
      activateHabit: 'आदत सक्रिय करें',
      archiveHabit: 'आदत संग्रह करें',
      deleteHabit: 'आदत हटाएँ',
      deleteHabitConfirm: 'आदत “{title}” और उसका पूरा इतिहास हटाएँ? इसे पूर्ववत नहीं किया जा सकता।',
      archived: 'संग्रहित',
      activeDays: 'सक्रिय: {days}',
      addDream: 'सपना जोड़ें',
      addCategory: 'श्रेणी जोड़ें',
      addHabit: 'आदत जोड़ें',
      name: 'नाम',
      color: 'रंग',
      iconName: 'Lucide आइकन नाम',
      order: 'क्रम',
      titleLabel: 'शीर्षक',
      why: 'कारण (why statement)',
      targetDateLabel: 'लक्ष्य तिथि',
      status: 'स्थिति',
      statusActive: 'सक्रिय',
      statusAchieved: 'प्राप्त',
      statusPaused: 'रुका हुआ',
      habitTitle: 'आदत का शीर्षक',
      categoryLabel: 'श्रेणी',
      dreamOptional: 'सपना (वैकल्पिक)',
      noDream: 'बिना सपना',
      minimumVersionLabel: 'न्यूनतम संस्करण',
      type: 'प्रकार',
      unit: 'इकाई',
      target: 'लक्ष्य',
      targetMax: 'अधिकतम लक्ष्य',
      scheduleTime: 'निर्धारित समय',
      timeRule: 'समय नियम',
      timeRuleNone: 'कोई सीमा नहीं',
      timeRuleBefore: 'समय से पहले',
      checkinLabel: 'पुष्टि',
      sameDay: 'उसी दिन',
      nextMorning: 'अगली सुबह कल के लिए',
      activeDaysLabel: 'सक्रिय दिन',
      externalLink: 'बाहरी लिंक',
      saveChanges: 'बदलाव सहेजें',
      basicSection: 'बुनियादी',
      advancedSection: 'उन्नत सेटिंग्स',
      advancedFilled: 'कुछ उन्नत सेटिंग्स भरी हुई हैं',
      newCategory: '+ नई श्रेणी',
      newCategoryName: 'नई श्रेणी का नाम',
      newCategoryAdd: 'बनाएँ',
      newCategoryCancel: 'रद्द करें',
      defaultCategoryName: 'सामान्य',
      scheduleHelper: '12:00 से पहले का समय सुबह समूह में जाता है; बिना समय या 12:00 के बाद लचीला/शाम समूह में।',
    },
    starter: {
      title: 'स्टार्टर पैक से जल्दी शुरू करें',
      subtitle: 'तैयार पैक चुनें। श्रेणियाँ और आदतें अपने आप बन जाती हैं और कभी भी बदली जा सकती हैं।',
      apply: 'पैक जोड़ें',
      applying: 'जोड़ा जा रहा है…',
      applied: 'पैक जोड़ा गया: {created} नई आदतें।',
      alreadyApplied: 'इस पैक की सभी आदतें पहले से मौजूद हैं।',
      failed: 'पैक जोड़ने में विफल',
      habitsCount: '{count} आदतें',
    },
    timer: {
      focusTitle: 'फ़ोकस टाइमर',
      close: 'टाइमर बंद करें',
      recorded: '{value} {unit} दर्ज',
      unitDefault: 'सेकंड',
      target: 'लक्ष्य {seconds} सेकंड',
      bonus: 'बोनस {seconds} सेकंड',
      start: 'शुरू करें',
      pause: 'रोकें',
      resume: 'जारी रखें',
      saveFailed: 'टाइमर सहेजा नहीं जा सका',
    },
    backup: {
      title: 'बैकअप अनुस्मारक',
      never: 'आपने कभी Kairos डेटा का बैकअप नहीं लिया।',
      stale: 'पिछला बैकअप {days} दिन पहले था।',
      hint: 'डेटा केवल इस डिवाइस पर रहता है। सुरक्षा के लिए JSON बैकअप डाउनलोड करें।',
      exportNow: 'अभी बैकअप लें',
      openSettings: 'सेटिंग्स खोलें',
      dismiss: 'बैकअप अनुस्मारक बंद करें',
      success: 'बैकअप डाउनलोड हुआ: {fileName}',
      failed: 'डेटा निर्यात नहीं हो सका।',
    },
    settings: {
      title: 'सेटिंग्स',
      kicker: 'अपनी लय में',
      subtitle: 'रूप, आदर्श वाक्य और नियोजित विश्राम दिन सेट करें।',
      themeTitle: 'थीम',
      themeDesc: 'वह रूप चुनें जो आरामदायक लगे।',
      dark: 'डार्क',
      light: 'लाइट',
      languageTitle: 'भाषा',
      languageDesc: 'ऐप की भाषा चुनें।',
      rhythmTitle: 'दैनिक लय',
      mottoLabel: 'दैनिक आदर्श वाक्य',
      graceLabel: 'प्रति सप्ताह ग्रेस दिन',
      graceHint: 'कोटा के भीतर छोड़े गए दिन स्ट्रीक बनाए रखते हैं और चूक नहीं गिने जाते।',
      save: 'सेटिंग्स सहेजें',
      saved: 'सेटिंग्स सहेजी गईं।',
      saveFailed: 'सेटिंग्स सहेजी नहीं जा सकीं',
      backupTitle: 'डेटा और बैकअप',
      backupDesc:
        'डेटा इस डिवाइस पर स्थानीय रूप से रहता है। बैकअप या स्थानांतरण के लिए JSON निर्यात/आयात करें।',
      lastBackup: 'पिछला बैकअप:',
      noBackup: 'कभी नहीं',
      backupToday: 'आज',
      backupDaysAgo: '{n} दिन पहले',
      processing: 'प्रक्रिया जारी…',
      export: 'JSON निर्यात करें',
      import: 'JSON आयात करें',
      exportSuccess: 'बैकअप डाउनलोड हुआ: {fileName}',
      importSuccess: '{habits} आदतें और {logs} लॉग आयात हुए। पुनः लोड हो रहा है…',
      exportFailed: 'डेटा निर्यात नहीं हो सका।',
      importFailed: 'JSON फ़ाइल आयात नहीं हो सकी।',
    },
    about: {
      title: 'ऐप के बारे में',
      version: 'संस्करण',
      repository: 'GitHub रिपॉज़िटरी',
      feedback: 'सुझाव भेजें / बग रिपोर्ट करें',
      feedbackTitle: '[प्रतिक्रिया] ',
      feedbackBody: 'अपना सुझाव या मिला बग बताएँ:\n\n---\nVersion: v{version}\nLanguage: {locale}\nMode: {mode}\n',
      license: 'लाइसेंस',
      standalone: 'PWA (स्टैंडअलोन)',
      browser: 'ब्राउज़र',
    },
    pwa: {
      updateTitle: 'नया संस्करण उपलब्ध है',
      updateDesc: 'नवीनतम संस्करण के लिए Kairos अपडेट करें।',
      updateAction: 'अभी अपडेट करें',
      installTitle: 'Kairos इंस्टॉल करें',
      installDesc: 'तेज़ ऑफ़लाइन एक्सेस के लिए Kairos को अपने डिवाइस पर इंस्टॉल करें।',
      installAction: 'इंस्टॉल करें',
      later: 'बाद में',
    },
  },
};
