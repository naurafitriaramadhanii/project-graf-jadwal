export type NavPage =
  | 'dashboard'
  | 'schedule'
  | 'courses'
  | 'assignments'
  | 'study'
  | 'journey'
  | 'progress'
  | 'settings';

export type CourseStatus = 'Not Taken' | 'In Progress' | 'Passed';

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

export type StudentTrackPreference = ElectiveTrack | 'Belum Dipilih';

export type AssignmentPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type AssignmentStatus = 'To Do' | 'In Progress' | 'Completed';

export type PastelColorKey =
  | 'lavender'
  | 'pink'
  | 'mint'
  | 'peach'
  | 'sky'
  | 'butter'
  | 'lilac'
  | 'coral';

export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6; // 1 = Senin ... 6 = Sabtu

export interface MasterCourse {
  id: string;
  code: string;
  name: string;
  sks: number;
  recommendedSemester: number; // 1..8
  category: CourseCategory;
  track?: ElectiveTrack;
  prerequisites: string[]; // MasterCourse.id[]
  prerequisiteLabel?: string; // Exact label from official ITS table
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

export interface StudentProfile {
  name: string;
  nrp: string;
  activeSemester: number; // 1..8
  targetTrack: StudentTrackPreference;
  selectedAgamaId: string; // UG234901 .. UG234906
  weeklyStudyGoalHours: number;
  reminderLeadHours: number;
  motto: string;
}

export interface PersonalCourseRecord {
  courseId: string;
  status: CourseStatus;
  progress: number; // 0..100
  lecturerId?: string; // Reference to MasterLecturer.id
  customLecturer?: string; // Manual text when lecturer is outside dept or custom
  classSection?: string; // e.g., A, B, C
  room?: string; // e.g., S-102, Lab Komputasi
  takenSemester?: number; // Override recommendedSemester if taken earlier/later
  assignedElectiveId?: string; // For elective slots (SD2346-P1, SD2347-P2..P4)
  notes?: string;
}

export interface ScheduleItem {
  id: string;
  courseId?: string;
  courseCode: string;
  courseName: string;
  lecturer: string; // Empty string if user hasn't configured yet
  lecturerId?: string;
  room: string;
  classSection: string;
  day: DayOfWeek;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  color: PastelColorKey;
  semester: number; // 1..8
  notes?: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  courseId?: string;
  courseCode: string;
  courseName: string;
  deadline: string; // ISO local datetime "YYYY-MM-DDTHH:mm"
  priority: AssignmentPriority;
  status: AssignmentStatus;
  description: string;
  semester: number;
  completedAt?: string;
}

export interface StudySessionItem {
  id: string;
  courseId?: string;
  courseCode: string;
  courseName: string;
  title: string;
  date: string; // "YYYY-MM-DD"
  startTime: string; // "HH:mm"
  durationMinutes: number;
  target: string;
  completed: boolean;
  completedAt?: string;
  color: PastelColorKey;
}

export interface PersonalAchievement {
  id: string;
  title: string;
  description: string;
  category: 'Akademik' | 'Belajar' | 'Proyek' | 'Personal';
  achievedAt: string; // "YYYY-MM-DD"
  badgeColor: PastelColorKey;
}

export interface PersonalPlannerState {
  version: number;
  profile: StudentProfile;
  courseRecords: Record<string, PersonalCourseRecord>;
  schedules: ScheduleItem[];
  assignments: AssignmentItem[];
  studySessions: StudySessionItem[];
  nextSemesterPlan: string[]; // MasterCourse.id[]
  personalAchievements: PersonalAchievement[];
  customCourses: MasterCourse[];
  lastUpdated: string;
}

export interface ScheduleConflict {
  id: string;
  day: DayOfWeek;
  scheduleAId: string;
  scheduleBId: string;
  overlapStart: string;
  overlapEnd: string;
  overlapMinutes: number;
}
