# project-graf-jadwal

**SaDa Plan — Academic Planner Khusus Mahasiswa S1 Sains Data ITS (Kurikulum 2023–2028)**

Aplikasi web produktivitas akademik modern, responsif, dan aesthetic yang dirancang khusus untuk mahasiswa Program Studi **S1 Sains Data, Departemen Statistika, Fakultas Sains dan Analitika Data (FSAD), Institut Teknologi Sepuluh Nopember (ITS)**.

## Fitur Utama

1. **Dashboard** — Greeting personal, profil mahasiswa, flexible semester switcher (1–8), ringkasan jumlah MK & SKS, jadwal kuliah hari ini, daftar tugas mendekati deadline, progres belajar per mata kuliah, dan grafik statistik belajar mingguan.
2. **My Schedule** — Tampilan **Weekly**, **Daily**, dan **Calendar View**; tambah/edit/hapus jadwal kuliah dengan kode warna pastel per mata kuliah, serta **deteksi bentrok jadwal otomatis berbasis graf konflik interval**.
3. **My Courses** — Daftar mata kuliah resmi Kurikulum 2023–2028 per semester (1–8) & katalog MK Pilihan, status (`Not Taken`, `In Progress`, `Passed`), progres per MK, pengaturan manual dosen/kelas/ruangan, dan tautan **Silabus & RPS PDF resmi ITS**.
4. **Assignments** — Assignment tracker tampilan Board & List, prioritas (`Low`, `Medium`, `High`, `Urgent`), status (`To Do`, `In Progress`, `Completed`), pengingat deadline, dan indikator tugas mendesak.
5. **Study Planner** — Jadwal belajar mandiri (mata kuliah, tanggal, jam, durasi, target belajar), built-in **Focus Timer (Pomodoro)**, checklist penyelesaian, dan weekly study progress.
6. **Academic Journey (Integrasi Kurikulum Resmi ITS)** — Roadmap Semester 1–8 (144 SKS), jalur pilihan **Business Intelligence & Data Analyst** dan **Data Scientist**, **Visualisasi Interaktif Graf Prasyarat (DAG)**, simulator perencanaan KRS semester berikutnya, serta **Direktori Resmi 38 Dosen Departemen Statistika ITS**.
7. **Progress & Achievements** — Grafik capaian SKS Semester 1–8, distribusi MK lulus vs belum lulus, weekly learning area chart, learning streak, total jam belajar, milestone badges otomatis, dan catatan pencapaian personal.
8. **Settings** — Profil mahasiswa, pemilihan semester fleksibel tanpa login, pilihan MK Agama ITS, pengaturan target belajar & pengingat deadline, serta ekspor/impor backup JSON dan pemisahan data master ITS vs data personal (`localStorage`).

## Referensi Resmi ITS

- Kurikulum 2023–2028 S1 Sains Data ITS: https://www.its.ac.id/statistika/akademik/program-studi/s1-sains-data/kurikulum-2023-2028/
- Direktori Dosen Departemen Statistika ITS: https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/

## Teknologi

- **React 19** + **TypeScript 5.8**
- **Vite 6** + **Tailwind CSS 4**
- **Recharts** (Visualisasi grafik akademik)
- **Lucide React** (Ikonografi modern)
- **Vitest** (Automated unit testing)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

### Testing & Build Produksi

```bash
npm run lint
npm test
npm run build
```
