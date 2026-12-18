import type { MasterLecturer } from '../types/planner';

/**
 * OFFICIAL LECTURER DIRECTORY
 * Source: Direktori Dosen Departemen Statistika, FSAD ITS
 * URL: https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/
 *
 * Strictly reference data only — NO fabricated course assignments.
 * Students assign lecturers manually per class/schedule.
 */

export const ITS_LECTURER_LABS = [
  'Lab. Statistika Komputasi dan Sains Data',
  'Lab. Analitika Data Bisnis dan Industri',
  'Lab. Analitika Data Ekonomi dan Finansial',
  'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
  'Lab. Analitika Data Sosial dan Statistika Ofisial',
  'Adjunct Professor',
] as const;

export const ITS_LECTURERS: MasterLecturer[] = [
  // Lab. Statistika Komputasi dan Sains Data
  {
    id: 'nur-iriawan',
    name: 'Prof. Nur Iriawan, M.Ikom., Ph.D.',
    code: 'NI',
    lab: 'Lab. Statistika Komputasi dan Sains Data',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/nur-iriawan/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/NI.png',
  },
  {
    id: 'kartika-fithriasari',
    name: 'Dr. Dra. Kartika Fithriasari, M.Si.',
    code: 'KF',
    lab: 'Lab. Statistika Komputasi dan Sains Data',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/kartika-fithriasari/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/KF.png',
  },
  {
    id: 'irhamah',
    name: 'Dr. Irhamah, S.Si., M.Si.',
    code: 'IR',
    lab: 'Lab. Statistika Komputasi dan Sains Data',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/irhamah/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/IR.png',
  },
  {
    id: 'adatul-mukarromah',
    name: 'Adatul Mukarromah, S.Si., M.Si.',
    code: 'AM',
    lab: 'Lab. Statistika Komputasi dan Sains Data',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/adatul-mukarromah/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/AM.png',
  },
  {
    id: 'heri-kuswanto',
    name: 'Prof. Dr.rer.pol. Heri Kuswanto, M.Si.',
    code: 'HK',
    lab: 'Lab. Statistika Komputasi dan Sains Data',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/heri-kuswanto/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/HK.png',
  },
  {
    id: 'tintrim-dwi-ary-widhianingsih',
    name: 'Tintrim Dwi Ary Widhianingsih, S.Si., M.Stat., Ph.D.',
    code: 'TDA',
    lab: 'Lab. Statistika Komputasi dan Sains Data',
    isAdjunct: false,
    profileUrl:
      'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/tintrim-dwi-ary-widhianingsih/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/TDA.png',
  },
  {
    id: 'muhamad-syukron',
    name: 'Muhamad Syukron, S.Stat., MAI.',
    code: 'MS',
    lab: 'Lab. Statistika Komputasi dan Sains Data',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/muhamad-syukron/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/MS.png',
  },

  // Lab. Analitika Data Bisnis dan Industri
  {
    id: 'muhammad-ahsan',
    name: 'Dr. Muhammad Ahsan, S.Si.',
    code: 'AH',
    lab: 'Lab. Analitika Data Bisnis dan Industri',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/muhammad-ahsan/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/AH.png',
  },
  {
    id: 'muhammad-mashuri',
    name: 'Prof. Dr. Muhammad Mashuri, M.T.',
    code: 'MM',
    lab: 'Lab. Analitika Data Bisnis dan Industri',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/muhammad-mashuri/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/MM.png',
  },
  {
    id: 'wibawati',
    name: 'Dr. Wibawati, S.Si., M.Si.',
    code: 'WIB',
    lab: 'Lab. Analitika Data Bisnis dan Industri',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/wibawati/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/WIB.png',
  },
  {
    id: 'diaz-fitra-aksioma',
    name: 'Diaz Fitra Aksioma, S.Si., M.Si.',
    code: 'DFA',
    lab: 'Lab. Analitika Data Bisnis dan Industri',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/diaz-fitra-aksioma/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/DFA.png',
  },
  {
    id: 'novri-suhermi',
    name: 'Novri Suhermi, S.Si., M.Sc.',
    code: 'NS',
    lab: 'Lab. Analitika Data Bisnis dan Industri',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/novri-suhermi/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/NS.png',
  },
  {
    id: 'rahmatin-nur-amalia',
    name: 'Rahmatin Nur Amalia, S.Stat., M.Si.',
    code: 'RNA',
    lab: 'Lab. Analitika Data Bisnis dan Industri',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/rahmatin-nur-amalia/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/RNA.png',
  },

  // Lab. Analitika Data Ekonomi dan Finansial
  {
    id: 'muhammad-sjahid-akbar',
    name: 'Dr. Muhammad Sjahid Akbar, S.Si., M.Si.',
    code: 'MSA',
    lab: 'Lab. Analitika Data Ekonomi dan Finansial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/muhammad-sjahid-akbar/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/MSA.png',
  },
  {
    id: 'setiawan',
    name: 'Prof. Dr. Ir. Setiawan, M.S.',
    code: 'SET',
    lab: 'Lab. Analitika Data Ekonomi dan Finansial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/setiawan/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/SET.png',
  },
  {
    id: 'santi-puteri-rahayu',
    name: 'Santi Puteri Rahayu, S.Si., M.Si., Ph.D.',
    code: 'SPR',
    lab: 'Lab. Analitika Data Ekonomi dan Finansial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/santi-puteri-rahayu/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/SPR.png',
  },
  {
    id: 'dedy-dwi-prastyo',
    name: 'Prof. Dr.rer.pol. Dedy Dwi Prastyo, S.Si., M.Si.',
    code: 'DDP',
    lab: 'Lab. Analitika Data Ekonomi dan Finansial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/dedy-dwi-prastyo/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/DDP.png',
  },
  {
    id: 'neni-alya-firdausanti',
    name: 'Neni Alya Firdausanti, S.Si., M.Stat., Ph.D.',
    code: 'NAF',
    lab: 'Lab. Analitika Data Ekonomi dan Finansial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/neni-alya-firdausanti/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/NAF.png',
  },
  {
    id: 'veniola-forestryani',
    name: 'Veniola Forestryani, S.Si., M.Stat.',
    code: 'VF',
    lab: 'Lab. Analitika Data Ekonomi dan Finansial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/veniola-forestryani/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/VF.png',
  },
  {
    id: 'hasri-wiji-aqsari',
    name: 'Hasri Wiji Aqsari, S.Stat., M.Stat.',
    code: 'HWA',
    lab: 'Lab. Analitika Data Ekonomi dan Finansial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/hasri-wiji-aqsari/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/Hasri.png',
  },

  // Lab. Statistika dan Sains Data Lingkungan dan Kesehatan
  {
    id: 'bambang-widjanarko-otok',
    name: 'Prof. Dr. Bambang Widjanarko Otok, M.Si.',
    code: 'BWO',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/bambang-widjanarko-otok/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/BWO.png',
  },
  {
    id: 'purhadi',
    name: 'Prof. Dr. Purhadi, M.Sc.',
    code: 'PHD',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/purhadi/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/PHD.png',
  },
  {
    id: 'sutikno',
    name: 'Dr. Sutikno, S.Si., M.Si.',
    code: 'STK',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/sutikno/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/STK.png',
  },
  {
    id: 'santi-wulan-purnami',
    name: 'Santi Wulan Purnami, S.Si., M.Si., Ph.D.',
    code: 'SWP',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/santi-wulan-purnami/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/SWP.png',
  },
  {
    id: 'jerry-dwi-trijoyo-purnomo',
    name: 'Jerry Dwi Trijoyo Purnomo, S.Si., M.Si., Ph.D.',
    code: 'JDP',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl:
      'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/jerry-dwi-trijoyo-purnomo/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/JDP.png',
  },
  {
    id: 'shofi-andari',
    name: 'Shofi Andari, S.Stat., M.Si., Ph.D.',
    code: 'SHA',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/shofi-andari/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/SHA.png',
  },
  {
    id: 'achmad-choiruddin',
    name: 'Dr. Achmad Choiruddin, S.Si., M.Sc.',
    code: 'ACH',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/achmad-choiruddin/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/ACH.png',
  },
  {
    id: 'naufal-luthfan-tasbihi',
    name: 'Naufal Luthfan Tasbihi, S.Stat., M.Stat.',
    code: 'NLT',
    lab: 'Lab. Statistika dan Sains Data Lingkungan dan Kesehatan',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/naufal-luthfan-tasbihi/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/Naufal.png',
  },

  // Lab. Analitika Data Sosial dan Statistika Ofisial
  {
    id: 'vita-ratnasari',
    name: 'Prof. Dr. Vita Ratnasari, S.Si., M.Si.',
    code: 'VR',
    lab: 'Lab. Analitika Data Sosial dan Statistika Ofisial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/vita-ratnasari/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/VR.png',
  },
  {
    id: 'i-nyoman-budiantara',
    name: 'Prof. Dr. Drs. I Nyoman Budiantara, M.Si.',
    code: 'INB',
    lab: 'Lab. Analitika Data Sosial dan Statistika Ofisial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/i-nyoman-budiantara/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/INB.png',
  },
  {
    id: 'agnes-tuti-rumiati',
    name: 'Dr. Dra. Agnes Tuti Rumiati, M.Sc.',
    code: 'ATR',
    lab: 'Lab. Analitika Data Sosial dan Statistika Ofisial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/agnes-tuti-rumiati/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/ATR.png',
  },
  {
    id: 'ismaini-zain',
    name: 'Dr. Dra. Ismaini Zain, M.Si.',
    code: 'IZ',
    lab: 'Lab. Analitika Data Sosial dan Statistika Ofisial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/ismaini-zain/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/IZ.png',
  },
  {
    id: 'erma-oktania-permatasari',
    name: 'Erma Oktania Permatasari, S.Si., M.Si.',
    code: 'EOP',
    lab: 'Lab. Analitika Data Sosial dan Statistika Ofisial',
    isAdjunct: false,
    profileUrl:
      'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/erma-oktania-permatasari/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/EOP.png',
  },
  {
    id: 'husna-miratin-nuroini',
    name: "Husna Mir'atin Nuroini, S.Stat., M.Stat.",
    code: 'HMN',
    lab: 'Lab. Analitika Data Sosial dan Statistika Ofisial',
    isAdjunct: false,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/husna-miratin-nuroini/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/HMN.png',
  },
  {
    id: 'dea-saraswati-pramaningrum',
    name: 'Dea Saraswati Pramaningrum, S.Stat., M.Stat.',
    code: 'DSP',
    lab: 'Lab. Analitika Data Sosial dan Statistika Ofisial',
    isAdjunct: false,
    profileUrl:
      'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/dea-saraswati-pramaningrum/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/DSP.png',
  },

  // Adjunct Professors
  {
    id: 'anton-abdulbasah-kamil',
    name: 'Prof. Anton Abdulbasah Kamil',
    code: 'AAK',
    lab: 'Adjunct Professor',
    isAdjunct: true,
    profileUrl:
      'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/anton-abdulbasah-kamil/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/Prof.-Anton.png',
  },
  {
    id: 'jorge-mateu',
    name: 'Prof. Dr. Jorge Mateu',
    code: 'JM',
    lab: 'Adjunct Professor',
    isAdjunct: true,
    profileUrl: 'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/jorge-mateu/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/Prof.-Mateu.png',
  },
  {
    id: 'muhammad-hisyam-lee',
    name: 'Professor Ts. Dr. Muhammad Hisyam Lee, FAPM.',
    code: 'MHL',
    lab: 'Adjunct Professor',
    isAdjunct: true,
    profileUrl:
      'https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/muhammad-hisyam-lee/',
    photoUrl: 'https://www.its.ac.id/statistika/wp-content/uploads/sites/43/2025/11/Prof.-MHL.png',
  },
];

export const LECTURER_MAP: Record<string, MasterLecturer> = Object.fromEntries(
  ITS_LECTURERS.map((l) => [l.id, l])
);

export function getLecturerById(id?: string): MasterLecturer | undefined {
  if (!id) return undefined;
  return LECTURER_MAP[id];
}
