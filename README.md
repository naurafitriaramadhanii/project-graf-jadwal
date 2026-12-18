# project-graf-jadwal

**SaDa KRS — Academic & KRS Planner Khusus Mahasiswa S1 Sains Data ITS (Kurikulum 2023–2028)**

Aplikasi web minimalis bergaya modern flat pastel (**Matcha Green, Obsidian Charcoal, Putih Bersih, dan Mint-Cream**) dengan logo grafik untuk membantu mahasiswa **S1 Sains Data, Departemen Statistika, FSAD ITS** menyusun KRS, memvalidasi batas SKS dari IPS semester sebelumnya, mengecek syarat paritas & prasyarat mata kuliah, serta mengelola jadwal kuliah Senin–Jumat.

## 4 Menu Utama

1. **Dashboard** — Ringkasan IPS semester lalu, batas maksimal SKS, total SKS terpilih, status KRS, ringkasan sesi Senin–Jumat, jadwal kuliah terdekat, komposisi SKS, dan tabel aturan batas SKS.
2. **KRS / Pilih Matkul** — Pemilihan mata kuliah resmi Kurikulum 2023–2028 (Semester 1–8 & 11 MK Pilihan), kalkulasi SKS otomatis, validasi batas SKS dari IPS, validasi **Paritas Semester (Ganjil/Genap & Akselerasi)**, validasi **Prasyarat Ketat** dengan panel simulasi riwayat kelulusan MK, serta informasi dosen pengampu resmi (*"Dosen akan diumumkan menyusul"* jika belum tercantum).
3. **Jadwal Kuliah** — Paket jadwal resmi Departemen Statistika ITS yang sudah sinkron & terpaket (Senin–Jumat & Timeline Harian), disertai bagian **Mata Kuliah Terpilih — Pilih & Atur Jadwal** khusus MKU / luar departemen (seperti *Kalkulus II*, *Pancasila*, *Bahasa Inggris*, *Teknopreneur*) dengan validasi ketat agar tidak bentrok dengan jadwal paket departemen.
4. **Settings** — Pengaturan **Nama Mahasiswa**, **Semester Aktif (1–8)**, **IPS Semester Sebelumnya (0,00–4,00)**, dan **Tahun Akademik** (`2026/2027 Gasal`, `2025/2026 Genap`, `2025/2026 Gasal`), plus referensi direktori 38 dosen resmi Departemen Statistika ITS.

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
