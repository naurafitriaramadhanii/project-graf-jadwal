import { ACADEMIC_YEARS } from '../data/courseOfferings';
import { MASTER_COURSE_MAP } from '../data/itsCurriculum';
import type {
  AcademicYearId,
  CourseCompletionStatus,
  KrsPlannerState,
} from '../types/planner';
import {
  SELECTABLE_KRS_COURSES,
  buildDefaultCourseStatuses,
  clampIps,
} from '../utils/academicLogic';

export const STORAGE_KEY = 'sada_its_krs_planner_v2';

const VALID_ACADEMIC_YEARS = new Set<string>(ACADEMIC_YEARS.map((y) => y.id));
const VALID_STATUSES = new Set<CourseCompletionStatus>([
  'Lulus',
  'Mengulang',
  'Belum Diambil',
]);

/**
 * Default initial state: Semester 3 (Ganjil) S1 Sains Data ITS (2026/2027 Gasal)
 * - Prior Semester 1 & 2 courses default to 'Lulus' (editable in Simulasi Riwayat Kelulusan)
 * - Official Semester 3 courses pre-selected (21 SKS <= 24 SKS for IPS 3.65)
 */
export function createDefaultState(): KrsPlannerState {
  const defaultSelected = [
    'SD234301', // Matematika Diskrit (3) — Prasyarat: Kalkulus II
    'SD234302', // Teori Statistika II (3) — Prasyarat: Teori Statistika I
    'SD234303', // Data Warehouse (4)
    'SD234304', // Teknik Sampling dan Data Wrangling (4) — Prasyarat: Statistika Dasar
    'SD234305', // Pengantar Struktur Data dan Algoritma (3)
    'SD234306', // Pemodelan Statistika (4) — Prasyarat: Statistika Dasar
  ]; // Total = 21 SKS

  return {
    version: 3,
    profile: {
      name: 'Mahasiswa Sains Data ITS',
      activeSemester: 3,
      previousIps: 3.65,
      academicYear: '2026/2027 Gasal',
    },
    courseStatuses: buildDefaultCourseStatuses(3),
    selectedCourseIds: defaultSelected,
    submittedCourseIds: defaultSelected,
    submittedAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString(),
  };
}

function hydrateState(parsed: Partial<KrsPlannerState>): KrsPlannerState {
  const fallback = createDefaultState();

  const activeSemester = Math.min(
    8,
    Math.max(1, Math.round(Number(parsed.profile?.activeSemester ?? fallback.profile.activeSemester)))
  );

  const rawYear = parsed.profile?.academicYear;
  const academicYear: AcademicYearId =
    rawYear && VALID_ACADEMIC_YEARS.has(rawYear)
      ? (rawYear as AcademicYearId)
      : fallback.profile.academicYear;

  const sanitizeIds = (ids: unknown, fb: string[]): string[] => {
    if (!Array.isArray(ids)) return fb;
    return Array.from(
      new Set(
        ids.filter((id): id is string => typeof id === 'string' && Boolean(MASTER_COURSE_MAP[id]))
      )
    );
  };

  const defaultStatuses = buildDefaultCourseStatuses(activeSemester);
  const mergedStatuses: Record<string, CourseCompletionStatus> = { ...defaultStatuses };
  if (parsed.courseStatuses && typeof parsed.courseStatuses === 'object') {
    for (const c of SELECTABLE_KRS_COURSES) {
      const val = parsed.courseStatuses[c.id];
      if (val && VALID_STATUSES.has(val)) {
        mergedStatuses[c.id] = val;
      }
    }
  }

  return {
    version: 3,
    profile: {
      name:
        typeof parsed.profile?.name === 'string' && parsed.profile.name.trim()
          ? parsed.profile.name
          : fallback.profile.name,
      activeSemester,
      previousIps: clampIps(
        Number(parsed.profile?.previousIps ?? fallback.profile.previousIps)
      ),
      academicYear,
    },
    courseStatuses: mergedStatuses,
    selectedCourseIds: sanitizeIds(parsed.selectedCourseIds, fallback.selectedCourseIds),
    submittedCourseIds: sanitizeIds(parsed.submittedCourseIds, fallback.submittedCourseIds),
    submittedAt: typeof parsed.submittedAt === 'string' ? parsed.submittedAt : null,
    lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
  };
}

export const krsStorage = {
  load(): KrsPlannerState {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createDefaultState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<KrsPlannerState>;
      return hydrateState(parsed);
    } catch {
      return createDefaultState();
    }
  },

  save(state: KrsPlannerState): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, lastUpdated: new Date().toISOString() })
      );
    } catch {
      // Private mode or storage quota fallback
    }
  },
};
