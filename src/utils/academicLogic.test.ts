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
  LECTURER_TBA_LABEL,
  buildDefaultCourseStatuses,
  calculateTotalSks,
  deriveScheduleFromKrs,
  detectCustomScheduleConflicts,
  evaluateCourseEligibility,
  findRecommendedSlotsForCourse,
  formatLecturersReadOnly,
  getMaxSksFromIps,
  getSemesterParity,
  makeCustomScheduleKey,
  validateAddCourse,
  validateCustomScheduleCandidate,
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
    const selected = ['SD234303', 'SD234304', 'SD234306', 'SD234301'];
    expect(calculateTotalSks(selected)).toBe(15);

    const ok = validateAddCourse(selected, 'SD234302', 2.2, 3, statuses);
    expect(ok.allowed).toBe(true);
    expect(ok.projectedSks).toBe(18);

    const rejected = validateAddCourse([...selected, 'SD234302'], 'SD234305', 2.2, 3, statuses);
    expect(rejected.allowed).toBe(false);
    expect(rejected.blockType).toBe('sks_limit');
    expect(rejected.maxSks).toBe(18);
  });

  it('locks KRS submit button when total SKS exceeds IPS limit or selection is empty', () => {
    const statuses = buildDefaultCourseStatuses(3);
    const emptyCheck = validateKrsSubmission([], 3.8, 3, statuses);
    expect(emptyCheck.canSubmit).toBe(false);

    const sem3 = ['SD234301', 'SD234302', 'SD234303', 'SD234304', 'SD234305', 'SD234306'];
    expect(validateKrsSubmission(sem3, 3.6, 3, statuses).canSubmit).toBe(true);

    const locked = validateKrsSubmission(sem3, 2.75, 3, statuses);
    expect(locked.canSubmit).toBe(false);
    expect(locked.isOverLimit).toBe(true);
    expect(locked.overBySks).toBe(1);
  });
});

describe('Semester Parity Rules & Strict Prerequisites', () => {
  it('enforces Ganjil/Genap parity while allowing same-parity acceleration', () => {
    const statuses = buildDefaultCourseStatuses(3);
    expect(getSemesterParity(3)).toBe('Ganjil');
    expect(getSemesterParity(4)).toBe('Genap');

    // Sem 4 (Genap) blocked in Sem 3 (Ganjil)
    const dmElig = evaluateCourseEligibility(MASTER_COURSE_MAP['SD234405'], 3, statuses);
    expect(dmElig.parityValid).toBe(false);
    expect(dmElig.parityMessage).toBe('Hanya tersedia di semester Genap');

    // Sem 7 (Ganjil) allowed as acceleration in Sem 3
    const metlitElig = evaluateCourseEligibility(MASTER_COURSE_MAP['SD234701'], 3, statuses);
    expect(metlitElig.eligible).toBe(true);
    expect(metlitElig.isAcceleration).toBe(true);
  });

  it('blocks Matematika Diskrit in Semester 3 when Kalkulus II is Mengulang or Belum Diambil', () => {
    const statuses = buildDefaultCourseStatuses(3);
    const md = MASTER_COURSE_MAP['SD234301'];
    expect(evaluateCourseEligibility(md, 3, statuses).eligible).toBe(true);

    const retakeStatuses = { ...statuses, SM234201: 'Mengulang' as const };
    const eligRetake = evaluateCourseEligibility(md, 3, retakeStatuses);
    expect(eligRetake.eligible).toBe(false);
    expect(eligRetake.prerequisiteMessage).toContain('Kalkulus II');
    expect(eligRetake.prerequisiteMessage).toContain('Mengulang');

    const subLocked = validateKrsSubmission(['SD234301'], 3.8, 3, retakeStatuses);
    expect(subLocked.canSubmit).toBe(false);
    expect(subLocked.hasRuleViolations).toBe(true);
  });
});

describe('Packaged Department Schedules, Custom MKU Picker & TBA Lecturer Label', () => {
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

  it('displays "Dosen akan diumumkan menyusul" for non-department / MKU courses without listed lecturers', () => {
    const kalkulus2 = getCourseOffering('SM234201', '2025/2026 Genap');
    const pancasila = getCourseOffering('UG234911', '2025/2026 Genap');
    expect(kalkulus2).toBeNull();
    expect(pancasila).toBeNull();
    expect(formatLecturersReadOnly(kalkulus2)).toBe(LECTURER_TBA_LABEL);
    expect(formatLecturersReadOnly(pancasila)).toBe('Dosen akan diumumkan menyusul');
  });

  it('treats official Departemen Statistika ITS courses as a synced conflict-free package', () => {
    // All 5 official Sem 2 Dep. Statistika courses (Visualisasi Data Eksploratori, MBD, Teori Stat I, Metode Numerik, POS)
    const sem2Dept = ['SD234201', 'SD234202', 'SD234203', 'SD234204', 'SD234205'];
    const { departmentBlocks, flexibleCourses, blocks } = deriveScheduleFromKrs(
      sem2Dept,
      '2025/2026 Genap'
    );
    expect(departmentBlocks.length).toBeGreaterThan(0);
    expect(flexibleCourses).toHaveLength(0);
    // Packaged department courses NEVER raise conflict alerts
    expect(detectCustomScheduleConflicts(blocks)).toHaveLength(0);
  });

  it('validates custom MKU/external course schedules strictly against the packaged department timetable', () => {
    // Sem 2 packaged department courses + Kalkulus II (SM234201) + Pancasila (UG234911)
    const selected = ['SD234201', 'SD234202', 'SD234203', 'SD234204', 'SD234205', 'SM234201', 'UG234911'];
    const { blocks, flexibleCourses, unscheduledCourses } = deriveScheduleFromKrs(
      selected,
      '2025/2026 Genap'
    );

    expect(flexibleCourses.map((c) => c.id)).toEqual(['SM234201', 'UG234911']);
    expect(unscheduledCourses.map((c) => c.id)).toEqual(['SM234201', 'UG234911']);

    // Attempting to place Kalkulus II on Senin 10:30-13:00 MUST fail (clashes with Visualisasi Data Eksploratori)
    const clashCheck = validateCustomScheduleCandidate(
      'SM234201',
      { day: 1, startTime: '10:30', endTime: '13:00' },
      blocks
    );
    expect(clashCheck.valid).toBe(false);
    expect(clashCheck.reason).toContain('Visualisasi Data Eksploratori');

    // Recommended slots MUST be guaranteed conflict-free against the packaged department timetable
    const recs = findRecommendedSlotsForCourse(MASTER_COURSE_MAP['SM234201'], blocks, 6);
    expect(recs.length).toBeGreaterThanOrEqual(3);

    const chosen = recs[0];
    const key = makeCustomScheduleKey('2025/2026 Genap', 'SM234201');
    const derivedAfter = deriveScheduleFromKrs(selected, '2025/2026 Genap', {
      [key]: {
        courseId: 'SM234201',
        day: chosen.day,
        startTime: chosen.startTime,
        endTime: chosen.endTime,
        room: chosen.room,
        classLabel: chosen.classLabel,
      },
    });
    expect(derivedAfter.customBlocks).toHaveLength(1);
    expect(derivedAfter.unscheduledCourses.map((c) => c.id)).toEqual(['UG234911']);
    expect(detectCustomScheduleConflicts(derivedAfter.blocks)).toHaveLength(0);
  });
});
