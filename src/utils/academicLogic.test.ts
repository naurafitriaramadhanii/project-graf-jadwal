import { describe, expect, it } from 'vitest';
import { ACADEMIC_YEARS, getCourseOffering } from '../data/courseOfferings';
import {
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  SEMESTER_RECOMMENDED_SKS,
  TOTAL_GRADUATION_SKS,
} from '../data/itsCurriculum';
import { ITS_LECTURERS } from '../data/itsLecturers';
import {
  calculateTotalSks,
  deriveScheduleFromKrs,
  detectScheduleConflicts,
  formatLecturersReadOnly,
  getMaxSksFromIps,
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
    // IPS 2.20 -> max 18 SKS. Selected: SD234303 (4) + SD234304 (4) + SD234306 (4) + SD234301 (3) = 15 SKS
    const selected = ['SD234303', 'SD234304', 'SD234306', 'SD234301'];
    expect(calculateTotalSks(selected)).toBe(15);

    // Adding 3 SKS (SD234302) -> 18 SKS (ALLOWED)
    const ok = validateAddCourse(selected, 'SD234302', 2.2);
    expect(ok.allowed).toBe(true);
    expect(ok.projectedSks).toBe(18);

    // Adding 4 SKS (SD234501) -> 19 SKS > 18 SKS (REJECTED)
    const rejected = validateAddCourse(selected, 'SD234501', 2.2);
    expect(rejected.allowed).toBe(false);
    expect(rejected.maxSks).toBe(18);
    expect(rejected.projectedSks).toBe(19);
    expect(rejected.reason).toContain('melebihi batas maksimal 18 SKS');
  });

  it('locks KRS submit button when total SKS exceeds IPS limit or selection is empty', () => {
    const emptyCheck = validateKrsSubmission([], 3.8);
    expect(emptyCheck.canSubmit).toBe(false);
    expect(emptyCheck.isEmpty).toBe(true);

    // 21 SKS selected (Semester 3 core)
    const sem3 = ['SD234301', 'SD234302', 'SD234303', 'SD234304', 'SD234305', 'SD234306'];
    // With IPS 3.60 (24 SKS) -> canSubmit = true
    const valid = validateKrsSubmission(sem3, 3.6);
    expect(valid.canSubmit).toBe(true);
    expect(valid.isOverLimit).toBe(false);

    // With IPS 2.75 (20 SKS) -> 21 > 20 -> LOCKED!
    const locked = validateKrsSubmission(sem3, 2.75);
    expect(locked.canSubmit).toBe(false);
    expect(locked.isOverLimit).toBe(true);
    expect(locked.overBySks).toBe(1);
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
    // SD234301 Matematika Diskrit in 2026/2027 Gasal has official lecturers & schedule
    const mdOffering = getCourseOffering('SD234301', '2026/2027 Gasal');
    expect(mdOffering).not.toBeNull();
    expect(mdOffering!.lecturers.length).toBeGreaterThan(0);
    expect(mdOffering!.schedules[0].room).toBe('F105');

    // SB234101 Biologi is outside Dep. Statistika -> no fabricated lecturer/schedule
    const bioOffering = getCourseOffering('SB234101', '2026/2027 Gasal');
    expect(bioOffering).toBeNull();
    expect(formatLecturersReadOnly(bioOffering)).toBe('Belum ditentukan');

    const derived = deriveScheduleFromKrs(['SD234301', 'SB234101'], '2026/2027 Gasal');
    expect(derived.blocks.length).toBe(1);
    expect(derived.unscheduledCourses.map((c) => c.id)).toEqual(['SB234101']);
  });

  it('automatically detects real ITS schedule conflicts on Monday–Friday', () => {
    // In 2026/2027 Gasal:
    // SD234304 Teknik Sampling & Data Wrangling = Senin 09:40-11:20 (F105)
    // SD234103 Dasar Pemrograman = Senin 09:40-11:20 (LAB T)
    const { blocks } = deriveScheduleFromKrs(['SD234304', 'SD234103'], '2026/2027 Gasal');
    const conflicts = detectScheduleConflicts(blocks);
    expect(conflicts.length).toBe(1);
    expect(conflicts[0].day).toBe(1);
    expect(conflicts[0].overlapStart).toBe('09:40');
    expect(conflicts[0].overlapEnd).toBe('11:20');
    expect(conflicts[0].overlapMinutes).toBe(100);
  });

  it('confirms default Semester 3 package has 0 conflicts in 2026/2027 Gasal', () => {
    const sem3 = ['SD234301', 'SD234302', 'SD234303', 'SD234304', 'SD234305', 'SD234306'];
    const { blocks, unscheduledCourses } = deriveScheduleFromKrs(sem3, '2026/2027 Gasal');
    expect(blocks.length).toBe(10);
    expect(unscheduledCourses.length).toBe(0);
    expect(detectScheduleConflicts(blocks)).toHaveLength(0);
  });
});
