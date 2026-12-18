import {
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
  TOTAL_GRADUATION_SKS,
} from '../data/itsCurriculum';
import type {
  AssignmentItem,
  DayOfWeek,
  MasterCourse,
  PastelColorKey,
  PersonalCourseRecord,
  PersonalPlannerState,
  ScheduleConflict,
  ScheduleItem,
  StudySessionItem,
} from '../types/planner';

export const DAYS_OF_WEEK: { value: DayOfWeek; label: string; short: string }[] = [
  { value: 1, label: 'Senin', short: 'Sen' },
  { value: 2, label: 'Selasa', short: 'Sel' },
  { value: 3, label: 'Rabu', short: 'Rab' },
  { value: 4, label: 'Kamis', short: 'Kam' },
  { value: 5, label: 'Jumat', short: 'Jum' },
  { value: 6, label: 'Sabtu', short: 'Sab' },
];

export interface PastelPalette {
  name: string;
  bg: string;
  bgStrong: string;
  border: string;
  text: string;
  dot: string;
  bar: string;
  hex: string;
}

export const PASTEL_PALETTE: Record<PastelColorKey, PastelPalette> = {
  lavender: {
    name: 'Lavender',
    bg: 'bg-[#F2EDFF]',
    bgStrong: 'bg-[#E5DCFF]',
    border: 'border-[#D5C6FF]',
    text: 'text-[#5538C8]',
    dot: 'bg-[#7C5CFA]',
    bar: 'bg-gradient-to-r from-[#8E73FF] to-[#B09BFF]',
    hex: '#7C5CFA',
  },
  pink: {
    name: 'Blush Pink',
    bg: 'bg-[#FFF0F6]',
    bgStrong: 'bg-[#FFE0EE]',
    border: 'border-[#FFC4DF]',
    text: 'text-[#C23278]',
    dot: 'bg-[#EC5FA3]',
    bar: 'bg-gradient-to-r from-[#F068A8] to-[#F9A8D4]',
    hex: '#EC5FA3',
  },
  mint: {
    name: 'Mint Green',
    bg: 'bg-[#EBFBF4]',
    bgStrong: 'bg-[#D3F6E7]',
    border: 'border-[#AEEBD1]',
    text: 'text-[#157A58]',
    dot: 'bg-[#25B383]',
    bar: 'bg-gradient-to-r from-[#29B887] to-[#6EE7B7]',
    hex: '#25B383',
  },
  peach: {
    name: 'Soft Peach',
    bg: 'bg-[#FFF3E8]',
    bgStrong: 'bg-[#FFE3CA]',
    border: 'border-[#FFCCA0]',
    text: 'text-[#B85614]',
    dot: 'bg-[#F2873D]',
    bar: 'bg-gradient-to-r from-[#F58F44] to-[#FDBA74]',
    hex: '#F2873D',
  },
  sky: {
    name: 'Pastel Sky',
    bg: 'bg-[#EDF7FF]',
    bgStrong: 'bg-[#D9EEFF]',
    border: 'border-[#B8DFFF]',
    text: 'text-[#1E63A6]',
    dot: 'bg-[#3B97EC]',
    bar: 'bg-gradient-to-r from-[#459FF0] to-[#93C5FD]',
    hex: '#3B97EC',
  },
  butter: {
    name: 'Warm Cream',
    bg: 'bg-[#FFF9E6]',
    bgStrong: 'bg-[#FFF0BF]',
    border: 'border-[#FDE18E]',
    text: 'text-[#9A690A]',
    dot: 'bg-[#E4A825]',
    bar: 'bg-gradient-to-r from-[#EAB308] to-[#FDE047]',
    hex: '#E4A825',
  },
  lilac: {
    name: 'Orchid Lilac',
    bg: 'bg-[#F8EFFF]',
    bgStrong: 'bg-[#EEDBFF]',
    border: 'border-[#DEC0FF]',
    text: 'text-[#7C36B5]',
    dot: 'bg-[#A65EE3]',
    bar: 'bg-gradient-to-r from-[#A855F7] to-[#D8B4FE]',
    hex: '#A65EE3',
  },
  coral: {
    name: 'Rose Coral',
    bg: 'bg-[#FFF1F0]',
    bgStrong: 'bg-[#FFE0DC]',
    border: 'border-[#FFC2BA]',
    text: 'text-[#B83B32]',
    dot: 'bg-[#F0655B]',
    bar: 'bg-gradient-to-r from-[#F26B61] to-[#FCA5A5]',
    hex: '#F0655B',
  },
};

export const PASTEL_COLOR_KEYS: PastelColorKey[] = [
  'lavender',
  'pink',
  'mint',
  'peach',
  'sky',
  'butter',
  'lilac',
  'coral',
];

// ============================================================
// TIME & GRAPH-BASED SCHEDULE CONFLICT DETECTION
// ============================================================

export function timeToMinutes(time: string): number {
  const parts = time.split(':').map(Number);
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return 0;
  }
  return parts[0] * 60 + parts[1];
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Interval Graph Conflict Detector:
 * Treats each scheduled class on the same day as a vertex;
 * an undirected conflict edge exists iff [startA, endA) intersects [startB, endB).
 */
export function detectScheduleConflicts(schedules: ScheduleItem[]): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  for (let i = 0; i < schedules.length; i++) {
    const a = schedules[i];
    const startA = timeToMinutes(a.startTime);
    const endA = timeToMinutes(a.endTime);
    if (endA <= startA) continue;

    for (let j = i + 1; j < schedules.length; j++) {
      const b = schedules[j];
      if (a.day !== b.day) continue;

      const startB = timeToMinutes(b.startTime);
      const endB = timeToMinutes(b.endTime);
      if (endB <= startB) continue;

      const overlapStart = Math.max(startA, startB);
      const overlapEnd = Math.min(endA, endB);

      if (overlapStart < overlapEnd) {
        conflicts.push({
          id: `${a.id}__${b.id}`,
          day: a.day,
          scheduleAId: a.id,
          scheduleBId: b.id,
          overlapStart: minutesToTime(overlapStart),
          overlapEnd: minutesToTime(overlapEnd),
          overlapMinutes: overlapEnd - overlapStart,
        });
      }
    }
  }
  return conflicts;
}

export function getConflictingScheduleIds(conflicts: ScheduleConflict[]): Set<string> {
  const ids = new Set<string>();
  for (const c of conflicts) {
    ids.add(c.scheduleAId);
    ids.add(c.scheduleBId);
  }
  return ids;
}

export function checkCandidateConflicts(
  candidate: Pick<ScheduleItem, 'day' | 'startTime' | 'endTime' | 'semester'> & { id?: string },
  existing: ScheduleItem[]
): ScheduleItem[] {
  const startC = timeToMinutes(candidate.startTime);
  const endC = timeToMinutes(candidate.endTime);
  if (endC <= startC) return [];

  return existing.filter((item) => {
    if (candidate.id && item.id === candidate.id) return false;
    if (item.semester !== candidate.semester) return false;
    if (item.day !== candidate.day) return false;
    const startI = timeToMinutes(item.startTime);
    const endI = timeToMinutes(item.endTime);
    return Math.max(startC, startI) < Math.min(endC, endI);
  });
}

// ============================================================
// PREREQUISITE DAG ENGINE
// ============================================================

export interface PrerequisiteCheckResult {
  isEligible: boolean;
  missingIds: string[];
  inProgressIds: string[];
  passedIds: string[];
  missingCourses: MasterCourse[];
}

export function checkPrerequisites(
  course: MasterCourse,
  records: Record<string, PersonalCourseRecord>
): PrerequisiteCheckResult {
  const missingIds: string[] = [];
  const inProgressIds: string[] = [];
  const passedIds: string[] = [];

  for (const prereqId of course.prerequisites) {
    const status = records[prereqId]?.status ?? 'Not Taken';
    if (status === 'Passed') {
      passedIds.push(prereqId);
    } else if (status === 'In Progress') {
      inProgressIds.push(prereqId);
      missingIds.push(prereqId);
    } else {
      missingIds.push(prereqId);
    }
  }

  return {
    isEligible: missingIds.length === 0,
    missingIds,
    inProgressIds,
    passedIds,
    missingCourses: missingIds
      .map((id) => MASTER_COURSE_MAP[id])
      .filter((c): c is MasterCourse => Boolean(c)),
  };
}

/**
 * Returns courses that directly depend on `courseId` as a prerequisite (outgoing edges in DAG)
 */
export function getDependentCourses(courseId: string): MasterCourse[] {
  return CORE_CURRICULUM_COURSES.filter((c) => c.prerequisites.includes(courseId));
}

/**
 * Returns all courses connected in the prerequisite graph (either have prerequisites or are prerequisites)
 */
export function getPrerequisiteGraphData() {
  const referencedAsPrereq = new Set<string>();
  const edges: { from: string; to: string }[] = [];

  for (const course of CORE_CURRICULUM_COURSES) {
    for (const p of course.prerequisites) {
      referencedAsPrereq.add(p);
      edges.push({ from: p, to: course.id });
    }
  }

  const nodes = CORE_CURRICULUM_COURSES.filter(
    (c) => c.prerequisites.length > 0 || referencedAsPrereq.has(c.id)
  );

  return { nodes, edges };
}

// ============================================================
// ACADEMIC PROGRESS, SKS, STREAK & ACHIEVEMENTS ENGINE
// ============================================================

export interface SemesterSummary {
  semester: number;
  totalCourses: number;
  passedCourses: number;
  inProgressCourses: number;
  notTakenCourses: number;
  totalSks: number;
  passedSks: number;
  inProgressSks: number;
  completionPercent: number;
}

export function computeSemesterSummaries(
  records: Record<string, PersonalCourseRecord>
): SemesterSummary[] {
  const summaries: SemesterSummary[] = [];

  for (let sem = 1; sem <= 8; sem++) {
    const courses = CORE_CURRICULUM_COURSES.filter((c) => c.recommendedSemester === sem);
    let passedCourses = 0;
    let inProgressCourses = 0;
    let notTakenCourses = 0;
    let totalSks = 0;
    let passedSks = 0;
    let inProgressSks = 0;

    for (const c of courses) {
      totalSks += c.sks;
      const status = records[c.id]?.status ?? 'Not Taken';
      if (status === 'Passed') {
        passedCourses++;
        passedSks += c.sks;
      } else if (status === 'In Progress') {
        inProgressCourses++;
        inProgressSks += c.sks;
      } else {
        notTakenCourses++;
      }
    }

    summaries.push({
      semester: sem,
      totalCourses: courses.length,
      passedCourses,
      inProgressCourses,
      notTakenCourses,
      totalSks,
      passedSks,
      inProgressSks,
      completionPercent: totalSks > 0 ? Math.round((passedSks / totalSks) * 100) : 0,
    });
  }

  return summaries;
}

export interface AcademicStats {
  totalGraduationSks: number;
  completedSks: number;
  inProgressSks: number;
  remainingSks: number;
  completionPercent: number;
  passedCoursesCount: number;
  inProgressCoursesCount: number;
  notTakenCoursesCount: number;
  totalCoursesCount: number;
  activeSemesterSks: number;
  activeSemesterCoursesCount: number;
  completedAssignments: number;
  totalAssignments: number;
  assignmentCompletionRate: number;
  totalStudyHours: number;
  weeklyStudyHours: number;
  completedStudySessions: number;
  totalStudySessions: number;
  learningStreakDays: number;
}

export function toISODateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStartOfWeek(referenceDate = new Date()): Date {
  const d = new Date(referenceDate);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  d.setDate(d.getDate() + diff);
  return d;
}

export function computeStudyStreak(
  sessions: StudySessionItem[],
  referenceDate = new Date()
): number {
  const completedDates = new Set(
    sessions.filter((s) => s.completed).map((s) => s.date)
  );
  if (completedDates.size === 0) return 0;

  const cursor = new Date(referenceDate);
  cursor.setHours(0, 0, 0, 0);

  // If today has no completed session yet, allow streak starting from yesterday
  if (!completedDates.has(toISODateString(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!completedDates.has(toISODateString(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (completedDates.has(toISODateString(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface DailyStudyPoint {
  date: string;
  dayShort: string;
  hours: number;
  plannedHours: number;
  sessionsCount: number;
}

export function computeWeeklyStudySeries(
  sessions: StudySessionItem[],
  referenceDate = new Date()
): DailyStudyPoint[] {
  const start = getStartOfWeek(referenceDate);
  const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const points: DailyStudyPoint[] = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = toISODateString(d);
    const daySessions = sessions.filter((s) => s.date === iso);
    const completedMinutes = daySessions
      .filter((s) => s.completed)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    const plannedMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

    points.push({
      date: iso,
      dayShort: dayNames[i],
      hours: Number((completedMinutes / 60).toFixed(1)),
      plannedHours: Number((plannedMinutes / 60).toFixed(1)),
      sessionsCount: daySessions.filter((s) => s.completed).length,
    });
  }

  return points;
}

export function computeAcademicStats(
  state: PersonalPlannerState,
  referenceDate = new Date()
): AcademicStats {
  let completedSks = 0;
  let inProgressSks = 0;
  let passedCoursesCount = 0;
  let inProgressCoursesCount = 0;
  let notTakenCoursesCount = 0;

  for (const c of CORE_CURRICULUM_COURSES) {
    const status = state.courseRecords[c.id]?.status ?? 'Not Taken';
    if (status === 'Passed') {
      completedSks += c.sks;
      passedCoursesCount++;
    } else if (status === 'In Progress') {
      inProgressSks += c.sks;
      inProgressCoursesCount++;
    } else {
      notTakenCoursesCount++;
    }
  }

  const activeSemCourses = CORE_CURRICULUM_COURSES.filter((c) => {
    const rec = state.courseRecords[c.id];
    const effectiveSem = rec?.takenSemester ?? c.recommendedSemester;
    return effectiveSem === state.profile.activeSemester;
  });

  const activeSemesterSks = activeSemCourses.reduce((sum, c) => sum + c.sks, 0);

  const completedAssignments = state.assignments.filter(
    (a) => a.status === 'Completed'
  ).length;
  const totalAssignments = state.assignments.length;

  const completedSessions = state.studySessions.filter((s) => s.completed);
  const totalStudyMinutes = completedSessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );

  const weeklySeries = computeWeeklyStudySeries(state.studySessions, referenceDate);
  const weeklyStudyHours = Number(
    weeklySeries.reduce((sum, p) => sum + p.hours, 0).toFixed(1)
  );

  const remainingSks = Math.max(0, TOTAL_GRADUATION_SKS - completedSks);

  return {
    totalGraduationSks: TOTAL_GRADUATION_SKS,
    completedSks,
    inProgressSks,
    remainingSks,
    completionPercent: Math.min(
      100,
      Math.round((completedSks / TOTAL_GRADUATION_SKS) * 100)
    ),
    passedCoursesCount,
    inProgressCoursesCount,
    notTakenCoursesCount,
    totalCoursesCount: CORE_CURRICULUM_COURSES.length,
    activeSemesterSks,
    activeSemesterCoursesCount: activeSemCourses.length,
    completedAssignments,
    totalAssignments,
    assignmentCompletionRate:
      totalAssignments > 0
        ? Math.round((completedAssignments / totalAssignments) * 100)
        : 0,
    totalStudyHours: Number((totalStudyMinutes / 60).toFixed(1)),
    weeklyStudyHours,
    completedStudySessions: completedSessions.length,
    totalStudySessions: state.studySessions.length,
    learningStreakDays: computeStudyStreak(state.studySessions, referenceDate),
  };
}

export interface AutoBadge {
  id: string;
  title: string;
  subtitle: string;
  unlocked: boolean;
  progress: number;
  targetLabel: string;
  color: PastelColorKey;
  icon: 'flame' | 'award' | 'check' | 'book' | 'sparkles' | 'target';
}

export function computeAcademicBadges(stats: AcademicStats): AutoBadge[] {
  return [
    {
      id: 'badge-streak-3',
      title: 'Consistent Learner',
      subtitle: 'Belajar mandiri 3 hari berturut-turut',
      unlocked: stats.learningStreakDays >= 3,
      progress: Math.min(100, Math.round((stats.learningStreakDays / 3) * 100)),
      targetLabel: `${stats.learningStreakDays}/3 hari`,
      color: 'peach',
      icon: 'flame',
    },
    {
      id: 'badge-study-10h',
      title: 'Deep Focus Scholar',
      subtitle: 'Kumpulkan minimal 10 jam belajar mandiri',
      unlocked: stats.totalStudyHours >= 10,
      progress: Math.min(100, Math.round((stats.totalStudyHours / 10) * 100)),
      targetLabel: `${stats.totalStudyHours}/10 jam`,
      color: 'lavender',
      icon: 'book',
    },
    {
      id: 'badge-tasks-5',
      title: 'Deadline Crusher',
      subtitle: 'Selesaikan minimal 5 tugas kuliah',
      unlocked: stats.completedAssignments >= 5,
      progress: Math.min(100, Math.round((stats.completedAssignments / 5) * 100)),
      targetLabel: `${stats.completedAssignments}/5 tugas`,
      color: 'mint',
      icon: 'check',
    },
    {
      id: 'badge-sks-36',
      title: 'Foundation Master',
      subtitle: 'Lulus minimal 36 SKS kurikulum S1 Sains Data',
      unlocked: stats.completedSks >= 36,
      progress: Math.min(100, Math.round((stats.completedSks / 36) * 100)),
      targetLabel: `${stats.completedSks}/36 SKS`,
      color: 'pink',
      icon: 'award',
    },
    {
      id: 'badge-sks-72',
      title: 'Halfway to S.Si.D.',
      subtitle: 'Tempuh 50% (72 SKS) perjalanan akademik ITS',
      unlocked: stats.completedSks >= 72,
      progress: Math.min(100, Math.round((stats.completedSks / 72) * 100)),
      targetLabel: `${stats.completedSks}/72 SKS`,
      color: 'sky',
      icon: 'target',
    },
    {
      id: 'badge-sks-144',
      title: 'ITS Data Science Ready',
      subtitle: 'Tuntaskan seluruh 144 SKS kelulusan',
      unlocked: stats.completedSks >= 144,
      progress: Math.min(100, Math.round((stats.completedSks / 144) * 100)),
      targetLabel: `${stats.completedSks}/144 SKS`,
      color: 'lilac',
      icon: 'sparkles',
    },
  ];
}

// ============================================================
// ASSIGNMENT DEADLINE & FORMATTING HELPERS
// ============================================================

export type DeadlineUrgency = 'completed' | 'overdue' | 'urgent' | 'soon' | 'normal';

export function getDeadlineUrgency(
  assignment: AssignmentItem,
  reminderLeadHours = 48,
  now = new Date()
): { urgency: DeadlineUrgency; hoursRemaining: number; label: string } {
  if (assignment.status === 'Completed') {
    return { urgency: 'completed', hoursRemaining: 0, label: 'Selesai' };
  }

  const deadlineDate = new Date(assignment.deadline);
  const diffMs = deadlineDate.getTime() - now.getTime();
  const hours = diffMs / (1000 * 60 * 60);

  if (hours < 0) {
    const overdueDays = Math.ceil(Math.abs(hours) / 24);
    return {
      urgency: 'overdue',
      hoursRemaining: hours,
      label: overdueDays <= 1 ? 'Terlewat hari ini' : `Terlewat ${overdueDays} hari`,
    };
  }
  if (hours <= 24) {
    const h = Math.max(1, Math.round(hours));
    return {
      urgency: 'urgent',
      hoursRemaining: hours,
      label: h <= 1 ? '< 1 jam lagi' : `${h} jam lagi`,
    };
  }
  if (hours <= reminderLeadHours) {
    const d = Math.ceil(hours / 24);
    return {
      urgency: 'soon',
      hoursRemaining: hours,
      label: `${d} hari lagi`,
    };
  }

  const days = Math.ceil(hours / 24);
  return {
    urgency: 'normal',
    hoursRemaining: hours,
    label: `${days} hari lagi`,
  };
}

export function formatIndonesianDate(isoString: string, includeTime = false): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const opts: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  return new Intl.DateTimeFormat('id-ID', opts).format(date);
}

export function getGreetingByHour(hour = new Date().getHours()): string {
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export function getElectivesByTrack(track: 'Business Intelligence & Data Analyst' | 'Data Scientist') {
  return ELECTIVE_COURSES.filter((c) => c.track === track);
}

export function getDayLabel(day: DayOfWeek): string {
  return DAYS_OF_WEEK.find((d) => d.value === day)?.label ?? 'Senin';
}
