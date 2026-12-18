export type NavPage = 'dashboard' | 'krs' | 'schedule' | 'settings';

export type DayOfWeek = 1 | 2 | 3 | 4 | 5; // 1 = Senin .. 5 = Jumat

export type SemesterParity = 'Ganjil' | 'Genap';

export type CourseCompletionStatus = 'Lulus' | 'Mengulang' | 'Belum Diambil';

export type AcademicYearId =
  | '2026/2027 Gasal'
  | '2025/2026 Genap'
  | '2025/2026 Gasal';

export type CourseCategory =
  | 'Wajib'
  | 'MKU'
  | 'Pengayaan'
  | 'Pilihan Slot'
  | 'Pilihan'
  | 'Agama Pilihan';

export type ElectiveTrack =
  | 'Business Intelligence & Data Analyst'
  | 'Data Scientist';

export interface MasterCourse {
  id: string;
  code: string;
  name: string;
  sks: number;
  recommendedSemester: number; // 1..8
  category: CourseCategory;
  track?: ElectiveTrack;
  prerequisites: string[];
  prerequisiteLabel?: string;
  silabusUrl?: string;
  rpsUrl?: string;
  handbookLabel?: string;
  isElectiveSlot?: boolean;
  isAgamaSlot?: boolean;
  description: string;
}

export interface MasterLecturer {
  id: string;
  name: string;
  code: string;
  lab: string;
  isAdjunct: boolean;
  profileUrl: string;
  photoUrl: string;
}

export interface AcademicYearOption {
  id: AcademicYearId;
  label: string;
  parity: 'Gasal' | 'Genap';
  sourceNote: string;
}

export interface CourseScheduleSlot {
  day: DayOfWeek;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  room: string;
  sessionType: 'Kuliah' | 'Praktikum';
  note?: string;
}

export interface CourseOffering {
  courseId: string;
  academicYear: string;
  lecturers: string[]; // Official ITS lecturers — read-only
  schedules: CourseScheduleSlot[];
}

export type ScheduleBlockSource = 'department' | 'custom';

export interface DerivedScheduleBlock {
  id: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  sks: number;
  recommendedSemester: number;
  lecturers: string[];
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
  sessionType: 'Kuliah' | 'Praktikum';
  note?: string;
  /** 'department' = Official packaged Dep. Statistika ITS schedule (always synced); 'custom' = student-picked slot for MKU / non-dept course */
  source: ScheduleBlockSource;
  classLabel?: string;
}

/** Student-selected class/time slot specifically for selected courses that are outside the packaged department schedule */
export interface CustomCourseSchedule {
  courseId: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
  classLabel: string;
}

export interface RecommendedScheduleSlot {
  id: string;
  classLabel: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
  dayLoadCount: number;
}

export interface CustomScheduleConflict {
  customCourseId: string;
  customCourseName: string;
  clashesWithCourseName: string;
  day: DayOfWeek;
  overlapStart: string;
  overlapEnd: string;
  overlapMinutes: number;
}

export interface StudentProfile {
  name: string;
  activeSemester: number; // 1..8
  previousIps: number; // 0.00 .. 4.00 (IPS semester sebelumnya, BUKAN IPK)
  academicYear: AcademicYearId;
}

export interface KrsPlannerState {
  version: number;
  profile: StudentProfile;
  /** Simulated / recorded completion status of prior curriculum courses (for strict prerequisite validation) */
  courseStatuses: Record<string, CourseCompletionStatus>;
  /** Student-configured schedule slots for selected non-department/MKU courses keyed by `${academicYear}::${courseId}` */
  customSchedules: Record<string, CustomCourseSchedule>;
  selectedCourseIds: string[];
  submittedCourseIds: string[];
  submittedAt: string | null;
  lastUpdated: string;
}
