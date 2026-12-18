# project-graf-jadwal

**SaDa KRS — Academic & KRS Planner Khusus Mahasiswa S1 Sains Data ITS (Kurikulum 2023–2028)**

Aplikasi web minimalis bergaya modern flat pastel (*matcha green + charcoal + soft mint-cream*) untuk membantu mahasiswa **S1 Sains Data, Departemen Statistika, FSAD ITS** menyusun KRS, memvalidasi batas SKS dari IPS semester sebelumnya, melihat dosen pengampu resmi, dan memantau jadwal kuliah Senin–Jumat secara otomatis.

## 4 Menu Utama

1. **Dashboard** — Ringkasan IPS semester lalu, batas maksimal SKS, total SKS yang dipilih, status KRS, ringkasan sesi Senin–Jumat, jadwal kuliah terdekat, komposisi SKS, dan tabel aturan batas SKS.
2. **KRS / Pilih Matkul** — Pemilihan mata kuliah resmi Kurikulum 2023–2028 (Semester 1–8 & 11 MK Pilihan), kalkulasi SKS otomatis, validasi batas SKS dari IPS (menolak penambahan & mengunci tombol Submit jika melebihi batas), serta informasi dosen & jadwal otomatis (read-only).
3. **Jadwal Kuliah** — Tampilan **Senin–Jumat** (grid mingguan & timeline harian) yang terisi otomatis dari pilihan KRS berdasarkan database jadwal resmi Departemen Statistika ITS + deteksi bentrok otomatis berbasis graf interval. Mata kuliah tanpa jadwal resmi ditampilkan jujur sebagai *"Jadwal belum tersedia"*.
4. **Settings** — Pengaturan **Nama Mahasiswa**, **Semester Aktif (1–8)**, **IPS Semester Sebelumnya (0,00–4,00)**, dan **Tahun Akademik** (`2026/2027 Gasal`, `2025/2026 Genap`, `2025/2026 Gasal`), plus referensi direktori 38 dosen resmi ITS (read-only).

## Aturan Batas SKS Berdasarkan IPS Semester Sebelumnya

| IPS Semester Sebelumnya | Maksimal SKS |
| :--- | :---: |
| IPS ≥ 3,50 | **24 SKS** |
| 3,00 ≤ IPS < 3,50 | **22 SKS** |
| 2,50 ≤ IPS < 3,00 | **20 SKS** |
| 2,00 ≤ IPS < 2,50 | **18 SKS** |
| IPS < 2,00 | **16 SKS** |

## Referensi Data Resmi ITS

- Kurikulum 2023–2028 S1 Sains Data ITS: https://www.its.ac.id/statistika/akademik/program-studi/s1-sains-data/kurikulum-2023-2028/
- Daftar Dosen Departemen Statistika ITS: https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/
- Jadwal Kuliah Resmi Departemen Statistika ITS: https://www.its.ac.id/statistika/jadwal-kuliah/

## Menjalankan & Pengujian

```bash
npm install
npm run dev
npm run lint
npm test
npm run build
```
