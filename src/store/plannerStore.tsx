import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createCleanEmptyState, createInitialSampleState } from '../data/sampleData';
import { localPlannerStorage } from '../services/storage';
import type {
  AssignmentItem,
  MasterCourse,
  PersonalAchievement,
  PersonalCourseRecord,
  PersonalPlannerState,
  ScheduleItem,
  StudentProfile,
  StudySessionItem,
} from '../types/planner';
import {
  computeAcademicBadges,
  computeAcademicStats,
  computeSemesterSummaries,
  detectScheduleConflicts,
} from '../utils/academicLogic';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface PlannerContextValue {
  state: PersonalPlannerState;
  stats: ReturnType<typeof computeAcademicStats>;
  semesterSummaries: ReturnType<typeof computeSemesterSummaries>;
  badges: ReturnType<typeof computeAcademicBadges>;
  activeConflicts: ReturnType<typeof detectScheduleConflicts>;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Profile & Semester
  updateProfile: (patch: Partial<StudentProfile>) => void;
  setActiveSemester: (semester: number) => void;

  // Course Records
  updateCourseRecord: (courseId: string, patch: Partial<PersonalCourseRecord>) => void;
  bulkMarkSemesterStatus: (semester: number, status: PersonalCourseRecord['status']) => void;
  addCustomCourse: (course: MasterCourse) => void;
  deleteCustomCourse: (courseId: string) => void;

  // Schedule CRUD
  addSchedule: (item: Omit<ScheduleItem, 'id'>) => void;
  updateSchedule: (id: string, patch: Partial<ScheduleItem>) => void;
  deleteSchedule: (id: string) => void;

  // Assignments CRUD
  addAssignment: (item: Omit<AssignmentItem, 'id'>) => void;
  updateAssignment: (id: string, patch: Partial<AssignmentItem>) => void;
  deleteAssignment: (id: string) => void;

  // Study Sessions CRUD
  addStudySession: (item: Omit<StudySessionItem, 'id'>) => void;
  updateStudySession: (id: string, patch: Partial<StudySessionItem>) => void;
  toggleStudySessionComplete: (id: string) => void;
  deleteStudySession: (id: string) => void;

  // Next Semester Plan
  toggleNextSemesterCourse: (courseId: string) => void;
  setNextSemesterPlan: (courseIds: string[]) => void;

  // Personal Achievements
  addPersonalAchievement: (item: Omit<PersonalAchievement, 'id'>) => void;
  deletePersonalAchievement: (id: string) => void;

  // Storage management
  resetToSampleData: () => void;
  clearPersonalData: () => void;
  replaceAllState: (next: PersonalPlannerState) => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersonalPlannerState>(() => localPlannerStorage.load());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localPlannerStorage.save(state);
  }, [state]);

  const pushToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const setActiveSemester = (semester: number) => {
    const clamped = Math.min(8, Math.max(1, semester));
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, activeSemester: clamped },
    }));
    pushToast(`Beralih ke Semester ${clamped}`, 'info');
  };

  const updateCourseRecord = (courseId: string, patch: Partial<PersonalCourseRecord>) => {
    setState((prev) => {
      const existing = prev.courseRecords[courseId] ?? {
        courseId,
        status: 'Not Taken' as const,
        progress: 0,
      };
      const nextStatus = patch.status ?? existing.status;
      let nextProgress = patch.progress ?? existing.progress;
      if (patch.status === 'Passed' && patch.progress === undefined) {
        nextProgress = 100;
      } else if (patch.status === 'Not Taken' && patch.progress === undefined) {
        nextProgress = 0;
      }

      return {
        ...prev,
        courseRecords: {
          ...prev.courseRecords,
          [courseId]: {
            ...existing,
            ...patch,
            status: nextStatus,
            progress: Math.min(100, Math.max(0, nextProgress)),
          },
        },
      };
    });
  };

  const bulkMarkSemesterStatus = (
    semester: number,
    status: PersonalCourseRecord['status']
  ) => {
    setState((prev) => {
      const updated = { ...prev.courseRecords };
      for (const [id, rec] of Object.entries(updated)) {
        if ((rec.takenSemester ?? 0) === semester) {
          updated[id] = {
            ...rec,
            status,
            progress: status === 'Passed' ? 100 : status === 'Not Taken' ? 0 : Math.max(rec.progress, 25),
          };
        }
      }
      return { ...prev, courseRecords: updated };
    });
    pushToast(`Status mata kuliah Semester ${semester} diperbarui ke ${status}`);
  };

  const addCustomCourse = (course: MasterCourse) => {
    setState((prev) => ({
      ...prev,
      customCourses: [...prev.customCourses, course],
      courseRecords: {
        ...prev.courseRecords,
        [course.id]: {
          courseId: course.id,
          status: 'In Progress',
          progress: 0,
          takenSemester: course.recommendedSemester,
        },
      },
    }));
    pushToast(`Mata kuliah "${course.name}" ditambahkan`);
  };

  const deleteCustomCourse = (courseId: string) => {
    setState((prev) => {
      const nextRecords = { ...prev.courseRecords };
      delete nextRecords[courseId];
      return {
        ...prev,
        customCourses: prev.customCourses.filter((c) => c.id !== courseId),
        courseRecords: nextRecords,
      };
    });
    pushToast('Mata kuliah kustom dihapus', 'info');
  };

  const addSchedule = (item: Omit<ScheduleItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      schedules: [...prev.schedules, { ...item, id: makeId('sch') }],
    }));
    pushToast(`Jadwal "${item.courseName}" ditambahkan`);
  };

  const updateSchedule = (id: string, patch: Partial<ScheduleItem>) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    pushToast('Jadwal berhasil diperbarui');
  };

  const deleteSchedule = (id: string) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== id),
    }));
    pushToast('Jadwal dihapus', 'info');
  };

  const addAssignment = (item: Omit<AssignmentItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      assignments: [
        {
          ...item,
          id: makeId('asg'),
          completedAt: item.status === 'Completed' ? new Date().toISOString() : undefined,
        },
        ...prev.assignments,
      ],
    }));
    pushToast(`Tugas "${item.title}" ditambahkan`);
  };

  const updateAssignment = (id: string, patch: Partial<AssignmentItem>) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id !== id) return a;
        const nextStatus = patch.status ?? a.status;
        return {
          ...a,
          ...patch,
          completedAt:
            nextStatus === 'Completed'
              ? a.completedAt ?? new Date().toISOString()
              : undefined,
        };
      }),
    }));
    pushToast('Tugas berhasil diperbarui');
  };

  const deleteAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));
    pushToast('Tugas dihapus', 'info');
  };

  const addStudySession = (item: Omit<StudySessionItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      studySessions: [
        {
          ...item,
          id: makeId('sty'),
          completedAt: item.completed ? new Date().toISOString() : undefined,
        },
        ...prev.studySessions,
      ],
    }));
    pushToast(`Sesi belajar "${item.title}" dijadwalkan`);
  };

  const updateStudySession = (id: string, patch: Partial<StudySessionItem>) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    pushToast('Sesi belajar diperbarui');
  };

  const toggleStudySessionComplete = (id: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) => {
        if (s.id !== id) return s;
        const completed = !s.completed;
        return {
          ...s,
          completed,
          completedAt: completed ? new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const deleteStudySession = (id: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.filter((s) => s.id !== id),
    }));
    pushToast('Sesi belajar dihapus', 'info');
  };

  const toggleNextSemesterCourse = (courseId: string) => {
    setState((prev) => {
      const exists = prev.nextSemesterPlan.includes(courseId);
      return {
        ...prev,
        nextSemesterPlan: exists
          ? prev.nextSemesterPlan.filter((id) => id !== courseId)
          : [...prev.nextSemesterPlan, courseId],
      };
    });
  };

  const setNextSemesterPlan = (courseIds: string[]) => {
    setState((prev) => ({ ...prev, nextSemesterPlan: courseIds }));
  };

  const addPersonalAchievement = (item: Omit<PersonalAchievement, 'id'>) => {
    setState((prev) => ({
      ...prev,
      personalAchievements: [{ ...item, id: makeId('ach') }, ...prev.personalAchievements],
    }));
    pushToast(`Pencapaian "${item.title}" ditambahkan!`);
  };

  const deletePersonalAchievement = (id: string) => {
    setState((prev) => ({
      ...prev,
      personalAchievements: prev.personalAchievements.filter((a) => a.id !== id),
    }));
    pushToast('Pencapaian dihapus', 'info');
  };

  const resetToSampleData = () => {
    const fresh = createInitialSampleState();
    setState(fresh);
    pushToast('Data sample berhasil dipulihkan', 'info');
  };

  const clearPersonalData = () => {
    const clean = createCleanEmptyState(state.profile.activeSemester);
    setState(clean);
    pushToast('Semua data personal dibersihkan. Siap diisi dari awal!', 'info');
  };

  const replaceAllState = (next: PersonalPlannerState) => {
    setState(next);
    pushToast('Data berhasil diimpor dan tersimpan');
  };

  const stats = useMemo(() => computeAcademicStats(state), [state]);
  const semesterSummaries = useMemo(
    () => computeSemesterSummaries(state.courseRecords),
    [state.courseRecords]
  );
  const badges = useMemo(() => computeAcademicBadges(stats), [stats]);
  const activeConflicts = useMemo(() => {
    const semSchedules = state.schedules.filter(
      (s) => s.semester === state.profile.activeSemester
    );
    return detectScheduleConflicts(semSchedules);
  }, [state.schedules, state.profile.activeSemester]);

  const value: PlannerContextValue = {
    state,
    stats,
    semesterSummaries,
    badges,
    activeConflicts,
    toasts,
    pushToast,
    dismissToast,
    updateProfile,
    setActiveSemester,
    updateCourseRecord,
    bulkMarkSemesterStatus,
    addCustomCourse,
    deleteCustomCourse,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    addAssignment,
    updateAssignment,
    deleteAssignment,
    addStudySession,
    updateStudySession,
    toggleStudySessionComplete,
    deleteStudySession,
    toggleNextSemesterCourse,
    setNextSemesterPlan,
    addPersonalAchievement,
    deletePersonalAchievement,
    resetToSampleData,
    clearPersonalData,
    replaceAllState,
  };

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
};

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) {
    throw new Error('usePlanner must be used inside PlannerProvider');
  }
  return ctx;
}
