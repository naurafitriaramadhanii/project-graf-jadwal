import { getCourseOffering } from '../data/courseOfferings';
import {
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
} from '../data/itsCurriculum';
import type {
  AcademicYearId,
  CourseCompletionStatus,
  CourseOffering,
  CustomCourseSchedule,
  CustomScheduleConflict,
  DayOfWeek,
  DerivedScheduleBlock,
  MasterCourse,
  RecommendedScheduleSlot,
  SemesterParity,
} from '../types/planner';

export const LECTURER_TBA_LABEL = 'Dosen akan diumumkan menyusul';

export const WEEKDAYS: { value: DayOfWeek; label: string; short: string }[] = [
  { value: 1, label: 'Senin', short: 'Sen' },
  { value: 2, label: 'Selasa', short: 'Sel' },
  { value: 3, label: 'Rabu', short: 'Rab' },
  { value: 4, label: 'Kamis', short: 'Kam' },
  { value: 5, label: 'Jumat', short: 'Jum' },
];

export interface IpsSksRule {
  id: string;
  label: string;
  minIps: number;
  maxIpsExclusive: number | null;
  maxSks: number;
}

/**
 * Official ITS SKS Limit Rules based on Previous Semester IPS (NOT IPK):
 * - IPS >= 3.50 -> 24 SKS
 * - 3.00 <= IPS < 3.50 -> 22 SKS
 * - 2.50 <= IPS < 3.00 -> 20 SKS
 * - 2.00 <= IPS < 2.50 -> 18 SKS
 * - IPS < 2.00 -> 16 SKS
 */
export const IPS_SKS_RULES: IpsSksRule[] = [
  { id: 'tier-24', label: 'IPS ≥ 3,50', minIps: 3.5, maxIpsExclusive: null, maxSks: 24 },
  { id: 'tier-22', label: '3,00 ≤ IPS < 3,50', minIps: 3.0, maxIpsExclusive: 3.5, maxSks: 22 },
  { id: 'tier-20', label: '2,50 ≤ IPS < 3,00', minIps: 2.5, maxIpsExclusive: 3.0, maxSks: 20 },
  { id: 'tier-18', label: '2,00 ≤ IPS < 2,50', minIps: 2.0, maxIpsExclusive: 2.5, maxSks: 18 },
  { id: 'tier-16', label: 'IPS < 2,00', minIps: 0.0, maxIpsExclusive: 2.0, maxSks: 16 },
];

export function clampIps(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.min(4, Math.max(0, value)) * 100) / 100;
}

export function getMaxSksFromIps(previousIps: number): number {
  const ips = clampIps(previousIps);
  if (ips >= 3.5) return 24;
  if (ips >= 3.0) return 22;
  if (ips >= 2.5) return 20;
  if (ips >= 2.0) return 18;
  return 16;
}

export function getIpsRuleTier(previousIps: number): IpsSksRule {
  const maxSks = getMaxSksFromIps(previousIps);
  return IPS_SKS_RULES.find((r) => r.maxSks === maxSks) ?? IPS_SKS_RULES[4];
}

export function formatIpsId(ips: number): string {
  return clampIps(ips).toFixed(2).replace('.', ',');
}

export const SELECTABLE_KRS_COURSES: MasterCourse[] = [
  ...CORE_CURRICULUM_COURSES.filter((c) => !c.isElectiveSlot),
  ...ELECTIVE_COURSES,
];

export const PREREQUISITE_MASTER_COURSES: MasterCourse[] = (() => {
  const prereqIds = new Set<string>();
  for (const c of CORE_CURRICULUM_COURSES) {
    for (const p of c.prerequisites) {
      prereqIds.add(p);
    }
  }
  return CORE_CURRICULUM_COURSES.filter((c) => prereqIds.has(c.id));
})();

export function calculateTotalSks(courseIds: string[]): number {
  const unique = Array.from(new Set(courseIds));
  return unique.reduce((sum, id) => sum + (MASTER_COURSE_MAP[id]?.sks ?? 0), 0);
}

// ============================================================
// SEMESTER PARITY & STRICT PREREQUISITE VALIDATION ENGINE
// ============================================================

export function getSemesterParity(semester: number): SemesterParity {
  return semester % 2 === 1 ? 'Ganjil' : 'Genap';
}

export function getMatchingSemestersForParity(parity: SemesterParity): number[] {
  return parity === 'Ganjil' ? [1, 3, 5, 7] : [2, 4, 6, 8];
}

export function buildDefaultCourseStatuses(
  activeSemester: number
): Record<string, CourseCompletionStatus> {
  const statuses: Record<string, CourseCompletionStatus> = {};
  for (const course of SELECTABLE_KRS_COURSES) {
    statuses[course.id] =
      course.recommendedSemester < activeSemester ? 'Lulus' : 'Belum Diambil';
  }
  return statuses;
}

export interface UnmetPrerequisite {
  courseId: string;
  courseCode: string;
  courseName: string;
  status: CourseCompletionStatus;
}

export interface CourseEligibilityResult {
  eligible: boolean;
  parityValid: boolean;
  prerequisitesValid: boolean;
  isAcceleration: boolean;
  courseParity: SemesterParity;
  activeParity: SemesterParity;
  parityMessage?: string;
  unmetPrerequisites: UnmetPrerequisite[];
  prerequisiteMessage?: string;
  primaryReason?: string;
}

export function evaluateCourseEligibility(
  course: MasterCourse,
  activeSemester: number,
  courseStatuses: Record<string, CourseCompletionStatus>
): CourseEligibilityResult {
  const activeParity = getSemesterParity(activeSemester);
  const courseParity = getSemesterParity(course.recommendedSemester);
  const parityValid = activeParity === courseParity;
  const isAcceleration = parityValid && course.recommendedSemester > activeSemester;

  const parityMessage = parityValid
    ? undefined
    : `Hanya tersedia di semester ${courseParity}`;

  const unmetPrerequisites: UnmetPrerequisite[] = [];
  for (const prereqId of course.prerequisites) {
    const prereqCourse = MASTER_COURSE_MAP[prereqId];
    if (!prereqCourse) continue;
    const status: CourseCompletionStatus = courseStatuses[prereqId] ?? 'Belum Diambil';
    if (status !== 'Lulus') {
      unmetPrerequisites.push({
        courseId: prereqCourse.id,
        courseCode: prereqCourse.code,
        courseName: prereqCourse.name,
        status,
      });
    }
  }

  const prerequisitesValid = unmetPrerequisites.length === 0;
  const prerequisiteMessage = prerequisitesValid
    ? undefined
    : `Prasyarat belum terpenuhi: ${unmetPrerequisites
        .map((u) => {
          const statusLabel =
            u.status === 'Mengulang' ? 'Mengulang' : 'Belum Lulus / Belum Diambil';
          return `${u.courseName} (Status: ${statusLabel})`;
        })
        .join(', ')}`;

  const eligible = parityValid && prerequisitesValid;
  const primaryReason = !parityValid ? parityMessage : prerequisiteMessage;

  return {
    eligible,
    parityValid,
    prerequisitesValid,
    isAcceleration,
    courseParity,
    activeParity,
    parityMessage,
    unmetPrerequisites,
    prerequisiteMessage,
    primaryReason,
  };
}

export interface AddCourseValidation {
  allowed: boolean;
  reason?: string;
  blockType?: 'not_found' | 'parity' | 'prerequisite' | 'sks_limit';
  currentSks: number;
  candidateSks: number;
  projectedSks: number;
  maxSks: number;
  remainingSks: number;
}

export function validateAddCourse(
  selectedCourseIds: string[],
  candidateCourseId: string,
  previousIps: number,
  activeSemester: number,
  courseStatuses: Record<string, CourseCompletionStatus>
): AddCourseValidation {
  const maxSks = getMaxSksFromIps(previousIps);
  const currentSks = calculateTotalSks(selectedCourseIds);
  const candidate = MASTER_COURSE_MAP[candidateCourseId];

  if (!candidate) {
    return {
      allowed: false,
      blockType: 'not_found',
      reason: 'Mata kuliah tidak ditemukan di database kurikulum.',
      currentSks,
      candidateSks: 0,
      projectedSks: currentSks,
      maxSks,
      remainingSks: Math.max(0, maxSks - currentSks),
    };
  }

  if (selectedCourseIds.includes(candidateCourseId)) {
    return {
      allowed: true,
      currentSks,
      candidateSks: candidate.sks,
      projectedSks: currentSks,
      maxSks,
      remainingSks: Math.max(0, maxSks - currentSks),
    };
  }

  const eligibility = evaluateCourseEligibility(candidate, activeSemester, courseStatuses);
  if (!eligibility.parityValid) {
    return {
      allowed: false,
      blockType: 'parity',
      reason: `Tidak dapat mengambil ${candidate.name}: ${eligibility.parityMessage} (Semester aktif Anda: Semester ${activeSemester} / ${eligibility.activeParity}).`,
      currentSks,
      candidateSks: candidate.sks,
      projectedSks: currentSks + candidate.sks,
      maxSks,
      remainingSks: Math.max(0, maxSks - currentSks),
    };
  }

  if (!eligibility.prerequisitesValid) {
    return {
      allowed: false,
      blockType: 'prerequisite',
      reason: `${eligibility.prerequisiteMessage}. Selesaikan prasyarat hingga Lulus terlebih dahulu untuk mengambil ${candidate.name}.`,
      currentSks,
      candidateSks: candidate.sks,
      projectedSks: currentSks + candidate.sks,
      maxSks,
      remainingSks: Math.max(0, maxSks - currentSks),
    };
  }

  const projectedSks = currentSks + candidate.sks;
  const remainingSks = Math.max(0, maxSks - currentSks);

  if (projectedSks > maxSks) {
    return {
      allowed: false,
      blockType: 'sks_limit',
      reason: `Tidak dapat menambahkan ${candidate.name} (${candidate.sks} SKS). Total akan menjadi ${projectedSks} SKS, melebihi batas maksimal ${maxSks} SKS berdasarkan IPS ${formatIpsId(previousIps)}. Sisa kuota Anda ${remainingSks} SKS.`,
      currentSks,
      candidateSks: candidate.sks,
      projectedSks,
      maxSks,
      remainingSks,
    };
  }

  return {
    allowed: true,
    currentSks,
    candidateSks: candidate.sks,
    projectedSks,
    maxSks,
    remainingSks: maxSks - projectedSks,
  };
}

export interface SelectedCourseViolation {
  courseId: string;
  courseCode: string;
  courseName: string;
  reason: string;
  type: 'parity' | 'prerequisite';
}

export interface KrsSubmissionStatus {
  canSubmit: boolean;
  isOverLimit: boolean;
  isEmpty: boolean;
  hasRuleViolations: boolean;
  violations: SelectedCourseViolation[];
  totalSks: number;
  maxSks: number;
  remainingSks: number;
  overBySks: number;
  usagePercent: number;
  reason?: string;
}

export function validateKrsSubmission(
  selectedCourseIds: string[],
  previousIps: number,
  activeSemester: number,
  courseStatuses: Record<string, CourseCompletionStatus>
): KrsSubmissionStatus {
  const maxSks = getMaxSksFromIps(previousIps);
  const totalSks = calculateTotalSks(selectedCourseIds);
  const isOverLimit = totalSks > maxSks;
  const isEmpty = selectedCourseIds.length === 0;
  const overBySks = Math.max(0, totalSks - maxSks);
  const remainingSks = Math.max(0, maxSks - totalSks);
  const usagePercent = Math.min(100, Math.round((totalSks / Math.max(1, maxSks)) * 100));

  const violations: SelectedCourseViolation[] = [];
  for (const cid of Array.from(new Set(selectedCourseIds))) {
    const course = MASTER_COURSE_MAP[cid];
    if (!course) continue;
    const elig = evaluateCourseEligibility(course, activeSemester, courseStatuses);
    if (!elig.parityValid && elig.parityMessage) {
      violations.push({
        courseId: course.id,
        courseCode: course.code,
        courseName: course.name,
        reason: elig.parityMessage,
        type: 'parity',
      });
    }
    if (!elig.prerequisitesValid && elig.prerequisiteMessage) {
      violations.push({
        courseId: course.id,
        courseCode: course.code,
        courseName: course.name,
        reason: elig.prerequisiteMessage,
        type: 'prerequisite',
      });
    }
  }

  const hasRuleViolations = violations.length > 0;

  let reason: string | undefined;
  if (isOverLimit) {
    reason = `Total ${totalSks} SKS melebihi batas maksimal ${maxSks} SKS (kelebihan ${overBySks} SKS). Kurangi mata kuliah untuk membuka tombol Submit KRS.`;
  } else if (hasRuleViolations) {
    const first = violations[0];
    reason = `Terdapat ${violations.length} pelanggaran aturan KRS — ${first.courseName}: ${first.reason}. Hapus mata kuliah tersebut atau perbaiki status prasyarat untuk membuka Submit KRS.`;
  } else if (isEmpty) {
    reason = 'Pilih minimal 1 mata kuliah sebelum menyimpan KRS.';
  }

  return {
    canSubmit: !isOverLimit && !isEmpty && !hasRuleViolations,
    isOverLimit,
    isEmpty,
    hasRuleViolations,
    violations,
    totalSks,
    maxSks,
    remainingSks,
    overBySks,
    usagePercent,
    reason,
  };
}

// ============================================================
// PACKAGED DEPARTMENT SCHEDULES + CUSTOM MKU/EXTERNAL SCHEDULE ENGINE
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

export function getDayLabel(day: DayOfWeek): string {
  return WEEKDAYS.find((d) => d.value === day)?.label ?? 'Senin';
}

export function formatLecturersReadOnly(offering: CourseOffering | null): string {
  if (!offering || offering.lecturers.length === 0) {
    return LECTURER_TBA_LABEL;
  }
  return offering.lecturers.join(' • ');
}

export function makeCustomScheduleKey(academicYear: AcademicYearId, courseId: string): string {
  return `${academicYear}::${courseId}`;
}

/**
 * Derives schedules for all selected KRS courses:
 * - Official Departemen Statistika ITS courses (`departmentBlocks`) are treated as a fixed, synchronized package.
 * - Selected non-department / MKU / non-packaged courses (`flexibleCourses`) can be assigned a custom slot
 *   by the student, strictly validated against the packaged department timetable and other custom slots.
 */
export function deriveScheduleFromKrs(
  selectedCourseIds: string[],
  academicYear: AcademicYearId,
  customSchedules: Record<string, CustomCourseSchedule> = {}
): {
  blocks: DerivedScheduleBlock[];
  departmentBlocks: DerivedScheduleBlock[];
  customBlocks: DerivedScheduleBlock[];
  /** All selected courses that do NOT have a packaged official department timetable (e.g. Kalkulus II, Pancasila, Bahasa Inggris, Teknopreneur) */
  flexibleCourses: MasterCourse[];
  /** Subset of flexibleCourses that still have no custom schedule assigned yet */
  unscheduledCourses: MasterCourse[];
} {
  const departmentBlocks: DerivedScheduleBlock[] = [];
  const customBlocks: DerivedScheduleBlock[] = [];
  const flexibleCourses: MasterCourse[] = [];
  const unscheduledCourses: MasterCourse[] = [];

  const uniqueIds = Array.from(new Set(selectedCourseIds));

  for (const cid of uniqueIds) {
    const course = MASTER_COURSE_MAP[cid];
    if (!course) continue;

    const offering = getCourseOffering(cid, academicYear);
    if (offering && offering.schedules.length > 0) {
      offering.schedules.forEach((slot, idx) => {
        departmentBlocks.push({
          id: `dept-${cid}-${slot.day}-${slot.startTime}-${idx}`,
          courseId: cid,
          courseCode: course.code,
          courseName: course.name,
          sks: course.sks,
          recommendedSemester: course.recommendedSemester,
          lecturers: offering.lecturers,
          day: slot.day,
          startTime: slot.startTime,
          endTime: slot.endTime,
          room: slot.room,
          sessionType: slot.sessionType,
          note: slot.note,
          source: 'department',
        });
      });
    } else {
      flexibleCourses.push(course);
      const custom = customSchedules[makeCustomScheduleKey(academicYear, cid)];
      if (custom) {
        customBlocks.push({
          id: `custom-${cid}`,
          courseId: cid,
          courseCode: course.code,
          courseName: course.name,
          sks: course.sks,
          recommendedSemester: course.recommendedSemester,
          lecturers: offering?.lecturers ?? [],
          day: custom.day,
          startTime: custom.startTime,
          endTime: custom.endTime,
          room: custom.room,
          sessionType: 'Kuliah',
          source: 'custom',
          classLabel: custom.classLabel,
        });
      } else {
        unscheduledCourses.push(course);
      }
    }
  }

  const sortBlocks = (a: DerivedScheduleBlock, b: DerivedScheduleBlock) =>
    a.day - b.day || timeToMinutes(a.startTime) - timeToMinutes(b.startTime);

  departmentBlocks.sort(sortBlocks);
  customBlocks.sort(sortBlocks);
  const blocks = [...departmentBlocks, ...customBlocks].sort(sortBlocks);

  return {
    blocks,
    departmentBlocks,
    customBlocks,
    flexibleCourses,
    unscheduledCourses,
  };
}

/**
 * Validates a candidate schedule slot for a selected non-department / MKU course against
 * ALL packaged department schedules AND all other manually scheduled courses.
 */
export function validateCustomScheduleCandidate(
  courseId: string,
  candidate: { day: DayOfWeek; startTime: string; endTime: string },
  allBlocks: DerivedScheduleBlock[]
): {
  valid: boolean;
  reason?: string;
  clashingBlock?: DerivedScheduleBlock;
} {
  const startC = timeToMinutes(candidate.startTime);
  const endC = timeToMinutes(candidate.endTime);

  if (endC <= startC) {
    return {
      valid: false,
      reason: 'Jam selesai harus lebih besar dari jam mulai.',
    };
  }

  const others = allBlocks.filter(
    (b) => !(b.source === 'custom' && b.courseId === courseId)
  );

  for (const other of others) {
    if (other.day !== candidate.day) continue;
    const oStart = timeToMinutes(other.startTime);
    const oEnd = timeToMinutes(other.endTime);
    if (Math.max(startC, oStart) < Math.min(endC, oEnd)) {
      const otherTitle =
        other.sessionType === 'Praktikum' ? `Praktikum ${other.courseName}` : other.courseName;
      const originLabel =
        other.source === 'department' ? 'jadwal paket departemen' : 'jadwal mata kuliah terpilih lainnya';
      return {
        valid: false,
        clashingBlock: other,
        reason: `Bentrok dengan ${otherTitle} (${originLabel}, ${getDayLabel(other.day)} ${other.startTime}–${other.endTime}). Silakan pilih hari atau jam lain.`,
      };
    }
  }

  return { valid: true };
}

/**
 * Checks whether any already-saved custom MKU/external schedules now clash with packaged
 * department schedules (for example if the user later adds another department course to KRS).
 * Official department-vs-department pairs are NEVER flagged as conflicts because they are pre-packaged.
 */
export function detectCustomScheduleConflicts(
  allBlocks: DerivedScheduleBlock[]
): CustomScheduleConflict[] {
  const conflicts: CustomScheduleConflict[] = [];
  const customBlocks = allBlocks.filter((b) => b.source === 'custom');

  for (const custom of customBlocks) {
    const startA = timeToMinutes(custom.startTime);
    const endA = timeToMinutes(custom.endTime);
    if (endA <= startA) continue;

    for (const other of allBlocks) {
      if (other.id === custom.id) continue;
      if (other.source === 'custom' && other.courseId < custom.courseId) continue;
      if (other.day !== custom.day) continue;

      const startB = timeToMinutes(other.startTime);
      const endB = timeToMinutes(other.endTime);
      const overlapStart = Math.max(startA, startB);
      const overlapEnd = Math.min(endA, endB);

      if (overlapStart < overlapEnd) {
        conflicts.push({
          customCourseId: custom.courseId,
          customCourseName: custom.courseName,
          clashesWithCourseName:
            other.sessionType === 'Praktikum'
              ? `Praktikum ${other.courseName}`
              : other.courseName,
          day: custom.day,
          overlapStart: minutesToTime(overlapStart),
          overlapEnd: minutesToTime(overlapEnd),
          overlapMinutes: overlapEnd - overlapStart,
        });
      }
    }
  }

  return conflicts;
}

const MKU_ROOMS = ['TW1-1001', 'TW1-1003', 'TW1-1005', 'U-104 (FSAD)', 'U-105 (FSAD)', 'T102'];
const STANDARD_MKU_STARTS = [
  7 * 60 + 30,  // 07:30
  10 * 60,      // 10:00
  13 * 60,      // 13:00
  15 * 60 + 30, // 15:30
];
const CLASS_LABELS = ['Kelas A', 'Kelas B', 'Kelas C', 'Kelas D', 'Kelas E', 'Kelas F'];

/**
 * Generates conflict-free recommended schedule slots (Senin–Jumat) for a selected
 * non-department / MKU course so students can pick a valid slot in 1 click without clashing
 * with the packaged Departemen Statistika ITS schedule.
 */
export function findRecommendedSlotsForCourse(
  course: MasterCourse,
  allBlocks: DerivedScheduleBlock[],
  maxOptions = 6
): RecommendedScheduleSlot[] {
  const durationMinutes = course.sks <= 2 ? 100 : course.sks === 3 ? 150 : 180;
  const others = allBlocks.filter(
    (b) => !(b.source === 'custom' && b.courseId === course.id)
  );

  const loadByDay: Record<DayOfWeek, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const b of others) {
    loadByDay[b.day] = (loadByDay[b.day] ?? 0) + 1;
  }

  const orderedDays = ([1, 2, 3, 4, 5] as DayOfWeek[]).sort(
    (a, b) => loadByDay[a] - loadByDay[b] || a - b
  );

  const seed = course.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const options: RecommendedScheduleSlot[] = [];

  for (const day of orderedDays) {
    for (let sIdx = 0; sIdx < STANDARD_MKU_STARTS.length; sIdx++) {
      if (options.length >= maxOptions) break;
      const startMin = STANDARD_MKU_STARTS[sIdx];
      const endMin = startMin + durationMinutes;
      if (endMin > 18 * 60 + 30) continue;

      // Avoid Friday midday prayer window (11:30–13:00)
      if (day === 5 && Math.max(startMin, 11 * 60 + 30) < Math.min(endMin, 13 * 60)) {
        continue;
      }

      const check = validateCustomScheduleCandidate(
        course.id,
        { day, startTime: minutesToTime(startMin), endTime: minutesToTime(endMin) },
        allBlocks
      );
      if (!check.valid) continue;

      options.push({
        id: `slot-${course.id}-${day}-${startMin}`,
        classLabel: CLASS_LABELS[options.length] ?? `Kelas ${options.length + 1}`,
        day,
        startTime: minutesToTime(startMin),
        endTime: minutesToTime(endMin),
        room: MKU_ROOMS[(seed + day + sIdx) % MKU_ROOMS.length],
        dayLoadCount: loadByDay[day],
      });
    }
    if (options.length >= maxOptions) break;
  }

  return options;
}

export function getUpcomingSchedules(
  blocks: DerivedScheduleBlock[],
  now = new Date(),
  limit = 4
): DerivedScheduleBlock[] {
  if (blocks.length === 0) return [];

  const jsDay = now.getDay();
  const currentDay = jsDay >= 1 && jsDay <= 5 ? jsDay : 1;
  const currentMin = jsDay >= 1 && jsDay <= 5 ? now.getHours() * 60 + now.getMinutes() : 0;

  const score = (b: DerivedScheduleBlock): number => {
    const startMin = timeToMinutes(b.startTime);
    const endMin = timeToMinutes(b.endTime);
    if (b.day > currentDay || (b.day === currentDay && endMin > currentMin)) {
      return (b.day - currentDay) * 1440 + startMin;
    }
    return (b.day + 7 - currentDay) * 1440 + startMin;
  };

  return [...blocks].sort((a, b) => score(a) - score(b)).slice(0, limit);
}

export function getGreetingByHour(hour = new Date().getHours()): string {
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}
