import { describe, expect, it } from 'vitest';
import {
  AGAMA_OPTIONS,
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
  SEMESTER_RECOMMENDED_SKS,
  TOTAL_GRADUATION_SKS,
} from '../data/itsCurriculum';
import { ITS_LECTURERS } from '../data/itsLecturers';
import { createInitialSampleState } from '../data/sampleData';
import { validateImportedJson } from '../services/storage';
import type { ScheduleItem } from '../types/planner';
import {
  checkCandidateConflicts,
  checkPrerequisites,
  computeAcademicStats,
  computeSemesterSummaries,
  computeStudyStreak,
  detectScheduleConflicts,
  getPrerequisiteGraphData,
} from './academicLogic';

describe('Official ITS S1 Sains Data 2023-2028 Curriculum Master Data', () => {
  it('sums to exactly 144 graduation SKS across Semesters 1-8', () => {
    const total = CORE_CURRICULUM_COURSES.reduce((sum, c) => sum + c.sks, 0);
    expect(total).toBe(TOTAL_GRADUATION_SKS);
    expect(total).toBe(144);
  });

  it('matches official SKS distribution for every semester 1 to 8', () => {
    for (let sem = 1; sem <= 8; sem++) {
      const semSks = CORE_CURRICULUM_COURSES.filter(
        (c) => c.recommendedSemester === sem
      ).reduce((sum, c) => sum + c.sks, 0);
      expect(semSks).toBe(SEMESTER_RECOMMENDED_SKS[sem]);
    }
  });

  it('includes both official elective tracks and all 6 Agama options', () => {
    const biTrack = ELECTIVE_COURSES.filter(
      (c) => c.track === 'Business Intelligence & Data Analyst'
    );
    const dsTrack = ELECTIVE_COURSES.filter((c) => c.track === 'Data Scientist');
    expect(biTrack.length).toBe(6);
    expect(dsTrack.length).toBe(5);
    expect(AGAMA_OPTIONS.length).toBe(6);
  });

  it('has valid acyclic prerequisite edges pointing to earlier semesters', () => {
    const { edges } = getPrerequisiteGraphData();
    expect(edges.length).toBeGreaterThanOrEqual(18);
    for (const edge of edges) {
      const fromCourse = MASTER_COURSE_MAP[edge.from];
      const toCourse = MASTER_COURSE_MAP[edge.to];
      expect(fromCourse).toBeDefined();
      expect(toCourse).toBeDefined();
      expect(fromCourse.recommendedSemester).toBeLessThan(toCourse.recommendedSemester);
    }
  });
});

describe('Official ITS Lecturer Directory & No-Fabrication Policy', () => {
  it('contains all 38 official Departemen Statistika ITS lecturers with official URLs', () => {
    expect(ITS_LECTURERS.length).toBe(38);
    for (const lect of ITS_LECTURERS) {
      expect(lect.profileUrl.startsWith('https://www.its.ac.id/statistika/dosen-staff/daftar-dosen/')).toBe(
        true
      );
    }
  });

  it('never fabricates lecturer assignments in initial sample schedules or courses', () => {
    const sample = createInitialSampleState(new Date('2026-12-18T12:00:00'));
    for (const sch of sample.schedules) {
      expect(sch.lecturer).toBe('');
      expect(sch.lecturerId).toBeUndefined();
    }
    for (const rec of Object.values(sample.courseRecords)) {
      expect(rec.lecturerId).toBeUndefined();
      expect(rec.customLecturer).toBeUndefined();
    }
  });
});

describe('Interval Graph Schedule Conflict Detection', () => {
  const baseSchedule = (overrides: Partial<ScheduleItem>): ScheduleItem => ({
    id: 'id-1',
    courseCode: 'SD234301',
    courseName: 'Matematika Diskrit',
    lecturer: '',
    room: 'S-101',
    classSection: 'A',
    day: 1,
    startTime: '08:00',
    endTime: '10:00',
    color: 'lavender',
    semester: 3,
    ...overrides,
  });

  it('detects overlapping intervals on the same day accurately', () => {
    const items: ScheduleItem[] = [
      baseSchedule({ id: 'a', startTime: '08:00', endTime: '10:00' }),
      baseSchedule({ id: 'b', startTime: '09:30', endTime: '11:30', courseName: 'Data Warehouse' }),
    ];
    const conflicts = detectScheduleConflicts(items);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].overlapStart).toBe('09:30');
    expect(conflicts[0].overlapEnd).toBe('10:00');
    expect(conflicts[0].overlapMinutes).toBe(30);
  });

  it('does not flag back-to-back touching schedules or different days as conflicts', () => {
    const items: ScheduleItem[] = [
      baseSchedule({ id: 'a', day: 1, startTime: '08:00', endTime: '10:00' }),
      baseSchedule({ id: 'b', day: 1, startTime: '10:00', endTime: '12:00' }),
      baseSchedule({ id: 'c', day: 2, startTime: '08:00', endTime: '10:00' }),
    ];
    expect(detectScheduleConflicts(items)).toHaveLength(0);
  });

  it('checks candidate schedule conflicts before saving', () => {
    const existing: ScheduleItem[] = [
      baseSchedule({ id: 'a', day: 3, startTime: '07:30', endTime: '10:00', semester: 3 }),
    ];
    const found = checkCandidateConflicts(
      { day: 3, startTime: '09:00', endTime: '10:30', semester: 3 },
      existing
    );
    expect(found).toHaveLength(1);
    expect(found[0].id).toBe('a');
  });
});

describe('Prerequisite Tracker, Progress & Streak Engine', () => {
  it('enforces multi-prerequisite rules on Supervised Machine Learning (SD234504)', () => {
    const sample = createInitialSampleState(new Date('2026-12-18T12:00:00'));
    const sml = MASTER_COURSE_MAP['SD234504'];

    // Initially neither SD234306 nor SD234405 is Passed
    const before = checkPrerequisites(sml, sample.courseRecords);
    expect(before.isEligible).toBe(false);
    expect(before.missingIds).toContain('SD234306');
    expect(before.missingIds).toContain('SD234405');

    // Mark both Passed
    sample.courseRecords['SD234306'].status = 'Passed';
    sample.courseRecords['SD234405'].status = 'Passed';
    const after = checkPrerequisites(sml, sample.courseRecords);
    expect(after.isEligible).toBe(true);
    expect(after.missingIds).toHaveLength(0);
  });

  it('computes accurate SKS, semester summaries, and consecutive learning streak', () => {
    const ref = new Date('2026-12-18T12:00:00');
    const sample = createInitialSampleState(ref);
    const stats = computeAcademicStats(sample, ref);
    const summaries = computeSemesterSummaries(sample.courseRecords);

    // Sem 1 (19) + Sem 2 (17) = 36 SKS passed
    expect(stats.completedSks).toBe(36);
    expect(stats.remainingSks).toBe(108);
    expect(stats.inProgressSks).toBe(21); // Sem 3
    expect(summaries[0].completionPercent).toBe(100);
    expect(summaries[1].completionPercent).toBe(100);
    expect(computeStudyStreak(sample.studySessions, ref)).toBe(5);
  });

  it('validates JSON backup round-trip cleanly', () => {
    const sample = createInitialSampleState(new Date('2026-12-18T12:00:00'));
    const ok = validateImportedJson(JSON.stringify(sample));
    expect(ok.ok).toBe(true);

    const bad = validateImportedJson('{invalid');
    expect(bad.ok).toBe(false);
  });
});
