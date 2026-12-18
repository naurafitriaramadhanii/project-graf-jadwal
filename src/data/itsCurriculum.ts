import type { MasterCourse } from '../types/planner';

/**
 * OFFICIAL MASTER CURRICULUM DATA
 * Source: Kurikulum 2023-2028 Program Studi S1 Sains Data,
 * Departemen Statistika, Fakultas Sains dan Analitika Data (FSAD), ITS
 * URL: https://www.its.ac.id/statistika/akademik/program-studi/s1-sains-data/kurikulum-2023-2028/
 *
 * Strictly separated from personal student data.
 * No fabricated lecturer assignments or unverified data.
 */

export const OFFICIAL_CURRICULUM_LINKS = {
  curriculumPage:
    'https://www.its.ac.id/statistika/akademik/program-studi/s1-sains-data/kurikulum-2023-2028/',
  lecturerDirectory:
    'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/',
  cplMatrixPdf:
    'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/10/Matrik-CPL-dan-Mata-Kuliah-Prodi-Sains-Data.pdf',
  pengayaanListPdf:
    'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/List-MK-pengayaan-ITS-2023.pdf',
  mbkmSopPdf:
    'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SOP-MBKM-Sains-Data.pdf',
  mbkmConversionPdf:
    'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2026/03/rekomendasi-konversi-s1-sains-data-v1.1.pdf',
  academicTimelinePdf:
    'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2026/09/Linimasa-S1-Stats-S1-SaDa_v04.pdf',
} as const;

export const TOTAL_GRADUATION_SKS = 144;
export const MANDATORY_ELECTIVE_SLOTS = 4; // MK Pilihan I (Sem 6) + MK Pilihan II-IV (Sem 7) = 12 SKS

export const SEMESTER_RECOMMENDED_SKS: Record<number, number> = {
  1: 19,
  2: 17,
  3: 21,
  4: 20,
  5: 20,
  6: 21,
  7: 20,
  8: 6,
};

/**
 * Core curriculum courses & slots across Semester 1-8 (Total = 144 SKS)
 */
export const CORE_CURRICULUM_COURSES: MasterCourse[] = [
  // ===================== SEMESTER 1 (19 SKS) =====================
  {
    id: 'SB234101',
    code: 'SB234101',
    name: 'Biologi',
    sks: 2,
    recommendedSemester: 1,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SB234101_SILABUS-BIOLOGI.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SB234101_RPS-BIOLOGI.pdf',
    handbookLabel: 'RPS',
    description:
      'Fondasi ilmu hayati dan sistem biologis sebagai landasan analitika data hayati & lingkungan.',
  },
  {
    id: 'SM234101',
    code: 'SM234101',
    name: 'Kalkulus I',
    sks: 3,
    recommendedSemester: 1,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SM234101_Silabus-Kalkulus-1.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SM234101_RPS-Kalkulus-1.pdf',
    handbookLabel: 'RPS',
    description:
      'Limit, kekontinuan, turunan, integral fungsi satu variabel serta aplikasinya dalam pemodelan.',
  },
  {
    id: 'SD234101',
    code: 'SD234101',
    name: 'Aljabar Linear',
    sks: 3,
    recommendedSemester: 1,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Aljabar-Linier.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Aljabar-Linier_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Matriks, sistem persamaan linear, ruang vektor, nilai eigen, dan dekomposisi matriks untuk sains data.',
  },
  {
    id: 'SF234103',
    code: 'SF234103',
    name: 'Fisika Mekanika',
    sks: 3,
    recommendedSemester: 1,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SF234103_SILABUS-FISIKA-Mekanika.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SF234103_RPS_FISIKA-MEKANIKA.pdf',
    handbookLabel: 'RPS',
    description:
      'Kinematika, dinamika, usaha-energi, dan pemodelan matematis fenomena mekanika dasar.',
  },
  {
    id: 'SD234102',
    code: 'SD234102',
    name: 'Statistika Dasar',
    sks: 3,
    recommendedSemester: 1,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Statistika-Dasar.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Statistika-Dasar_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Statistika deskriptif, konsep peluang, distribusi dasar, estimasi parameter, dan pengujian hipotesis.',
  },
  {
    id: 'SD234103',
    code: 'SD234103',
    name: 'Dasar Pemrograman',
    sks: 3,
    recommendedSemester: 1,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Dasar-Pemrograman.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Dasar-Pemrograman_27-Mei-2024_v2.pdf',
    handbookLabel: 'RPS',
    description:
      'Logika pemrograman, kontrol alur, fungsi, struktur data dasar, dan implementasi algoritmik.',
  },
  {
    id: 'SD234104',
    code: 'SD234104',
    name: 'Pengantar Sains Data',
    sks: 2,
    recommendedSemester: 1,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Pengantar-Sains-Data.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/1_Pengantar-Sains-Data_27-Mei-2024_v2.pdf',
    handbookLabel: 'RPS',
    description:
      'Gambaran umum ekosistem sains data, siklus hidup data, etika data, dan peran Data Scientist / Analyst.',
  },

  // ===================== SEMESTER 2 (17 SKS) =====================
  {
    id: 'SM234201',
    code: 'SM234201',
    name: 'Kalkulus II',
    sks: 3,
    recommendedSemester: 2,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SM234201_Silabus-Kalkulus-2.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/SM234201_RPS-Kalkulus-2.pdf',
    handbookLabel: 'RPS',
    description:
      'Teknik integrasi lanjutan, deret tak hingga, fungsi multivariabel, turunan parsial, dan integral lipat.',
  },
  {
    id: 'SD234201',
    code: 'SD234201',
    name: 'Teori Statistika I',
    sks: 3,
    recommendedSemester: 2,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Teori-Statistika-I.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Teori-Statistika-I_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Teori peluang matematis, variabel acak diskrit & kontinu, distribusi bersama, dan ekspektasi matematis.',
  },
  {
    id: 'SD234202',
    code: 'SD234202',
    name: 'Metode Numerik',
    sks: 3,
    recommendedSemester: 2,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Metode-Numerik.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Metode-Numerik_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Aproksimasi akar persamaan, interpolasi, diferensiasi & integrasi numerik, serta analisis galat.',
  },
  {
    id: 'SD234203',
    code: 'SD234203',
    name: 'Manajemen Basis Data',
    sks: 2,
    recommendedSemester: 2,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Manajemen-Basis-Data.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Manajemen-Basis-Data_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Pemodelan ERD, normalisasi basis data relasional, perancangan skema, dan kueri SQL.',
  },
  {
    id: 'SD234204',
    code: 'SD234204',
    name: 'Pemrograman Open Source',
    sks: 3,
    recommendedSemester: 2,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Silabus-Pemrograman-Open-Source.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Pemrograman-Open-Source_27-Mei-2024_v1.pdf',
    handbookLabel: 'RPS',
    description:
      'Pengembangan perangkat lunak sains data dengan bahasa & pustaka open source (Python, R, Git).',
  },
  {
    id: 'SD234205',
    code: 'SD234205',
    name: 'Visualisasi Data Eksploratori',
    sks: 3,
    recommendedSemester: 2,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Visualisasi-Data-Eksploratori.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/2_Visualisasi-Data-Eksploratori_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Exploratory Data Analysis (EDA), prinsip persepsi visual, storytelling data, dan dashboard interaktif.',
  },

  // ===================== SEMESTER 3 (21 SKS) =====================
  {
    id: 'SD234301',
    code: 'SD234301',
    name: 'Matematika Diskrit',
    sks: 3,
    recommendedSemester: 3,
    category: 'Wajib',
    prerequisites: ['SM234201'],
    prerequisiteLabel: 'Kalkulus II',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Matematika-Diskrit.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Matematika-Diskrit_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Logika proposisi, himpunan, relasi, kombinatorika, teori graf, pohon, dan aplikasinya dalam komputasi.',
  },
  {
    id: 'SD234302',
    code: 'SD234302',
    name: 'Teori Statistika II',
    sks: 3,
    recommendedSemester: 3,
    category: 'Wajib',
    prerequisites: ['SD234201'],
    prerequisiteLabel: 'Teori Statistika I',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Teori-Statistika-II.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Teori-Statistika-II_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Distribusi sampling, metode penaksiran (MLE, MOM), sifat penaksir, dan teori pengujian hipotesis.',
  },
  {
    id: 'SD234303',
    code: 'SD234303',
    name: 'Data Warehouse',
    sks: 4,
    recommendedSemester: 3,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Data-Warehouse.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Data-Warehouse_27-Mei-2024_v2.pdf',
    handbookLabel: 'RPS',
    description:
      'Arsitektur data warehouse, dimensional modeling (star/snowflake schema), proses ETL, dan OLAP.',
  },
  {
    id: 'SD234304',
    code: 'SD234304',
    name: 'Teknik Sampling dan Data Wrangling',
    sks: 4,
    recommendedSemester: 3,
    category: 'Wajib',
    prerequisites: ['SD234102'],
    prerequisiteLabel: 'Statistika Dasar',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Teknik-Sampling-dan-Data-Wrangling.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Teknik-Sampling-dan-Data-Wrangling_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Rancangan penarikan sampel probabilitas/non-probabilitas, pembersihan data, imputasi, dan transformasi.',
  },
  {
    id: 'SD234305',
    code: 'SD234305',
    name: 'Pengantar Struktur Data dan Algoritma',
    sks: 3,
    recommendedSemester: 3,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Pengantar-Struktur-Data-dan-Algoritma.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Pengantar-Struktur-Data-dan-Algoritma_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Kompleksitas algoritma, array, linked list, stack, queue, tree, hash table, sorting, dan searching.',
  },
  {
    id: 'SD234306',
    code: 'SD234306',
    name: 'Pemodelan Statistika',
    sks: 4,
    recommendedSemester: 3,
    category: 'Wajib',
    prerequisites: ['SD234102'],
    prerequisiteLabel: 'Statistika Dasar',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Pemodelan-Statistika.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/3_Pemodelan-Statistika_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Regresi linear berganda, diagnostik model, ANOVA, regresi logistik, dan Generalized Linear Models.',
  },

  // ===================== SEMESTER 4 (20 SKS) =====================
  {
    id: 'SD234401',
    code: 'SD234401',
    name: 'Data Privacy and Security',
    sks: 2,
    recommendedSemester: 4,
    category: 'Wajib',
    prerequisites: ['SD234205'],
    prerequisiteLabel: 'Visualisasi Data Eksploratori',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Data-Privacy-and-Security.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Data-Privacy-and-Security_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Tata kelola privasi data (UU PDP/GDPR), anonimisasi, kriptografi dasar, dan keamanan sistem data.',
  },
  {
    id: 'SD234402',
    code: 'SD234402',
    name: 'Komputasi Sains Data',
    sks: 3,
    recommendedSemester: 4,
    category: 'Wajib',
    prerequisites: ['SD234204'],
    prerequisiteLabel: 'Pemrograman Open Source',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Komputasi-Sains-Data.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Komputasi-Sains-Data_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Komputasi statistik, resampling (bootstrap/jackknife), integrasi Monte Carlo, dan komputasi paralel dasar.',
  },
  {
    id: 'SD234403',
    code: 'SD234403',
    name: 'Pemodelan Stokastik',
    sks: 3,
    recommendedSemester: 4,
    category: 'Wajib',
    prerequisites: ['SD234102'],
    prerequisiteLabel: 'Statistika Dasar',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Pemodelan-Stokastik.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Pemodelan-Stokastik_27-Mei-2024-rev2.pdf',
    handbookLabel: 'RPS',
    description:
      'Rantai Markov waktu diskrit & kontinu, proses Poisson, teori antrian, dan pemodelan sistem acak.',
  },
  {
    id: 'SD234404',
    code: 'SD234404',
    name: 'Analisis Data Multivariat',
    sks: 3,
    recommendedSemester: 4,
    category: 'Wajib',
    prerequisites: ['SD234306'],
    prerequisiteLabel: 'Pemodelan Statistika',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Analisis-Data-Multivariat.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Analisis-Data-Multivariat_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'PCA, analisis faktor, MANOVA, analisis diskriminan, korelasi kanonik, dan pemodelan multivariat.',
  },
  {
    id: 'SD234405',
    code: 'SD234405',
    name: 'Data Mining',
    sks: 3,
    recommendedSemester: 4,
    category: 'Wajib',
    prerequisites: ['SD234306'],
    prerequisiteLabel: 'Pemodelan Statistika',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Data-Mining_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Pra-pemrosesan data, association rule mining, klasifikasi, klastering, dan evaluasi pola data.',
  },
  {
    id: 'SD234406',
    code: 'SD234406',
    name: 'Desain dan Analisis Simulasi',
    sks: 3,
    recommendedSemester: 4,
    category: 'Wajib',
    prerequisites: ['SD234305'],
    prerequisiteLabel: 'Pengantar Struktur Data dan Algoritma',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Desain-dan-Analisis-Simulasi.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Desain-dan-Analisis-Simulasi_27-Mei-2024_v2.pdf',
    handbookLabel: 'RPS',
    description:
      'Pembangkitan bilangan acak, simulasi kejadian diskrit, verifikasi & validasi model simulasi.',
  },
  {
    id: 'SD234407',
    code: 'SD234407',
    name: 'Metode Optimasi',
    sks: 3,
    recommendedSemester: 4,
    category: 'Wajib',
    prerequisites: ['SD234305'],
    prerequisiteLabel: 'Pengantar Struktur Data dan Algoritma',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Metode-Optimasi.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/4_Metode-Optimasi_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Pemrograman linear, metode simpleks, dualitas, optimasi nonlinear, dan optimasi gradien.',
  },

  // ===================== SEMESTER 5 (20 SKS) =====================
  {
    id: 'SD234501',
    code: 'SD234501',
    name: 'Pengolahan Citra dan Suara',
    sks: 4,
    recommendedSemester: 5,
    category: 'Wajib',
    prerequisites: ['SD234405'],
    prerequisiteLabel: 'Data Mining',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Pengolahan-Citra-dan-Suara.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Pengolahan-Citra-dan-Suara_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Ekstraksi fitur citra & sinyal audio, filtering, segmentasi, pengenalan pola visual dan suara.',
  },
  {
    id: 'SD234502',
    code: 'SD234502',
    name: 'Unsupervised Machine Learning',
    sks: 3,
    recommendedSemester: 5,
    category: 'Wajib',
    prerequisites: ['SD234404'],
    prerequisiteLabel: 'Analisis Data Multivariat',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Unsupervised-Machine-Learning.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Unsupervised-Machine-Learning_27-Mei-2024_v2.pdf',
    handbookLabel: 'RPS',
    description:
      'Klastering lanjut, reduksi dimensi nonlinear, deteksi anomali, mixture models, dan representasi laten.',
  },
  {
    id: 'SD234503',
    code: 'SD234503',
    name: 'Metode Optimasi Metaheuristik',
    sks: 3,
    recommendedSemester: 5,
    category: 'Wajib',
    prerequisites: ['SD234407'],
    prerequisiteLabel: 'Metode Optimasi',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Metode-Optimasi-Metaheuristik.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Metode-Optimasi-Metaheuristik_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Algoritma genetika, simulated annealing, particle swarm optimization, dan optimasi kombinatorial.',
  },
  {
    id: 'SD234504',
    code: 'SD234504',
    name: 'Supervised Machine Learning',
    sks: 3,
    recommendedSemester: 5,
    category: 'Wajib',
    prerequisites: ['SD234306', 'SD234405'],
    prerequisiteLabel: 'Pemodelan Statistika, Data Mining',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Supervised-Machine-Learning.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2026/09/5_Supervised-Machine-Learning_30-Juli-2026.pdf',
    handbookLabel: 'RPS',
    description:
      'Klasifikasi & regresi lanjutan, SVM, ensemble methods, neural networks, tuning & generalisasi model.',
  },
  {
    id: 'SD234505',
    code: 'SD234505',
    name: 'Analisis Big Data',
    sks: 4,
    recommendedSemester: 5,
    category: 'Wajib',
    prerequisites: ['SD234405'],
    prerequisiteLabel: 'Data Mining',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Analisis-Big-Data_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Pemrosesan data berskala besar terdistribusi (Hadoop/Spark), streaming analytics, dan analitika skalabel.',
  },
  {
    id: 'SD234506',
    code: 'SD234506',
    name: 'Text Mining',
    sks: 3,
    recommendedSemester: 5,
    category: 'Wajib',
    prerequisites: ['SD234405'],
    prerequisiteLabel: 'Data Mining',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Text-Mining.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/5_Text-Mining_27-Mei-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Pra-pemrosesan teks, TF-IDF, topic modeling, analisis sentimen, dan Natural Language Processing.',
  },

  // ===================== SEMESTER 6 (21 SKS) =====================
  {
    id: 'UG234911',
    code: 'UG234911',
    name: 'Pancasila',
    sks: 2,
    recommendedSemester: 6,
    category: 'MKU',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234911_Silabus-Pancasila-2021.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234911_RPS-PANCASILA-2023.pdf',
    handbookLabel: 'RPS',
    description:
      'Mata kuliah wajib umum pembentukan karakter kebangsaan dan etika ilmiah berlandaskan Pancasila.',
  },
  {
    id: 'UG234914',
    code: 'UG234914',
    name: 'Bahasa Inggris',
    sks: 2,
    recommendedSemester: 6,
    category: 'MKU',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234914_Silabus-Bahasa-Inggris-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234914_RPS-Bhs-Inggris-2023.pdf',
    handbookLabel: 'RPS',
    description:
      'Komunikasi akademik dan profesional berbahasa Inggris untuk publikasi dan presentasi sains data.',
  },
  {
    id: 'UG234915',
    code: 'UG234915',
    name: 'Teknopreneur',
    sks: 2,
    recommendedSemester: 6,
    category: 'MKU',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234915_Silabus-Kewirausahaan-Berbasis-Teknologi.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234915_RPS-TECHNOPRENEUR.pdf',
    handbookLabel: 'RPS',
    description:
      'Kewirausahaan berbasis teknologi, validasi produk digital, dan model bisnis berbasis inovasi.',
  },
  {
    id: 'UG234912',
    code: 'UG234912',
    name: 'Bahasa Indonesia',
    sks: 2,
    recommendedSemester: 6,
    category: 'MKU',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234912_Silabus-Bahasa-Indonesia-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234912_RPS-Bahasa-Indonesia-2023.pdf',
    handbookLabel: 'RPS',
    description:
      'Penulisan karya tulis ilmiah, tata bahasa baku, dan komunikasi akademik bahasa Indonesia.',
  },
  {
    id: 'MK-PENGAYAAN',
    code: 'PENGAYAAN',
    name: 'Mata Kuliah Pengayaan',
    sks: 3,
    recommendedSemester: 6,
    category: 'Pengayaan',
    prerequisites: [],
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/List-MK-pengayaan-ITS-2023.pdf',
    handbookLabel: 'Daftar Pengayaan ITS',
    description:
      'Mata kuliah lintas disiplin pilihan ITS untuk memperluas wawasan multidisiplin mahasiswa.',
  },
  {
    id: 'SD234601',
    code: 'SD234601',
    name: 'Proyek Sains Data',
    sks: 4,
    recommendedSemester: 6,
    category: 'Wajib',
    prerequisites: ['SD234306', 'SD234405'],
    prerequisiteLabel: 'Pemodelan Statistika, Data Mining',
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/6_Proyek-Sains-Data.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/6_Proyek-Sains-Data_13-Desember-2024.pdf',
    handbookLabel: 'RPS',
    description:
      'Proyek capstone end-to-end penyelesaian masalah nyata menggunakan pipeline sains data & ML.',
  },
  {
    id: 'SD234602',
    code: 'SD234602',
    name: 'Analitika Bisnis',
    sks: 3,
    recommendedSemester: 6,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/6_Analitika-Bisnis.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/6_Analitika-Bisnis_27-Mei-2024_v2.pdf',
    handbookLabel: 'RPS',
    description:
      'Analitika deskriptif, prediktif, dan preskriptif untuk pengambilan keputusan bisnis strategis.',
  },
  {
    id: 'SD2346-P1',
    code: 'SD2346--',
    name: 'MK Pilihan I',
    sks: 3,
    recommendedSemester: 6,
    category: 'Pilihan Slot',
    prerequisites: [],
    isElectiveSlot: true,
    description:
      'Slot Mata Kuliah Pilihan I (3 SKS). Pilih dari jalur Business Intelligence & Data Analyst atau Data Scientist.',
  },

  // ===================== SEMESTER 7 (20 SKS) =====================
  {
    id: 'UG23490X',
    code: 'UG23490X',
    name: 'Agama',
    sks: 2,
    recommendedSemester: 7,
    category: 'MKU',
    prerequisites: [],
    isAgamaSlot: true,
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234901_Silabus-PAI.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234901_RPS-PAI.pdf',
    handbookLabel: 'RPS',
    description:
      'Mata kuliah wajib umum Agama (Islam, Kristen, Katolik, Hindu, Buddha, atau Khonghucu — dapat dipilih di Pengaturan).',
  },
  {
    id: 'UG234913',
    code: 'UG234913',
    name: 'Kewarganegaraan',
    sks: 2,
    recommendedSemester: 7,
    category: 'MKU',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234913_Silabus-Kwn-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234913_Rps-Kwn-2023.pdf',
    handbookLabel: 'RPS',
    description:
      'Wawasan nusantara, demokrasi, konstitusi, dan peran warga negara di era transformasi digital.',
  },
  {
    id: 'SD234701',
    code: 'SD234701',
    name: 'Metodologi Penelitian Ilmiah',
    sks: 2,
    recommendedSemester: 7,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/7_Metodologi-Penelitian.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/7_Metodologi-Penelitian_12-Nov-2024_v3.pdf',
    handbookLabel: 'RPS',
    description:
      'Perumusan masalah penelitian, studi literatur, rancangan eksperimen, dan penyusunan proposal TA.',
  },
  {
    id: 'SD234702',
    code: 'SD234702',
    name: 'Kerja Praktik',
    sks: 2,
    recommendedSemester: 7,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/7_Kerja-Praktik.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/rev1_RPS-Sains-Data_Kerja-Praktik.pdf',
    handbookLabel: 'RPS',
    description:
      'Pengalaman praktik kerja di industri atau instansi untuk penerapan keilmuan sains data secara nyata.',
  },
  {
    id: 'UG234916',
    code: 'UG234916',
    name: 'Aplikasi Teknologi dan Transformasi Digital',
    sks: 3,
    recommendedSemester: 7,
    category: 'MKU',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234916_SILLABUS-APTEKTRANSIDI-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234916_RPS-APTEKTRANSIDI-2023.pdf',
    handbookLabel: 'RPS',
    description:
      'Pemanfaatan teknologi digital, inovasi sistem informasi, dan strategi transformasi digital organisasi.',
  },
  {
    id: 'SD2347-P2',
    code: 'SD2347--',
    name: 'MK Pilihan II',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan Slot',
    prerequisites: [],
    isElectiveSlot: true,
    description:
      'Slot Mata Kuliah Pilihan II (3 SKS). Pilih dari jalur Business Intelligence & Data Analyst atau Data Scientist.',
  },
  {
    id: 'SD2347-P3',
    code: 'SD2347--',
    name: 'MK Pilihan III',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan Slot',
    prerequisites: [],
    isElectiveSlot: true,
    description:
      'Slot Mata Kuliah Pilihan III (3 SKS). Pilih dari jalur Business Intelligence & Data Analyst atau Data Scientist.',
  },
  {
    id: 'SD2347-P4',
    code: 'SD2347--',
    name: 'MK Pilihan IV',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan Slot',
    prerequisites: [],
    isElectiveSlot: true,
    description:
      'Slot Mata Kuliah Pilihan IV (3 SKS). Pilih dari jalur Business Intelligence & Data Analyst atau Data Scientist.',
  },

  // ===================== SEMESTER 8 (6 SKS) =====================
  {
    id: 'SD234801',
    code: 'SD234801',
    name: 'Tugas Akhir',
    sks: 6,
    recommendedSemester: 8,
    category: 'Wajib',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/8_Tugas-Akhir.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/rev1_RPS-Sains-Data_Tugas-Akhir.pdf',
    handbookLabel: 'Handbook',
    description:
      'Penelitian mandiri komprehensif dan sidang skripsi sebagai syarat kelulusan Sarjana Sains Data ITS.',
  },
];

/**
 * Official Elective Courses Catalog (11 courses across 2 official career tracks)
 */
export const ELECTIVE_COURSES: MasterCourse[] = [
  // Track 1: Business Intelligence & Data Analyst (6 courses)
  {
    id: 'SD234611',
    code: 'SD234611',
    name: 'Visualisasi Data Spasio-Temporal',
    sks: 3,
    recommendedSemester: 6,
    category: 'Pilihan',
    track: 'Business Intelligence & Data Analyst',
    prerequisites: [],
    description:
      'Visualisasi interaktif data berdimensi ruang dan waktu untuk pemetaan pola geospasial dan tren.',
  },
  {
    id: 'SD234612',
    code: 'SD234612',
    name: 'Manajemen Resiko Keuangan',
    sks: 3,
    recommendedSemester: 6,
    category: 'Pilihan',
    track: 'Business Intelligence & Data Analyst',
    prerequisites: [],
    description:
      'Pemodelan risiko pasar, kredit, operasional, Value-at-Risk, dan analitika keuangan kuantitatif.',
  },
  {
    id: 'SD234613',
    code: 'SD234613',
    name: 'Pemasaran Digital',
    sks: 3,
    recommendedSemester: 6,
    category: 'Pilihan',
    track: 'Business Intelligence & Data Analyst',
    prerequisites: [],
    description:
      'Analitika kanal digital, segmentasi pelanggan, atribusi kampanye, dan optimasi konversi.',
  },
  {
    id: 'SD234614',
    code: 'SD234614',
    name: 'Bisnis Digital',
    sks: 3,
    recommendedSemester: 6,
    category: 'Pilihan',
    track: 'Business Intelligence & Data Analyst',
    prerequisites: [],
    description:
      'Ekosistem bisnis berbasis data, monetisasi platform digital, KPI bisnis, dan strategi pertumbuhan.',
  },
  {
    id: 'SD234715',
    code: 'SD234715',
    name: 'Topik Khusus',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan',
    track: 'Business Intelligence & Data Analyst',
    prerequisites: [],
    description:
      'Kajian topik mutakhir dalam Business Intelligence, Data Analytics, dan kebutuhan industri terkini.',
  },
  {
    id: 'SD234716',
    code: 'SD234716',
    name: 'Magang',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan',
    track: 'Business Intelligence & Data Analyst',
    prerequisites: [],
    description:
      'Program magang industri terstruktur untuk konversi SKS pilihan di bidang analitika data & BI.',
  },

  // Track 2: Data Scientist (5 courses)
  {
    id: 'SD234615',
    code: 'SD234615',
    name: 'Pengantar Komputasi Paralel',
    sks: 3,
    recommendedSemester: 6,
    category: 'Pilihan',
    track: 'Data Scientist',
    prerequisites: [],
    description:
      'Arsitektur paralel, pemrograman multi-core & GPU, serta percepatan komputasi pemodelan data.',
  },
  {
    id: 'SD234711',
    code: 'SD234711',
    name: 'Teknologi Cloud Computing',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan',
    track: 'Data Scientist',
    prerequisites: [],
    description:
      'Infrastruktur cloud, arsitektur layanan data cloud-native, deployment model ML, dan skalabilitas.',
  },
  {
    id: 'SD234712',
    code: 'SD234712',
    name: 'Komputasi Bayesian',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan',
    track: 'Data Scientist',
    prerequisites: [],
    description:
      'Inferensi Bayesian, Markov Chain Monte Carlo (MCMC), pemodelan hierarkis, dan estimasi posterior.',
  },
  {
    id: 'SD234713',
    code: 'SD234713',
    name: 'Peramalan Spasiotemporal',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan',
    track: 'Data Scientist',
    prerequisites: [],
    description:
      'Pemodelan dan peramalan data deret waktu berinteraksi spasial (STARIMA, kriging, spatiotemporal ML).',
  },
  {
    id: 'SD234714',
    code: 'SD234714',
    name: 'Teknologi Bioinformatika',
    sks: 3,
    recommendedSemester: 7,
    category: 'Pilihan',
    track: 'Data Scientist',
    prerequisites: [],
    description:
      'Analisis sekuens genomik, ekspresi gen, dan metode machine learning untuk data biomedis.',
  },
];

/**
 * Official Agama Course Options (ITS MKU)
 */
export const AGAMA_OPTIONS: MasterCourse[] = [
  {
    id: 'UG234901',
    code: 'UG234901',
    name: 'Agama Islam',
    sks: 2,
    recommendedSemester: 7,
    category: 'Agama Pilihan',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234901_Silabus-PAI.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234901_RPS-PAI.pdf',
    handbookLabel: 'RPS',
    description: 'Pendidikan Agama Islam (MKU ITS).',
  },
  {
    id: 'UG234902',
    code: 'UG234902',
    name: 'Agama Kristen',
    sks: 2,
    recommendedSemester: 7,
    category: 'Agama Pilihan',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234902_Silabus-Agama-Kristen-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234902_RPS-AGAMA-KRISTEN-2023.pdf',
    handbookLabel: 'RPS',
    description: 'Pendidikan Agama Kristen (MKU ITS).',
  },
  {
    id: 'UG234903',
    code: 'UG234903',
    name: 'Agama Katolik',
    sks: 2,
    recommendedSemester: 7,
    category: 'Agama Pilihan',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234903_Silabus-Agama-Katolik-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234903_RPS-AGAMA-KATOLIK-2023.pdf',
    handbookLabel: 'RPS',
    description: 'Pendidikan Agama Katolik (MKU ITS).',
  },
  {
    id: 'UG234904',
    code: 'UG234904',
    name: 'Agama Hindu',
    sks: 2,
    recommendedSemester: 7,
    category: 'Agama Pilihan',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234904_Silabus-Agama-Hindu-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234904_RPS-Agama-Hindu-2023.pdf',
    handbookLabel: 'RPS',
    description: 'Pendidikan Agama Hindu (MKU ITS).',
  },
  {
    id: 'UG234905',
    code: 'UG234905',
    name: 'Agama Buddha',
    sks: 2,
    recommendedSemester: 7,
    category: 'Agama Pilihan',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234905_Silabus-Agama-Buddha-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234905_RPS-AGAMA-BUDHA-2023.pdf',
    handbookLabel: 'RPS',
    description: 'Pendidikan Agama Buddha (MKU ITS).',
  },
  {
    id: 'UG234906',
    code: 'UG234906',
    name: 'Agama Khonghucu',
    sks: 2,
    recommendedSemester: 7,
    category: 'Agama Pilihan',
    prerequisites: [],
    silabusUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234906_Silabus-Agama-Konghucu-2023.pdf',
    rpsUrl:
      'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2022/07/UG234906_RPS-AGAMA-KHJONGHUCU-2023.pdf',
    handbookLabel: 'RPS',
    description: 'Pendidikan Agama Khonghucu (MKU ITS).',
  },
];

export const ALL_MASTER_COURSES: MasterCourse[] = [
  ...CORE_CURRICULUM_COURSES,
  ...ELECTIVE_COURSES,
];

export const MASTER_COURSE_MAP: Record<string, MasterCourse> = Object.fromEntries(
  [...CORE_CURRICULUM_COURSES, ...ELECTIVE_COURSES, ...AGAMA_OPTIONS].map((c) => [c.id, c])
);

export function getMasterCourseById(id: string): MasterCourse | undefined {
  return MASTER_COURSE_MAP[id];
}
