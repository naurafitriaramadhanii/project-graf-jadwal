import { CORE_CURRICULUM_COURSES } from './itsCurriculum';
import type {
  AssignmentItem,
  PersonalAchievement,
  PersonalCourseRecord,
  PersonalPlannerState,
  ScheduleItem,
  StudySessionItem,
} from '../types/planner';
import { toISODateString } from '../utils/academicLogic';

function offsetDateISO(daysOffset: number, ref = new Date()): string {
  const d = new Date(ref);
  d.setDate(d.getDate() + daysOffset);
  return toISODateString(d);
}

function offsetDateTimeISO(daysOffset: number, timeHHMM: string, ref = new Date()): string {
  return `${offsetDateISO(daysOffset, ref)}T${timeHHMM}`;
}

/**
 * Generates realistic, editable initial sample data for a Semester 3 S1 Sains Data ITS student.
 *
 * IMPORTANT POLICY:
 * - Strictly separated from master curriculum data (`src/data/itsCurriculum.ts`).
 * - ZERO fabricated lecturer assignments! `lecturer` fields remain empty until manually set
 *   by the student using the official ITS lecturer directory or custom text input.
 * - Every single record (courses, schedules, assignments, study sessions, achievements)
 *   can be edited or deleted freely by the user.
 */
export function createInitialSampleState(referenceDate = new Date()): PersonalPlannerState {
  const courseRecords: Record<string, PersonalCourseRecord> = {};

  for (const course of CORE_CURRICULUM_COURSES) {
    if (course.recommendedSemester <= 2) {
      courseRecords[course.id] = {
        courseId: course.id,
        status: 'Passed',
        progress: 100,
        takenSemester: course.recommendedSemester,
      };
    } else if (course.recommendedSemester === 3) {
      const progressMap: Record<string, number> = {
        SD234301: 72,
        SD234302: 65,
        SD234303: 78,
        SD234304: 80,
        SD234305: 70,
        SD234306: 68,
      };
      const roomMap: Record<string, string> = {
        SD234301: 'S-101',
        SD234302: 'S-102',
        SD234303: 'Lab Komputasi',
        SD234304: 'S-201',
        SD234305: 'Lab Sains Data',
        SD234306: 'S-103',
      };
      courseRecords[course.id] = {
        courseId: course.id,
        status: 'In Progress',
        progress: progressMap[course.id] ?? 60,
        classSection: 'A',
        room: roomMap[course.id] ?? '',
        takenSemester: 3,
      };
    } else {
      courseRecords[course.id] = {
        courseId: course.id,
        status: 'Not Taken',
        progress: 0,
        takenSemester: course.recommendedSemester,
      };
    }
  }

  // Sample weekly schedule for Semester 3 (21 SKS, 6 courses)
  // Lecturer deliberately left blank so user configures manually from official ITS directory
  const schedules: ScheduleItem[] = [
    {
      id: 'sch-1',
      courseId: 'SD234301',
      courseCode: 'SD234301',
      courseName: 'Matematika Diskrit',
      lecturer: '',
      room: 'S-101',
      classSection: 'A',
      day: 1,
      startTime: '07:30',
      endTime: '10:00',
      color: 'lavender',
      semester: 3,
      notes: 'Materi minggu ini: Teori Graf & Aplikasi Penjadwalan',
    },
    {
      id: 'sch-2',
      courseId: 'SD234306',
      courseCode: 'SD234306',
      courseName: 'Pemodelan Statistika',
      lecturer: '',
      room: 'S-103',
      classSection: 'A',
      day: 1,
      startTime: '13:00',
      endTime: '15:30',
      color: 'pink',
      semester: 3,
      notes: 'Bawa laptop (RStudio / Python statsmodels)',
    },
    {
      id: 'sch-3',
      courseId: 'SD234303',
      courseCode: 'SD234303',
      courseName: 'Data Warehouse',
      lecturer: '',
      room: 'Lab Komputasi',
      classSection: 'A',
      day: 2,
      startTime: '08:00',
      endTime: '11:20',
      color: 'mint',
      semester: 3,
      notes: 'Praktikum Star Schema & ETL Pipeline',
    },
    {
      id: 'sch-4',
      courseId: 'SD234302',
      courseCode: 'SD234302',
      courseName: 'Teori Statistika II',
      lecturer: '',
      room: 'S-102',
      classSection: 'A',
      day: 3,
      startTime: '07:30',
      endTime: '10:00',
      color: 'peach',
      semester: 3,
      notes: 'Latihan Maximum Likelihood Estimation (MLE)',
    },
    {
      id: 'sch-5',
      courseId: 'SD234305',
      courseCode: 'SD234305',
      courseName: 'Pengantar Struktur Data dan Algoritma',
      lecturer: '',
      room: 'Lab Sains Data',
      classSection: 'A',
      day: 3,
      startTime: '13:30',
      endTime: '16:00',
      color: 'sky',
      semester: 3,
      notes: 'Implementasi BFS, DFS, dan Priority Queue',
    },
    {
      id: 'sch-6',
      courseId: 'SD234304',
      courseCode: 'SD234304',
      courseName: 'Teknik Sampling dan Data Wrangling',
      lecturer: '',
      room: 'S-201',
      classSection: 'A',
      day: 4,
      startTime: '09:00',
      endTime: '12:20',
      color: 'lilac',
      semester: 3,
      notes: 'Stratified Sampling & Missing Data Imputation',
    },
    {
      id: 'sch-7',
      courseId: 'SD234306',
      courseCode: 'SD234306',
      courseName: 'Pemodelan Statistika (Asistensi)',
      lecturer: '',
      room: 'Lab Komputasi',
      classSection: 'A',
      day: 5,
      startTime: '08:30',
      endTime: '10:10',
      color: 'pink',
      semester: 3,
      notes: 'Sesi praktikum regresi logistik & diagnostik residual',
    },
    {
      id: 'sch-8',
      courseId: 'SD234301',
      courseCode: 'SD234301',
      courseName: 'Matematika Diskrit (Diskusi FP)',
      lecturer: '',
      room: 'S-101',
      classSection: 'A',
      day: 5,
      startTime: '13:30',
      endTime: '15:10',
      color: 'lavender',
      semester: 3,
      notes: 'Presentasi progres Final Project Graf Jadwal',
    },
  ];

  const assignments: AssignmentItem[] = [
    {
      id: 'asg-1',
      title: 'Final Project: Implementasi Graf Penjadwalan Kuliah',
      courseId: 'SD234301',
      courseCode: 'SD234301',
      courseName: 'Matematika Diskrit',
      deadline: offsetDateTimeISO(1, '23:59', referenceDate),
      priority: 'Urgent',
      status: 'In Progress',
      description:
        'Membangun aplikasi deteksi bentrok jadwal berbasis teori graf & visualisasi graf prasyarat mata kuliah S1 Sains Data ITS.',
      semester: 3,
    },
    {
      id: 'asg-2',
      title: 'Analisis Diagnostik Model Regresi Logistik',
      courseId: 'SD234306',
      courseCode: 'SD234306',
      courseName: 'Pemodelan Statistika',
      deadline: offsetDateTimeISO(2, '18:00', referenceDate),
      priority: 'High',
      status: 'In Progress',
      description:
        'Uji kelayakan model (Hosmer-Lemeshow), interpretasi odds ratio, dan evaluasi ROC-AUC menggunakan dataset publik.',
      semester: 3,
    },
    {
      id: 'asg-3',
      title: 'Desain Star Schema & Pipeline ETL Penjualan',
      courseId: 'SD234303',
      courseCode: 'SD234303',
      courseName: 'Data Warehouse',
      deadline: offsetDateTimeISO(5, '21:00', referenceDate),
      priority: 'Medium',
      status: 'To Do',
      description:
        'Rancang tabel fakta & dimensi serta dokumentasikan proses Extract-Transform-Load untuk analitika OLAP.',
      semester: 3,
    },
    {
      id: 'asg-4',
      title: 'Pembuktian Sifat Konsistensi & Efisiensi Penaksir MLE',
      courseId: 'SD234302',
      courseCode: 'SD234302',
      courseName: 'Teori Statistika II',
      deadline: offsetDateTimeISO(7, '16:00', referenceDate),
      priority: 'Medium',
      status: 'To Do',
      description:
        'Kerjakan soal latihan bab 7 mengenai batas bawah Cramer-Rao dan penaksir tak bias variansi minimum (UMVUE).',
      semester: 3,
    },
    {
      id: 'asg-5',
      title: 'Data Cleaning & Imputasi Dataset Survei Nasional',
      courseId: 'SD234304',
      courseCode: 'SD234304',
      courseName: 'Teknik Sampling dan Data Wrangling',
      deadline: offsetDateTimeISO(-2, '23:59', referenceDate),
      priority: 'High',
      status: 'Completed',
      description:
        'Penanganan outlier, harmonisasi tipe data, dan perbandingan metode imputasi KNN vs MICE.',
      semester: 3,
      completedAt: offsetDateTimeISO(-3, '20:15', referenceDate),
    },
    {
      id: 'asg-6',
      title: 'Implementasi Graph Traversal & Shortest Path',
      courseId: 'SD234305',
      courseCode: 'SD234305',
      courseName: 'Pengantar Struktur Data dan Algoritma',
      deadline: offsetDateTimeISO(-4, '23:59', referenceDate),
      priority: 'Medium',
      status: 'Completed',
      description:
        'Implementasi adjacency list, BFS, DFS, dan algoritma Dijkstra beserta analisis kompleksitas waktu O((V+E) log V).',
      semester: 3,
      completedAt: offsetDateTimeISO(-5, '19:30', referenceDate),
    },
    {
      id: 'asg-7',
      title: 'Kuis Mingguan: Distribusi Sampling & Teorema Limit Pusat',
      courseId: 'SD234302',
      courseCode: 'SD234302',
      courseName: 'Teori Statistika II',
      deadline: offsetDateTimeISO(-7, '12:00', referenceDate),
      priority: 'Low',
      status: 'Completed',
      description: 'Evaluasi pemahaman distribusi chi-square, t-Student, dan F.',
      semester: 3,
      completedAt: offsetDateTimeISO(-7, '11:20', referenceDate),
    },
  ];

  // Study sessions spanning the last 5 days + upcoming days (creates active 5-day streak!)
  const studySessions: StudySessionItem[] = [
    {
      id: 'sty-1',
      courseId: 'SD234301',
      courseCode: 'SD234301',
      courseName: 'Matematika Diskrit',
      title: 'Review Teori Graf, DAG & Pewarnaan Graf',
      date: offsetDateISO(0, referenceDate),
      startTime: '19:00',
      durationMinutes: 90,
      target: 'Pahami representasi graf konflik interval & topological sort prasyarat',
      completed: true,
      completedAt: offsetDateTimeISO(0, '20:30', referenceDate),
      color: 'lavender',
    },
    {
      id: 'sty-2',
      courseId: 'SD234306',
      courseCode: 'SD234306',
      courseName: 'Pemodelan Statistika',
      title: 'Latihan Diagnostik GLM di Python & R',
      date: offsetDateISO(0, referenceDate),
      startTime: '20:45',
      durationMinutes: 60,
      target: 'Selesaikan skrip uji multicollinearity (VIF) & Deviance residual',
      completed: false,
      color: 'pink',
    },
    {
      id: 'sty-3',
      courseId: 'SD234302',
      courseCode: 'SD234302',
      courseName: 'Teori Statistika II',
      title: 'Ringkasan Metode MLE & Metode Momen',
      date: offsetDateISO(-1, referenceDate),
      startTime: '19:30',
      durationMinutes: 120,
      target: 'Kerjakan 8 soal penurunan fungsi likelihood keluarga eksponensial',
      completed: true,
      completedAt: offsetDateTimeISO(-1, '21:30', referenceDate),
      color: 'peach',
    },
    {
      id: 'sty-4',
      courseId: 'SD234303',
      courseCode: 'SD234303',
      courseName: 'Data Warehouse',
      title: 'Eksplorasi Dimensional Modeling & ETL',
      date: offsetDateISO(-2, referenceDate),
      startTime: '16:00',
      durationMinutes: 90,
      target: 'Buat ERD star schema dan 5 kueri OLAP ROLLUP/CUBE',
      completed: true,
      completedAt: offsetDateTimeISO(-2, '17:30', referenceDate),
      color: 'mint',
    },
    {
      id: 'sty-5',
      courseId: 'SD234305',
      courseCode: 'SD234305',
      courseName: 'Pengantar Struktur Data dan Algoritma',
      title: 'Latihan Soal Tree, Heap & Dynamic Programming',
      date: offsetDateISO(-3, referenceDate),
      startTime: '20:00',
      durationMinutes: 90,
      target: 'Selesaikan 4 problem graf & heap di notebook latihan',
      completed: true,
      completedAt: offsetDateTimeISO(-3, '21:30', referenceDate),
      color: 'sky',
    },
    {
      id: 'sty-6',
      courseId: 'SD234304',
      courseCode: 'SD234304',
      courseName: 'Teknik Sampling dan Data Wrangling',
      title: 'Simulasi Cluster vs Stratified Sampling',
      date: offsetDateISO(-4, referenceDate),
      startTime: '18:30',
      durationMinutes: 75,
      target: 'Bandingkan variansi estimator dari 2 rancangan sampling',
      completed: true,
      completedAt: offsetDateTimeISO(-4, '19:45', referenceDate),
      color: 'lilac',
    },
    {
      id: 'sty-7',
      courseId: 'SD234301',
      courseCode: 'SD234301',
      courseName: 'Matematika Diskrit',
      title: 'Persiapan Presentasi Final Project',
      date: offsetDateISO(1, referenceDate),
      startTime: '16:00',
      durationMinutes: 60,
      target: 'Susun slide alur algoritma deteksi bentrok jadwal',
      completed: false,
      color: 'lavender',
    },
    {
      id: 'sty-8',
      courseId: 'SD234306',
      courseCode: 'SD234306',
      courseName: 'Pemodelan Statistika',
      title: 'Persiapan Evaluasi Tengah/Akhir Semester',
      date: offsetDateISO(2, referenceDate),
      startTime: '19:00',
      durationMinutes: 90,
      target: 'Review bab ANOVA dua arah dan interaksi faktor',
      completed: false,
      color: 'pink',
    },
  ];

  const personalAchievements: PersonalAchievement[] = [
    {
      id: 'ach-1',
      title: 'Lulus Penuh Tahun Pertama (36 SKS)',
      description: 'Menyelesaikan seluruh mata kuliah fondasi Semester 1 & 2 tanpa mengulang.',
      category: 'Akademik',
      achievedAt: offsetDateISO(-120, referenceDate),
      badgeColor: 'mint',
    },
    {
      id: 'ach-2',
      title: 'Proyek Eksplorasi Data Pertama',
      description: 'Membangun dashboard Visualisasi Data Eksploratori interaktif untuk data publik.',
      category: 'Proyek',
      achievedAt: offsetDateISO(-45, referenceDate),
      badgeColor: 'lavender',
    },
  ];

  return {
    version: 1,
    profile: {
      name: 'Mahasiswa Sains Data ITS',
      nrp: '5003251001',
      activeSemester: 3,
      targetTrack: 'Data Scientist',
      selectedAgamaId: 'UG234901',
      weeklyStudyGoalHours: 14,
      reminderLeadHours: 48,
      motto: 'Konsisten setiap hari, kuasai data & statistika dari fondasi.',
    },
    courseRecords,
    schedules,
    assignments,
    studySessions,
    nextSemesterPlan: [
      'SD234401',
      'SD234402',
      'SD234403',
      'SD234404',
      'SD234405',
      'SD234406',
      'SD234407',
    ],
    personalAchievements,
    customCourses: [],
    lastUpdated: referenceDate.toISOString(),
  };
}

export function createCleanEmptyState(activeSemester = 1): PersonalPlannerState {
  const courseRecords: Record<string, PersonalCourseRecord> = {};
  for (const course of CORE_CURRICULUM_COURSES) {
    courseRecords[course.id] = {
      courseId: course.id,
      status: course.recommendedSemester === activeSemester ? 'In Progress' : 'Not Taken',
      progress: 0,
      takenSemester: course.recommendedSemester,
    };
  }

  return {
    version: 1,
    profile: {
      name: 'Mahasiswa Sains Data ITS',
      nrp: '',
      activeSemester,
      targetTrack: 'Belum Dipilih',
      selectedAgamaId: 'UG234901',
      weeklyStudyGoalHours: 12,
      reminderLeadHours: 48,
      motto: 'Rencanakan studi dengan tenang dan terarah.',
    },
    courseRecords,
    schedules: [],
    assignments: [],
    studySessions: [],
    nextSemesterPlan: [],
    personalAchievements: [],
    customCourses: [],
    lastUpdated: new Date().toISOString(),
  };
}
