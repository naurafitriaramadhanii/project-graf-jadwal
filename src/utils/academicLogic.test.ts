import { describe, expect, it } from 'vitest';
import { ACADEMIC_YEARS, getCourseOffering } from '../data/courseOfferings';
import {
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
  SEMESTER_RECOMMENDED_SKS,
  TOTAL_GRADUATION_SKS,
} from '../data/itsCurriculum';
import { ITS_LECTURERS } from '../data/itsLecturers';
import {
  buildDefaultCourseStatuses,
  calculateTotalSks,
  deriveScheduleFromKrs,
  detectScheduleConflicts,
  evaluateCourseEligibility,
  findConflictFreeAlternatives,
  formatLecturersReadOnly,
  getMaxSksFromIps,
  getSemesterParity,
  makeScheduleOverrideKey,
  validateAddCourse,
  validateKrsSubmission,
} from './academicLogic';

describe('IPS-Based SKS Limit Rules (IPS Semester Sebelumnya, bukan IPK)', () => {
  it('enforces exact 5-tier SKS limits across all IPS boundary values', () => {
    expect(getMaxSksFromIps(4.0)).toBe(24);
    expect(getMaxSksFromIps(3.5)).toBe(24);
    expect(getMaxSksFromIps(3.49)).toBe(22);
    expect(getMaxSksFromIps(3.0)).toBe(22);
    expect(getMaxSksFromIps(2.99)).toBe(20);
    expect(getMaxSksFromIps(2.5)).toBe(20);
    expect(getMaxSksFromIps(2.49)).toBe(18);
    expect(getMaxSksFromIps(2.0)).toBe(18);
    expect(getMaxSksFromIps(1.99)).toBe(16);
    expect(getMaxSksFromIps(0.0)).toBe(16);
  });

  it('rejects adding a course when projected SKS exceeds the IPS limit', () => {
    const statuses = buildDefaultCourseStatuses(3);
    // IPS 2.20 -> max 18 SKS. Selected: SD234303 (4) + SD234304 (4) + SD234306 (4) + SD234301 (3) = 15 SKS
    const selected = ['SD234303', 'SD234304', 'SD234306', 'SD234301'];
    expect(calculateTotalSks(selected)).toBe(15);

    // Adding 3 SKS (SD234302, Sem 3 Ganjil, prereq SD234201 Lulus) -> 18 SKS (ALLOWED)
    const ok = validateAddCourse(selected, 'SD234302', 2.2, 3, statuses);
    expect(ok.allowed).toBe(true);
    expect(ok.projectedSks).toBe(18);

    // Adding 3 SKS (SD234305) on top of 18 SKS -> 21 > 18 (REJECTED by SKS limit)
    const rejected = validateAddCourse([...selected, 'SD234302'], 'SD234305', 2.2, 3, statuses);
    expect(rejected.allowed).toBe(false);
    expect(rejected.blockType).toBe('sks_limit');
    expect(rejected.maxSks).toBe(18);
    expect(rejected.projectedSks).toBe(21);
    expect(rejected.reason).toContain('melebihi batas maksimal 18 SKS');
  });

  it('locks KRS submit button when total SKS exceeds IPS limit or selection is empty', () => {
    const statuses = buildDefaultCourseStatuses(3);
    const emptyCheck = validateKrsSubmission([], 3.8, 3, statuses);
    expect(emptyCheck.canSubmit).toBe(false);
    expect(emptyCheck.isEmpty).toBe(true);

    const sem3 = ['SD234301', 'SD234302', 'SD234303', 'SD234304', 'SD234305', 'SD234306'];
    const valid = validateKrsSubmission(sem3, 3.6, 3, statuses);
    expect(valid.canSubmit).toBe(true);
    expect(valid.isOverLimit).toBe(false);

    const locked = validateKrsSubmission(sem3, 2.75, 3, statuses);
    expect(locked.canSubmit).toBe(false);
    expect(locked.isOverLimit).toBe(true);
    expect(locked.overBySks).toBe(1);
  });
});

describe('Semester Parity Rules (Ganjil/Genap & Acceleration)', () => {
  it('blocks Genap courses when active semester is Ganjil (Sem 3) and allows Ganjil acceleration (Sem 7)', () => {
    const statuses = buildDefaultCourseStatuses(3);
    expect(getSemesterParity(3)).toBe('Ganjil');
    expect(getSemesterParity(4)).toBe('Genap');

    // Sem 4 (Genap) Data Mining -> BLOCKED in Sem 3 (Ganjil)
    const dm = MASTER_COURSE_MAP['SD234405'];
    const dmElig = evaluateCourseEligibility(dm, 3, statuses);
    expect(dmElig.parityValid).toBe(false);
    expect(dmElig.eligible).toBe(false);
    expect(dmElig.parityMessage).toBe('Hanya tersedia di semester Genap');

    const dmAdd = validateAddCourse([], 'SD234405', 3.8, 3, statuses);
    expect(dmAdd.allowed).toBe(false);
    expect(dmAdd.blockType).toBe('parity');

    // Sem 7 (Ganjil) Metodologi Penelitian Ilmiah (no prereq) -> ALLOWED as acceleration in Sem 3!
    const metlit = MASTER_COURSE_MAP['SD234701'];
    const metlitElig = evaluateCourseEligibility(metlit, 3, statuses);
    expect(metlitElig.parityValid).toBe(true);
    expect(metlitElig.isAcceleration).toBe(true);
    expect(metlitElig.eligible).toBe(true);
  });

  it('blocks Ganjil courses when active semester is Genap (Sem 4) and allows Genap acceleration (Sem 6)', () => {
    const statuses = buildDefaultCourseStatuses(4);

    // Sem 3 (Ganjil) Matematika Diskrit -> BLOCKED in Sem 4 (Genap)
    const md = MASTER_COURSE_MAP['SD234301'];
    const mdElig = evaluateCourseEligibility(md, 4, statuses);
    expect(mdElig.parityValid).toBe(false);
    expect(mdElig.parityMessage).toBe('Hanya tersedia di semester Ganjil');

    // Sem 6 (Genap) Analitika Bisnis (no prereq) -> ALLOWED as acceleration in Sem 4 (Genap)!
    const ab = MASTER_COURSE_MAP['SD234602'];
    const abElig = evaluateCourseEligibility(ab, 4, statuses);
    expect(abElig.parityValid).toBe(true);
    expect(abElig.isAcceleration).toBe(true);
    expect(abElig.eligible).toBe(true);
  });
});

describe('Strict Prerequisite Validation (Lulus / Mengulang / Belum Diambil)', () => {
  it('blocks Matematika Diskrit in Semester 3 when Kalkulus II is Mengulang or Belum Diambil', () => {
    const statuses = buildDefaultCourseStatuses(3);
    const md = MASTER_COURSE_MAP['SD234301'];

    // Default Sem 3 -> Kalkulus II is Lulus -> ALLOWED
    expect(evaluateCourseEligibility(md, 3, statuses).eligible).toBe(true);

    // Set Kalkulus II (SM234201) to Mengulang -> BLOCKED with explicit message!
    const statusesRetake = { ...statuses, SM234201: 'Mengulang' as const };
    const eligRetake = evaluateCourseEligibility(md, 3, statusesRetake);
    expect(eligRetake.eligible).toBe(false);
    expect(eligRetake.prerequisitesValid).toBe(false);
    expect(eligRetake.prerequisiteMessage).toContain('Kalkulus II');
    expect(eligRetake.prerequisiteMessage).toContain('Mengulang');

    const addBlocked = validateAddCourse([], 'SD234301', 3.8, 3, statusesRetake);
    expect(addBlocked.allowed).toBe(false);
    expect(addBlocked.blockType).toBe('prerequisite');

    // If Matematika Diskrit was ALREADY in selectedCourseIds -> Submit KRS is LOCKED!
    const subLocked = validateKrsSubmission(['SD234301'], 3.8, 3, statusesRetake);
    expect(subLocked.canSubmit).toBe(false);
    expect(subLocked.hasRuleViolations).toBe(true);
    expect(subLocked.violations[0].courseId).toBe('SD234301');

    // Set Kalkulus II to Belum Diambil -> also BLOCKED!
    const statusesUnpassed = { ...statuses, SM234201: 'Belum Diambil' as const };
    const eligUnpassed = evaluateCourseEligibility(md, 3, statusesUnpassed);
    expect(eligUnpassed.eligible).toBe(false);
    expect(eligUnpassed.prerequisiteMessage).toContain('Kalkulus II');
  });

  it('blocks upper-semester Ganjil acceleration when prerequisite is not yet Lulus (e.g. Text Mining needs Data Mining)', () => {
    const statuses = buildDefaultCourseStatuses(3);
    // Sem 5 Text Mining (Ganjil) matches parity of Sem 3, but needs Sem 4 Data Mining (Belum Diambil)
    const tm = MASTER_COURSE_MAP['SD234506'];
    const elig = evaluateCourseEligibility(tm, 3, statuses);
    expect(elig.parityValid).toBe(true);
    expect(elig.prerequisitesValid).toBe(false);
    expect(elig.eligible).toBe(false);
    expect(elig.prerequisiteMessage).toContain('Data Mining');
  });
});

describe('Official ITS Curriculum, Read-Only Lecturers & Automatic Schedules', () => {
  it('preserves exact 144 graduation SKS and all 38 official ITS lecturers', () => {
    const total = CORE_CURRICULUM_COURSES.reduce((sum, c) => sum + c.sks, 0);
    expect(total).toBe(TOTAL_GRADUATION_SKS);
    for (let sem = 1; sem <= 8; sem++) {
      const semSks = CORE_CURRICULUM_COURSES.filter(
        (c) => c.recommendedSemester === sem
      ).reduce((sum, c) => sum + c.sks, 0);
      expect(semSks).toBe(SEMESTER_RECOMMENDED_SKS[sem]);
    }
    expect(ELECTIVE_COURSES.length).toBe(11);
    expect(ITS_LECTURERS.length).toBe(38);
    expect(ACADEMIC_YEARS.length).toBe(3);
  });

  it('derives real official lecturers & schedules per academic year without fabricating missing data', () => {
    const mdOffering = getCourseOffering('SD234301', '2026/2027 Gasal');
    expect(mdOffering).not.toBeNull();
    expect(mdOffering!.lecturers.length).toBeGreaterThan(0);
    expect(mdOffering!.schedules[0].room).toBe('F105');

    const bioOffering = getCourseOffering('SB234101', '2026/2027 Gasal');
    expect(bioOffering).toBeNull();
    expect(formatLecturersReadOnly(bioOffering)).toBe('Belum ditentukan');

    const derived = deriveScheduleFromKrs(['SD234301', 'SB234101'], '2026/2027 Gasal');
    expect(derived.blocks.length).toBe(1);
    expect(derived.unscheduledCourses.map((c) => c.id)).toEqual(['SB234101']);
  });

  it('automatically detects real ITS schedule conflicts on Monday–Friday', () => {
    const { blocks } = deriveScheduleFromKrs(['SD234304', 'SD234103'], '2026/2027 Gasal');
    const conflicts = detectScheduleConflicts(blocks);
    expect(conflicts.length).toBe(1);
    expect(conflicts[0].day).toBe(1);
    expect(conflicts[0].overlapStart).toBe('09:40');
    expect(conflicts[0].overlapEnd).toBe('11:20');
    expect(conflicts[0].overlapMinutes).toBe(100);
  });

  it('finds guaranteed conflict-free alternative schedules and resolves Praktikum Metode Numerik vs Teori Statistika I', () => {
    const sem2Courses = ['SD234201', 'SD234202', 'SD234203', 'SD234204', 'SD234205'];
    const { blocks } = deriveScheduleFromKrs(sem2Courses, '2025/2026 Genap');
    const initialConflicts = detectScheduleConflicts(blocks);
    expect(initialConflicts.length).toBeGreaterThanOrEqual(1);

    // Pick the conflicting block from the first detected conflict
    const targetBlock = blocks.find((b) => b.id === initialConflicts[0].blockAId)!;
    expect(targetBlock).toBeDefined();

    const alternatives = findConflictFreeAlternatives(targetBlock, blocks, 6);
    expect(alternatives.length).toBeGreaterThanOrEqual(3);

    // Applying the first alternative MUST produce 0 conflicts!
    const chosen = alternatives[0];
    const overrideKey = makeScheduleOverrideKey('2025/2026 Genap', targetBlock.baseBlockId);
    const { blocks: resolvedBlocks } = deriveScheduleFromKrs(sem2Courses, '2025/2026 Genap', {
      [overrideKey]: {
        day: chosen.day,
        startTime: chosen.startTime,
        endTime: chosen.endTime,
        room: chosen.room,
        classLabel: chosen.classLabel,
      },
    });
    expect(detectScheduleConflicts(resolvedBlocks)).toHaveLength(0);
    const moved = resolvedBlocks.find((b) => b.baseBlockId === targetBlock.baseBlockId)!;
    expect(moved.isAlternative).toBe(true);
    expect(moved.day).toBe(chosen.day);
    expect(moved.startTime).toBe(chosen.startTime);
  });
});
