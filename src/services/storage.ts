import { CORE_CURRICULUM_COURSES } from '../data/itsCurriculum';
import { createInitialSampleState } from '../data/sampleData';
import type { PersonalPlannerState } from '../types/planner';

export const STORAGE_KEY = 'sada_its_academic_planner_v1';

/**
 * StorageAdapter interface makes swapping localStorage for a cloud backend
 * (e.g., Supabase / Firebase / REST API) trivial in future iterations.
 */
export interface StorageAdapter {
  load(): PersonalPlannerState;
  save(state: PersonalPlannerState): void;
  clear(): void;
}

function hydrateState(parsed: Partial<PersonalPlannerState>): PersonalPlannerState {
  const fallback = createInitialSampleState();
  const mergedCourseRecords = { ...fallback.courseRecords };

  // Keep user records intact; ensure any newly added master courses have defaults
  if (parsed.courseRecords && typeof parsed.courseRecords === 'object') {
    for (const course of CORE_CURRICULUM_COURSES) {
      if (parsed.courseRecords[course.id]) {
        mergedCourseRecords[course.id] = parsed.courseRecords[course.id];
      } else {
        mergedCourseRecords[course.id] = {
          courseId: course.id,
          status: 'Not Taken',
          progress: 0,
          takenSemester: course.recommendedSemester,
        };
      }
    }
    // Preserve elective / custom course records as well
    for (const [key, val] of Object.entries(parsed.courseRecords)) {
      if (!mergedCourseRecords[key] && val) {
        mergedCourseRecords[key] = val;
      }
    }
  }

  return {
    version: 1,
    profile: {
      ...fallback.profile,
      ...(parsed.profile ?? {}),
      activeSemester: Math.min(
        8,
        Math.max(1, Number(parsed.profile?.activeSemester ?? fallback.profile.activeSemester))
      ),
    },
    courseRecords: mergedCourseRecords,
    schedules: Array.isArray(parsed.schedules) ? parsed.schedules : fallback.schedules,
    assignments: Array.isArray(parsed.assignments) ? parsed.assignments : fallback.assignments,
    studySessions: Array.isArray(parsed.studySessions)
      ? parsed.studySessions
      : fallback.studySessions,
    nextSemesterPlan: Array.isArray(parsed.nextSemesterPlan)
      ? parsed.nextSemesterPlan
      : fallback.nextSemesterPlan,
    personalAchievements: Array.isArray(parsed.personalAchievements)
      ? parsed.personalAchievements
      : fallback.personalAchievements,
    customCourses: Array.isArray(parsed.customCourses) ? parsed.customCourses : [],
    lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
  };
}

export const localPlannerStorage: StorageAdapter = {
  load(): PersonalPlannerState {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialSampleState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createInitialSampleState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<PersonalPlannerState>;
      return hydrateState(parsed);
    } catch {
      return createInitialSampleState();
    }
  },

  save(state: PersonalPlannerState): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, lastUpdated: new Date().toISOString() })
      );
    } catch {
      // Storage quota or private mode fallback
    }
  },

  clear(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // noop
    }
  },
};

export function validateImportedJson(rawJson: string): {
  ok: true;
  state: PersonalPlannerState;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<PersonalPlannerState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      return {
        ok: false,
        error: 'Format JSON tidak valid: objek profile tidak ditemukan.',
      };
    }
    return { ok: true, state: hydrateState(parsed) };
  } catch {
    return {
      ok: false,
      error: 'File JSON tidak dapat dibaca. Pastikan berkas berasal dari fitur ekspor SaDa Plan.',
    };
  }
}
