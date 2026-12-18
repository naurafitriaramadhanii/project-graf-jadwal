import { getCourseOffering } from '../data/courseOfferings';
import {
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
} from '../data/itsCurriculum';
import type {
  AcademicYearId,
  CourseOffering,
  DayOfWeek,
  DerivedScheduleBlock,
  MasterCourse,
  ScheduleConflict,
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

export function calculateTotalSks(courseIds: string[]): number {
  const unique = Array.from(new Set(courseIds));
  return unique.reduce((sum, id) => sum + (MASTER_COURSE_MAP[id]?.sks ?? 0), 0);
}

export interface AddCourseValidation {
  allowed: boolean;
  reason?: string;
  currentSks: number;
  candidateSks: number;
  projectedSks: number;
  maxSks: number;
  remainingSks: number;
}

export function validateAddCourse(
  selectedCourseIds: string[],
  candidateCourseId: string,
  previousIps: number
): AddCourseValidation {
  const maxSks = getMaxSksFromIps(previousIps);
  const currentSks = calculateTotalSks(selectedCourseIds);
  const candidate = MASTER_COURSE_MAP[candidateCourseId];

  if (!candidate) {
    return {
      allowed: false,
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

  const projectedSks = currentSks + candidate.sks;
  const remainingSks = Math.max(0, maxSks - currentSks);

  if (projectedSks > maxSks) {
    return {
      allowed: false,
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

export interface KrsSubmissionStatus {
  canSubmit: boolean;
  isOverLimit: boolean;
  isEmpty: boolean;
  totalSks: number;
  maxSks: number;
  remainingSks: number;
  overBySks: number;
  usagePercent: number;
  reason?: string;
}

export function validateKrsSubmission(
  selectedCourseIds: string[],
  previousIps: number
): KrsSubmissionStatus {
  const maxSks = getMaxSksFromIps(previousIps);
  const totalSks = calculateTotalSks(selectedCourseIds);
  const isOverLimit = totalSks > maxSks;
  const isEmpty = selectedCourseIds.length === 0;
  const overBySks = Math.max(0, totalSks - maxSks);
  const remainingSks = Math.max(0, maxSks - totalSks);
  const usagePercent = Math.min(100, Math.round((totalSks / Math.max(1, maxSks)) * 100));

  let reason: string | undefined;
  if (isOverLimit) {
    reason = `Total ${totalSks} SKS melebihi batas maksimal ${maxSks} SKS (kelebihan ${overBySks} SKS). Kurangi mata kuliah untuk membuka tombol Submit KRS.`;
  } else if (isEmpty) {
    reason = 'Pilih minimal 1 mata kuliah sebelum menyimpan KRS.';
  }

  return {
    canSubmit: !isOverLimit && !isEmpty,
    isOverLimit,
    isEmpty,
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

export function deriveScheduleFromKrs(
  selectedCourseIds: string[],
  academicYear: AcademicYearId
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
      blocks.push({
        id: `${cid}-${slot.day}-${slot.startTime}-${idx}`,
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
      });
    });
  }

  blocks.sort((a, b) => a.day - b.day || timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  return { blocks, unscheduledCourses };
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
      // Same course split across M1-M8 vs M9-M16 is non-overlapping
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
    // Wrap to next week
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
