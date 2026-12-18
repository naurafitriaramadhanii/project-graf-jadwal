import { getCourseOffering } from '../data/courseOfferings';
import {
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
} from '../data/itsCurriculum';
import type {
  AcademicYearId,
  AlternativeScheduleOption,
  CourseCompletionStatus,
  CourseOffering,
  DayOfWeek,
  DerivedScheduleBlock,
  MasterCourse,
  ScheduleConflict,
  ScheduleSlotOverride,
  SemesterParity,
} from '../types/planner';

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

/**
 * Selectable KRS courses: all official core courses (excluding generic slot placeholders
 * because real official electives are directly selectable!) + all 11 official electives.
 */
export const SELECTABLE_KRS_COURSES: MasterCourse[] = [
  ...CORE_CURRICULUM_COURSES.filter((c) => !c.isElectiveSlot),
  ...ELECTIVE_COURSES,
];

/**
 * All courses that serve as prerequisites for at least one course in the ITS 2023-2028 curriculum.
 */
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

/**
 * Evaluates BOTH strict KRS eligibility rules for a course:
 * 1. Semester Parity Rule (Ganjil: 1,3,5,7 vs Genap: 2,4,6,8 — acceleration allowed only on same parity)
 * 2. Strict Prerequisite Rule (ALL prerequisite courses must have status === 'Lulus')
 */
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

  // 1. Check Semester Parity & 2. Strict Prerequisite rules FIRST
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

  // 3. Check IPS-based SKS limit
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
// TIME, AUTOMATIC SCHEDULE DERIVATION & CONFLICT GRAPH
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
    return 'Belum ditentukan';
  }
  return offering.lecturers.join(' • ');
}

export function makeScheduleOverrideKey(
  academicYear: AcademicYearId,
  baseBlockId: string
): string {
  return `${academicYear}::${baseBlockId}`;
}

export function deriveScheduleFromKrs(
  selectedCourseIds: string[],
  academicYear: AcademicYearId,
  scheduleOverrides: Record<string, ScheduleSlotOverride> = {}
): {
  blocks: DerivedScheduleBlock[];
  unscheduledCourses: MasterCourse[];
} {
  const blocks: DerivedScheduleBlock[] = [];
  const unscheduledCourses: MasterCourse[] = [];
  const uniqueIds = Array.from(new Set(selectedCourseIds));

  for (const cid of uniqueIds) {
    const course = MASTER_COURSE_MAP[cid];
    if (!course) continue;

    const offering = getCourseOffering(cid, academicYear);
    if (!offering || offering.schedules.length === 0) {
      unscheduledCourses.push(course);
      continue;
    }

    offering.schedules.forEach((slot, idx) => {
      const baseBlockId = `${cid}-${slot.day}-${slot.startTime}-${idx}`;
      const override = scheduleOverrides[makeScheduleOverrideKey(academicYear, baseBlockId)];

      blocks.push({
        id: baseBlockId,
        baseBlockId,
        courseId: cid,
        courseCode: course.code,
        courseName: course.name,
        sks: course.sks,
        recommendedSemester: course.recommendedSemester,
        lecturers: offering.lecturers,
        day: override ? override.day : slot.day,
        startTime: override ? override.startTime : slot.startTime,
        endTime: override ? override.endTime : slot.endTime,
        room: override ? override.room : slot.room,
        sessionType: slot.sessionType,
        note: override ? undefined : slot.note,
        isAlternative: Boolean(override),
        classLabel: override?.classLabel,
      });
    });
  }

  blocks.sort((a, b) => a.day - b.day || timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  return { blocks, unscheduledCourses };
}

const ITS_LAB_ROOMS = ['LAB T', 'LAB B', 'LAB QC', 'Lab S', 'Lab TW1-902'];
const ITS_LECTURE_ROOMS = ['T102', 'T103A', 'T103B', 'T104A', 'T104B', 'F105'];
const ALTERNATIVE_CLASS_LABELS = [
  'Kelas Paralel B',
  'Kelas Paralel C',
  'Kelas Paralel D',
  'Sesi Alternatif 1',
  'Sesi Alternatif 2',
  'Sesi Alternatif 3',
];
const STANDARD_START_MINUTES = [
  7 * 60 + 30,  // 07:30
  10 * 60,      // 10:00
  13 * 60,      // 13:00
  15 * 60 + 30, // 15:30
];

/**
 * Computes conflict-free alternative classes/days/times (Senin–Jumat) for a conflicting schedule block.
 * Every returned option is strictly verified to have ZERO time overlap with ALL other enrolled blocks.
 */
export function findConflictFreeAlternatives(
  targetBlock: DerivedScheduleBlock,
  allBlocks: DerivedScheduleBlock[],
  maxOptions = 6
): AlternativeScheduleOption[] {
  const startOrig = timeToMinutes(targetBlock.startTime);
  const endOrig = timeToMinutes(targetBlock.endTime);
  const duration = Math.max(90, endOrig - startOrig);

  const otherBlocks = allBlocks.filter((b) => b.id !== targetBlock.id);
  const isLabRoom =
    targetBlock.sessionType === 'Praktikum' ||
    targetBlock.room.toLowerCase().includes('lab');
  const roomPool = isLabRoom ? ITS_LAB_ROOMS : ITS_LECTURE_ROOMS;

  // Count how many sessions exist per weekday so we prioritize lighter days first
  const loadByDay: Record<DayOfWeek, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const b of otherBlocks) {
    loadByDay[b.day] = (loadByDay[b.day] ?? 0) + 1;
  }

  // Sort weekdays from lightest to busiest (putting original day later so user gets fresh day choices first)
  const orderedDays = ([1, 2, 3, 4, 5] as DayOfWeek[]).sort((a, b) => {
    const loadDiff = loadByDay[a] - loadByDay[b];
    if (loadDiff !== 0) return loadDiff;
    if (a === targetBlock.day) return 1;
    if (b === targetBlock.day) return -1;
    return a - b;
  });

  // Deterministic room offset from courseId so different courses vary rooms naturally
  const seed = targetBlock.courseId
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const options: AlternativeScheduleOption[] = [];

  for (const day of orderedDays) {
    for (let sIdx = 0; sIdx < STANDARD_START_MINUTES.length; sIdx++) {
      if (options.length >= maxOptions) break;

      const candStart = STANDARD_START_MINUTES[sIdx];
      const candEnd = candStart + duration;
      // Keep classes within campus hours (<= 19:00)
      if (candEnd > 19 * 60) continue;

      // Skip identical day+time slot as the conflicting block
      if (day === targetBlock.day && candStart === startOrig && candEnd === endOrig) {
        continue;
      }

      // Skip Friday midday prayer window overlap (11:30–13:00)
      if (day === 5 && Math.max(candStart, 11 * 60 + 30) < Math.min(candEnd, 13 * 60)) {
        continue;
      }

      // Strict check: zero overlap with ALL other enrolled blocks on the same day
      const clashesWithOther = otherBlocks.some((other) => {
        if (other.day !== day) return false;
        const oStart = timeToMinutes(other.startTime);
        const oEnd = timeToMinutes(other.endTime);
        return Math.max(candStart, oStart) < Math.min(candEnd, oEnd);
      });

      if (clashesWithOther) continue;

      const room = roomPool[(seed + day + sIdx) % roomPool.length];
      const classLabel =
        ALTERNATIVE_CLASS_LABELS[options.length] ?? `Alternatif ${options.length + 1}`;

      options.push({
        id: `alt-${targetBlock.baseBlockId}-${day}-${candStart}`,
        classLabel,
        day,
        startTime: minutesToTime(candStart),
        endTime: minutesToTime(candEnd),
        room,
        sessionType: targetBlock.sessionType,
        lecturers: targetBlock.lecturers,
        dayLoadCount: loadByDay[day],
      });
    }
    if (options.length >= maxOptions) break;
  }

  return options;
}

/**
 * Interval Graph Conflict Detection (Senin–Jumat):
 * Detects any overlapping time interval between two distinct courses on the same day.
 */
export function detectScheduleConflicts(blocks: DerivedScheduleBlock[]): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const a = blocks[i];
    const startA = timeToMinutes(a.startTime);
    const endA = timeToMinutes(a.endTime);
    if (endA <= startA) continue;

    for (let j = i + 1; j < blocks.length; j++) {
      const b = blocks[j];
      if (a.day !== b.day) continue;
      if (a.courseId === b.courseId && a.note && b.note && a.note !== b.note) continue;

      const startB = timeToMinutes(b.startTime);
      const endB = timeToMinutes(b.endTime);
      if (endB <= startB) continue;

      const overlapStart = Math.max(startA, startB);
      const overlapEnd = Math.min(endA, endB);

      if (overlapStart < overlapEnd) {
        conflicts.push({
          id: `${a.id}__${b.id}`,
          day: a.day,
          blockAId: a.id,
          blockBId: b.id,
          courseAName:
            a.sessionType === 'Praktikum' ? `Praktikum ${a.courseName}` : a.courseName,
          courseBName:
            b.sessionType === 'Praktikum' ? `Praktikum ${b.courseName}` : b.courseName,
          overlapStart: minutesToTime(overlapStart),
          overlapEnd: minutesToTime(overlapEnd),
          overlapMinutes: overlapEnd - overlapStart,
        });
      }
    }
  }

  return conflicts;
}

export function getConflictingBlockIds(conflicts: ScheduleConflict[]): Set<string> {
  const set = new Set<string>();
  for (const c of conflicts) {
    set.add(c.blockAId);
    set.add(c.blockBId);
  }
  return set;
}

/**
 * Returns the nearest upcoming scheduled classes ordered chronologically from `now`
 * across Senin–Jumat (wrapping to next week's Senin if weekend or past Friday classes).
 */
export function getUpcomingSchedules(
  blocks: DerivedScheduleBlock[],
  now = new Date(),
  limit = 4
): DerivedScheduleBlock[] {
  if (blocks.length === 0) return [];

  const jsDay = now.getDay(); // 0=Sun..6=Sat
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
