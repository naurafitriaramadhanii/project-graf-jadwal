import type { CourseOffering, AcademicYearOption } from '../types/planner';

/**
 * OFFICIAL COURSE OFFERINGS DATABASE (LECTURERS & CLASS SCHEDULES)
 * Extracted directly from official Departemen Statistika FSAD ITS schedule workbooks:
 * https://www.its.ac.id/statistika/jadwal-kuliah/
 *   - Semester Gasal 2026/2027 (Per 24 Agustus 2026)
 *   - Semester Genap 2025/2026 (Per 20 Februari 2026)
 *   - Semester Gasal 2025/2026 (Per 28 Agustus 2025)
 *
 * Strictly NO fictitious lecturers or fictitious schedules.
 * Courses without an entry for the chosen academic year render
 * 'Belum ditentukan' (lecturer) and 'Jadwal belum tersedia' (schedule).
 */

export const ACADEMIC_YEARS: AcademicYearOption[] = [
  {
    id: '2026/2027 Gasal',
    label: '2026/2027 — Semester Gasal',
    parity: 'Gasal',
    sourceNote: 'Jadwal Resmi Dep. Statistika ITS (Per 24 Agu 2026)',
  },
  {
    id: '2025/2026 Genap',
    label: '2025/2026 — Semester Genap',
    parity: 'Genap',
    sourceNote: 'Jadwal Resmi Dep. Statistika ITS (Per 20 Feb 2026)',
  },
  {
    id: '2025/2026 Gasal',
    label: '2025/2026 — Semester Gasal',
    parity: 'Gasal',
    sourceNote: 'Jadwal Resmi Dep. Statistika ITS (Per 28 Agu 2025)',
  },
];

export const OFFICIAL_COURSE_OFFERINGS: Record<string, Record<string, CourseOffering>> = {
  '2026/2027 Gasal': {
    'SD234101': {
      courseId: 'SD234101',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Dr. Wibawati, S.Si., M.Si.", "Santi Puteri Rahayu, S.Si., M.Si., Ph.D."],
      schedules: [{"day": 4, "startTime": "12:30", "endTime": "15:00", "room": "U-104 (FSAD)", "sessionType": "Kuliah"}],
    },
    'SD234102': {
      courseId: 'SD234102',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Prof. Dr. Muhammad Mashuri, M.T.", "Dr. Muhammad Sjahid Akbar, S.Si., M.Si."],
      schedules: [{"day": 4, "startTime": "15:30", "endTime": "18:00", "room": "T103A", "sessionType": "Kuliah"}],
    },
    'SD234103': {
      courseId: 'SD234103',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Adatul Mukarromah, S.Si., M.Si.", "Dr. Achmad Choiruddin, S.Si., M.Sc.", "Naufal Luthfan Tasbihi, S.Stat., M.Stat."],
      schedules: [{"day": 1, "startTime": "09:40", "endTime": "11:20", "room": "LAB T", "sessionType": "Kuliah"}, {"day": 2, "startTime": "15:30", "endTime": "18:00", "room": "LAB QC", "sessionType": "Praktikum"}],
    },
    'SD234104': {
      courseId: 'SD234104',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Dr. Dra. Kartika Fithriasari, M.Si.", "Prof. Nur Iriawan, M.Ikom., Ph.D."],
      schedules: [{"day": 3, "startTime": "09:40", "endTime": "11:20", "room": "T103A", "sessionType": "Kuliah"}],
    },
    'SD234301': {
      courseId: 'SD234301',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Dr. Muhammad Ahsan, S.Si.", "Dea Saraswati Pramaningrum, S.Stat., M.Stat."],
      schedules: [{"day": 1, "startTime": "12:30", "endTime": "15:00", "room": "F105", "sessionType": "Kuliah"}],
    },
    'SD234302': {
      courseId: 'SD234302',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Prof. Dr. Purhadi, M.Sc.", "Prof. Dr. Drs. I Nyoman Budiantara, M.Si."],
      schedules: [{"day": 4, "startTime": "12:30", "endTime": "15:00", "room": "T103B", "sessionType": "Kuliah"}],
    },
    'SD234303': {
      courseId: 'SD234303',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Tintrim Dwi Ary Widhianingsih, S.Si., M.Stat., Ph.D.", "Faizal (Dosen Mitra / External)"],
      schedules: [{"day": 3, "startTime": "15:30", "endTime": "18:00", "room": "LAB QC", "sessionType": "Kuliah"}, {"day": 5, "startTime": "16:00", "endTime": "18:30", "room": "LAB T", "sessionType": "Praktikum"}],
    },
    'SD234304': {
      courseId: 'SD234304',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Neni Alya Firdausanti, S.Si., M.Stat., Ph.D.", "Husna Mir'atin Nuroini, S.Stat., M.Stat.", "Hasri Wiji Aqsari, S.Stat., M.Stat."],
      schedules: [{"day": 1, "startTime": "09:40", "endTime": "11:20", "room": "F105", "sessionType": "Kuliah"}, {"day": 2, "startTime": "12:30", "endTime": "14:30", "room": "LAB QC", "sessionType": "Kuliah"}],
    },
    'SD234305': {
      courseId: 'SD234305',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Adatul Mukarromah, S.Si., M.Si.", "Novri Suhermi, S.Si., M.Sc."],
      schedules: [{"day": 2, "startTime": "07:30", "endTime": "09:30", "room": "LAB T", "sessionType": "Kuliah"}, {"day": 3, "startTime": "09:40", "endTime": "12:00", "room": "LAB QC", "sessionType": "Praktikum"}],
    },
    'SD234306': {
      courseId: 'SD234306',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Prof. Dr. Vita Ratnasari, S.Si., M.Si.", "Dr. Muhammad Sjahid Akbar, S.Si., M.Si."],
      schedules: [{"day": 2, "startTime": "09:40", "endTime": "11:20", "room": "T103B", "sessionType": "Kuliah"}, {"day": 4, "startTime": "09:40", "endTime": "11:20", "room": "F105", "sessionType": "Kuliah"}],
    },
    'SD234501': {
      courseId: 'SD234501',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Tintrim Dwi Ary Widhianingsih, S.Si., M.Stat., Ph.D.", "Muhamad Syukron, S.Stat., MAI.", "Diah (Dosen Mitra / External)"],
      schedules: [{"day": 3, "startTime": "12:30", "endTime": "15:00", "room": "LAB QC", "sessionType": "Kuliah"}, {"day": 5, "startTime": "07:00", "endTime": "09:30", "room": "Lab S", "sessionType": "Praktikum"}],
    },
    'SD234502': {
      courseId: 'SD234502',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Shofi Andari, S.Stat., M.Si., Ph.D.", "Santi Wulan Purnami, S.Si., M.Si., Ph.D."],
      schedules: [{"day": 3, "startTime": "07:00", "endTime": "09:30", "room": "LAB QC", "sessionType": "Kuliah"}],
    },
    'SD234503': {
      courseId: 'SD234503',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Dr. Irhamah, S.Si., M.Si.", "Neni Alya Firdausanti, S.Si., M.Stat., Ph.D."],
      schedules: [{"day": 4, "startTime": "07:00", "endTime": "09:30", "room": "LAB T", "sessionType": "Kuliah"}],
    },
    'SD234504': {
      courseId: 'SD234504',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Prof. Dr.rer.pol. Dedy Dwi Prastyo, S.Si., M.Si.", "Novri Suhermi, S.Si., M.Sc."],
      schedules: [{"day": 1, "startTime": "09:40", "endTime": "11:20", "room": "LAB QC", "sessionType": "Kuliah"}, {"day": 4, "startTime": "12:30", "endTime": "15:00", "room": "LAB T", "sessionType": "Praktikum"}],
    },
    'SD234505': {
      courseId: 'SD234505',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Dr. Muhammad Ahsan, S.Si.", "Muhamad Syukron, S.Stat., MAI.", "Agus B. (Dosen Mitra / External)"],
      schedules: [{"day": 2, "startTime": "07:00", "endTime": "09:30", "room": "Lab TW1-902", "sessionType": "Kuliah"}, {"day": 5, "startTime": "13:00", "endTime": "15:30", "room": "Lab TW1-902", "sessionType": "Praktikum"}],
    },
    'SD234506': {
      courseId: 'SD234506',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Dr. Dra. Kartika Fithriasari, M.Si.", "Dini (Dosen Mitra / External)"],
      schedules: [{"day": 1, "startTime": "07:30", "endTime": "09:30", "room": "LAB QC", "sessionType": "Kuliah"}, {"day": 2, "startTime": "15:30", "endTime": "18:00", "room": "F105", "sessionType": "Praktikum"}],
    },
    'SD234701': {
      courseId: 'SD234701',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Dr. Achmad Choiruddin, S.Si., M.Sc.", "Santi Wulan Purnami, S.Si., M.Si., Ph.D."],
      schedules: [{"day": 5, "startTime": "15:30", "endTime": "17:30", "room": "T103B", "sessionType": "Kuliah"}],
    },
    'SD234711': {
      courseId: 'SD234711',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Muhamad Syukron, S.Stat., MAI.", "Hening (Dosen Mitra / External)"],
      schedules: [{"day": 2, "startTime": "09:40", "endTime": "11:20", "room": "LAB QC", "sessionType": "Kuliah"}, {"day": 3, "startTime": "15:30", "endTime": "18:00", "room": "LAB T", "sessionType": "Praktikum"}],
    },
    'SD234714': {
      courseId: 'SD234714',
      academicYear: '2026/2027 Gasal',
      lecturers: ["Shofi Andari, S.Stat., M.Si., Ph.D.", "Jerry Dwi Trijoyo Purnomo, S.Si., M.Si., Ph.D.", "Putri W. (Dosen Mitra / External)"],
      schedules: [{"day": 2, "startTime": "12:30", "endTime": "15:00", "room": "Lab TW1-902", "sessionType": "Kuliah"}],
    },
  },
  '2025/2026 Genap': {
    'SD234201': {
      courseId: 'SD234201',
      academicYear: '2025/2026 Genap',
      lecturers: ["Dr. Achmad Choiruddin, S.Si., M.Sc.", "Prof. Dr. Jorge Mateu", "Prof. Dr. Purhadi, M.Sc."],
      schedules: [{"day": 2, "startTime": "10:30", "endTime": "13:00", "room": "T102", "sessionType": "Kuliah", "note": "*[M1-M8]"}, {"day": 5, "startTime": "13:30", "endTime": "16:00", "room": "T104B", "sessionType": "Kuliah", "note": "*[M9-M16]"}],
    },
    'SD234202': {
      courseId: 'SD234202',
      academicYear: '2025/2026 Genap',
      lecturers: ["Tintrim Dwi Ary Widhianingsih, S.Si., M.Stat., Ph.D.", "Rahmatin Nur Amalia, S.Stat., M.Si."],
      schedules: [{"day": 4, "startTime": "10:30", "endTime": "12:30", "room": "LAB B", "sessionType": "Kuliah"}, {"day": 5, "startTime": "07:30", "endTime": "10:30", "room": "Lab S", "sessionType": "Praktikum", "note": "*[M9-M16]"}, {"day": 5, "startTime": "13:00", "endTime": "16:00", "room": "LAB B", "sessionType": "Praktikum", "note": "*[M1-M8]"}],
    },
    'SD234203': {
      courseId: 'SD234203',
      academicYear: '2025/2026 Genap',
      lecturers: ["Dr. Muhammad Ahsan, S.Si.", "Veniola Forestryani, S.Si., M.Stat."],
      schedules: [{"day": 2, "startTime": "07:30", "endTime": "09:30", "room": "LAB QC", "sessionType": "Kuliah"}],
    },
    'SD234204': {
      courseId: 'SD234204',
      academicYear: '2025/2026 Genap',
      lecturers: ["Prof. Dr.rer.pol. Dedy Dwi Prastyo, S.Si., M.Si.", "Adatul Mukarromah, S.Si., M.Si."],
      schedules: [{"day": 4, "startTime": "07:30", "endTime": "09:30", "room": "LAB B", "sessionType": "Kuliah"}, {"day": 4, "startTime": "16:00", "endTime": "19:00", "room": "LAB B", "sessionType": "Praktikum"}],
    },
    'SD234205': {
      courseId: 'SD234205',
      academicYear: '2025/2026 Genap',
      lecturers: ["Shofi Andari, S.Stat., M.Si., Ph.D.", "Dr. Dra. Kartika Fithriasari, M.Si."],
      schedules: [{"day": 1, "startTime": "10:30", "endTime": "13:00", "room": "LAB T", "sessionType": "Kuliah"}],
    },
    'SD234401': {
      courseId: 'SD234401',
      academicYear: '2025/2026 Genap',
      lecturers: ["Neni Alya Firdausanti, S.Si., M.Stat., Ph.D.", "Royyana (Dosen Mitra / External)"],
      schedules: [{"day": 3, "startTime": "10:30", "endTime": "12:30", "room": "T102", "sessionType": "Kuliah"}],
    },
    'SD234402': {
      courseId: 'SD234402',
      academicYear: '2025/2026 Genap',
      lecturers: ["Dr. Irhamah, S.Si., M.Si.", "Tintrim Dwi Ary Widhianingsih, S.Si., M.Stat., Ph.D."],
      schedules: [{"day": 1, "startTime": "07:30", "endTime": "09:30", "room": "LAB T", "sessionType": "Kuliah"}, {"day": 2, "startTime": "16:00", "endTime": "19:00", "room": "LAB QC", "sessionType": "Praktikum"}],
    },
    'SD234403': {
      courseId: 'SD234403',
      academicYear: '2025/2026 Genap',
      lecturers: ["Diaz Fitra Aksioma, S.Si., M.Si.", "Shofi Andari, S.Stat., M.Si., Ph.D."],
      schedules: [{"day": 2, "startTime": "07:30", "endTime": "10:00", "room": "T103A", "sessionType": "Kuliah"}],
    },
    'SD234404': {
      courseId: 'SD234404',
      academicYear: '2025/2026 Genap',
      lecturers: ["Santi Puteri Rahayu, S.Si., M.Si., Ph.D.", "Prof. Dr. Bambang Widjanarko Otok, M.Si."],
      schedules: [{"day": 4, "startTime": "07:30", "endTime": "10:00", "room": "T103B", "sessionType": "Kuliah"}],
    },
    'SD234405': {
      courseId: 'SD234405',
      academicYear: '2025/2026 Genap',
      lecturers: ["Santi Wulan Purnami, S.Si., M.Si., Ph.D.", "Dr. Muhammad Ahsan, S.Si."],
      schedules: [{"day": 4, "startTime": "10:30", "endTime": "12:30", "room": "LAB T", "sessionType": "Kuliah"}, {"day": 5, "startTime": "16:00", "endTime": "19:00", "room": "LAB QC", "sessionType": "Praktikum"}],
    },
    'SD234406': {
      courseId: 'SD234406',
      academicYear: '2025/2026 Genap',
      lecturers: ["Prof. Nur Iriawan, M.Ikom., Ph.D.", "Adatul Mukarromah, S.Si., M.Si."],
      schedules: [{"day": 2, "startTime": "10:30", "endTime": "12:30", "room": "LAB T", "sessionType": "Kuliah"}, {"day": 3, "startTime": "16:00", "endTime": "19:00", "room": "LAB QC", "sessionType": "Praktikum"}],
    },
    'SD234407': {
      courseId: 'SD234407',
      academicYear: '2025/2026 Genap',
      lecturers: ["Dr. Wibawati, S.Si., M.Si.", "Dr. Irhamah, S.Si., M.Si."],
      schedules: [{"day": 1, "startTime": "10:30", "endTime": "13:00", "room": "T104B", "sessionType": "Kuliah"}],
    },
    'SD234601': {
      courseId: 'SD234601',
      academicYear: '2025/2026 Genap',
      lecturers: ["Dr. Dra. Kartika Fithriasari, M.Si.", "Santi Wulan Purnami, S.Si., M.Si., Ph.D.", "Muhamad Syukron, S.Stat., MAI."],
      schedules: [{"day": 1, "startTime": "16:00", "endTime": "18:00", "room": "T102", "sessionType": "Kuliah"}, {"day": 5, "startTime": "13:30", "endTime": "15:30", "room": "T104A", "sessionType": "Kuliah"}],
    },
    'SD234602': {
      courseId: 'SD234602',
      academicYear: '2025/2026 Genap',
      lecturers: ["Novri Suhermi, S.Si., M.Sc.", "Adatul Mukarromah, S.Si., M.Si."],
      schedules: [{"day": 3, "startTime": "07:30", "endTime": "10:00", "room": "LAB T", "sessionType": "Kuliah"}],
    },
    'SD234613': {
      courseId: 'SD234613',
      academicYear: '2025/2026 Genap',
      lecturers: ["Dr. Dra. Agnes Tuti Rumiati, M.Sc.", "Husna Mir'atin Nuroini, S.Stat., M.Stat.", "Dosen Luar Biasa (LB)"],
      schedules: [{"day": 3, "startTime": "10:30", "endTime": "13:00", "room": "T103B", "sessionType": "Kuliah"}],
    },
    'SD234614': {
      courseId: 'SD234614',
      academicYear: '2025/2026 Genap',
      lecturers: ["Novri Suhermi, S.Si., M.Sc.", "Dosen Luar Biasa (LB)"],
      schedules: [{"day": 3, "startTime": "13:30", "endTime": "16:00", "room": "T104B", "sessionType": "Kuliah"}],
    },
  },
  '2025/2026 Gasal': {
    'SD234101': {
      courseId: 'SD234101',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Santi Puteri Rahayu, S.Si., M.Si., Ph.D.", "Muhamad Syukron, S.Stat., MAI."],
      schedules: [{"day": 1, "startTime": "07:30", "endTime": "10:00", "room": "T103B", "sessionType": "Kuliah"}],
    },
    'SD234102': {
      courseId: 'SD234102',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Prof. Dr. Bambang Widjanarko Otok, M.Si.", "Prof. Dr. Muhammad Mashuri, M.T."],
      schedules: [{"day": 2, "startTime": "07:30", "endTime": "10:00", "room": "T104A", "sessionType": "Kuliah", "note": "*M5-M16"}, {"day": 3, "startTime": "07:30", "endTime": "10:00", "room": "Lab TW1-902", "sessionType": "Kuliah", "note": "*M1-M4"}],
    },
    'SD234103': {
      courseId: 'SD234103',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Achmad Choiruddin, S.Si., M.Sc.", "Adatul Mukarromah, S.Si., M.Si."],
      schedules: [{"day": 2, "startTime": "13:30", "endTime": "15:30", "room": "LAB T", "sessionType": "Kuliah"}, {"day": 4, "startTime": "07:30", "endTime": "10:30", "room": "LAB QC", "sessionType": "Praktikum"}],
    },
    'SD234104': {
      courseId: 'SD234104',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Dra. Kartika Fithriasari, M.Si.", "Prof. Dr.rer.pol. Dedy Dwi Prastyo, S.Si., M.Si."],
      schedules: [{"day": 4, "startTime": "13:30", "endTime": "15:30", "room": "T104B", "sessionType": "Kuliah"}],
    },
    'SD234301': {
      courseId: 'SD234301',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Muhammad Ahsan, S.Si.", "Dea Saraswati Pramaningrum, S.Stat., M.Stat."],
      schedules: [{"day": 1, "startTime": "13:00", "endTime": "15:30", "room": "T104A", "sessionType": "Kuliah"}],
    },
    'SD234302': {
      courseId: 'SD234302',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Achmad Choiruddin, S.Si., M.Sc.", "Prof. Dr. Drs. I Nyoman Budiantara, M.Si."],
      schedules: [{"day": 5, "startTime": "13:30", "endTime": "16:00", "room": "T104A", "sessionType": "Kuliah"}],
    },
    'SD234303': {
      courseId: 'SD234303',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Tintrim Dwi Ary Widhianingsih, S.Si., M.Stat., Ph.D.", "Dosen Luar Biasa (LB)"],
      schedules: [{"day": 1, "startTime": "07:30", "endTime": "10:00", "room": "LAB B", "sessionType": "Kuliah"}, {"day": 3, "startTime": "13:00", "endTime": "16:00", "room": "LAB QC", "sessionType": "Praktikum"}],
    },
    'SD234304': {
      courseId: 'SD234304',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Neni Alya Firdausanti, S.Si., M.Stat., Ph.D.", "Dr. Dra. Agnes Tuti Rumiati, M.Sc.", "Husna Mir'atin Nuroini, S.Stat., M.Stat."],
      schedules: [{"day": 1, "startTime": "10:00", "endTime": "13:00", "room": "LAB T", "sessionType": "Praktikum"}, {"day": 5, "startTime": "08:30", "endTime": "11:00", "room": "LAB T", "sessionType": "Kuliah"}],
    },
    'SD234305': {
      courseId: 'SD234305',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Adatul Mukarromah, S.Si., M.Si.", "Novri Suhermi, S.Si., M.Sc."],
      schedules: [{"day": 2, "startTime": "16:00", "endTime": "19:00", "room": "Lab S", "sessionType": "Praktikum"}, {"day": 4, "startTime": "10:30", "endTime": "12:30", "room": "LAB T", "sessionType": "Kuliah"}],
    },
    'SD234306': {
      courseId: 'SD234306',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Muhammad Sjahid Akbar, S.Si., M.Si.", "Prof. Dr. Vita Ratnasari, S.Si., M.Si."],
      schedules: [{"day": 2, "startTime": "10:30", "endTime": "12:30", "room": "T103B", "sessionType": "Kuliah"}, {"day": 4, "startTime": "13:30", "endTime": "15:30", "room": "LAB T", "sessionType": "Kuliah"}],
    },
    'SD234501': {
      courseId: 'SD234501',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Santi Wulan Purnami, S.Si., M.Si., Ph.D.", "Dosen Luar Biasa (LB)", "Tintrim Dwi Ary Widhianingsih, S.Si., M.Stat., Ph.D."],
      schedules: [{"day": 3, "startTime": "10:00", "endTime": "12:30", "room": "LAB B", "sessionType": "Kuliah"}, {"day": 5, "startTime": "13:00", "endTime": "16:00", "room": "LAB T", "sessionType": "Praktikum"}],
    },
    'SD234502': {
      courseId: 'SD234502',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Shofi Andari, S.Stat., M.Si., Ph.D.", "Rahmatin Nur Amalia, S.Stat., M.Si."],
      schedules: [{"day": 4, "startTime": "10:30", "endTime": "12:30", "room": "LAB B", "sessionType": "Kuliah"}, {"day": 5, "startTime": "16:00", "endTime": "19:00", "room": "T102", "sessionType": "Praktikum"}],
    },
    'SD234503': {
      courseId: 'SD234503',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Irhamah, S.Si., M.Si.", "Neni Alya Firdausanti, S.Si., M.Stat., Ph.D."],
      schedules: [{"day": 2, "startTime": "07:30", "endTime": "10:00", "room": "T104B", "sessionType": "Kuliah"}],
    },
    'SD234504': {
      courseId: 'SD234504',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Novri Suhermi, S.Si., M.Sc.", "Prof. Dr.rer.pol. Dedy Dwi Prastyo, S.Si., M.Si."],
      schedules: [{"day": 2, "startTime": "10:30", "endTime": "12:30", "room": "Lab S", "sessionType": "Kuliah"}, {"day": 4, "startTime": "13:00", "endTime": "16:00", "room": "Lab S", "sessionType": "Praktikum"}],
    },
    'SD234505': {
      courseId: 'SD234505',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Muhammad Ahsan, S.Si.", "Dosen Luar Biasa (LB)", "Muhamad Syukron, S.Stat., MAI."],
      schedules: [{"day": 2, "startTime": "13:30", "endTime": "16:00", "room": "Lab TW1-902", "sessionType": "Kuliah"}, {"day": 3, "startTime": "16:00", "endTime": "19:00", "room": "LAB B", "sessionType": "Praktikum"}],
    },
    'SD234506': {
      courseId: 'SD234506',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Dr. Dra. Kartika Fithriasari, M.Si.", "Rahmatin Nur Amalia, S.Stat., M.Si."],
      schedules: [{"day": 1, "startTime": "07:30", "endTime": "09:30", "room": "LAB QC", "sessionType": "Kuliah"}, {"day": 1, "startTime": "16:00", "endTime": "19:00", "room": "LAB T", "sessionType": "Praktikum"}],
    },
    'SD234611': {
      courseId: 'SD234611',
      academicYear: '2025/2026 Gasal',
      lecturers: ["Novri Suhermi, S.Si., M.Sc.", "Dr. Achmad Choiruddin, S.Si., M.Sc.", "Dea Saraswati Pramaningrum, S.Stat., M.Stat."],
      schedules: [{"day": 3, "startTime": "07:30", "endTime": "09:30", "room": "LAB B", "sessionType": "Kuliah"}, {"day": 4, "startTime": "16:00", "endTime": "19:00", "room": "LAB T", "sessionType": "Praktikum"}],
    },
  },
};

export function getCourseOffering(courseId: string, academicYear: string): CourseOffering | null {
  return OFFICIAL_COURSE_OFFERINGS[academicYear]?.[courseId] ?? null;
}
