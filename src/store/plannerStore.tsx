import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MASTER_COURSE_MAP } from '../data/itsCurriculum';
import { createDefaultState, krsStorage } from '../services/storage';
import type {
  CourseCompletionStatus,
  CustomCourseSchedule,
  CustomScheduleConflict,
  DerivedScheduleBlock,
  KrsPlannerState,
  MasterCourse,
  SemesterParity,
  StudentProfile,
} from '../types/planner';
import {
  buildDefaultCourseStatuses,
  clampIps,
  deriveScheduleFromKrs,
  detectCustomScheduleConflicts,
  getDayLabel,
  getMaxSksFromIps,
  getSemesterParity,
  makeCustomScheduleKey,
  validateAddCourse,
  validateCustomScheduleCandidate,
  validateKrsSubmission,
} from '../utils/academicLogic';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface PlannerContextValue {
  state: KrsPlannerState;
  maxSks: number;
  activeParity: SemesterParity;
  krsStatus: ReturnType<typeof validateKrsSubmission>;
  scheduleBlocks: DerivedScheduleBlock[];
  departmentBlocks: DerivedScheduleBlock[];
  customBlocks: DerivedScheduleBlock[];
  flexibleCourses: MasterCourse[];
  unscheduledCourses: MasterCourse[];
  customConflicts: CustomScheduleConflict[];
  hasUnsavedKrsChanges: boolean;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Profile / Settings
  updateProfile: (patch: Partial<StudentProfile>) => void;

  // Course Completion Status (Simulasi Kelulusan MK Sebelumnya untuk Validasi Prasyarat)
  setCourseStatus: (courseId: string, status: CourseCompletionStatus) => void;
  resetCourseStatusesForSemester: (semester?: number) => void;

  // Custom Schedule Picker for Selected Non-Department / MKU Courses (validated against packaged dept schedule)
  saveCustomCourseSchedule: (
    courseId: string,
    slot: Omit<CustomCourseSchedule, 'courseId'>
  ) => { ok: boolean; error?: string };
  removeCustomCourseSchedule: (courseId: string) => void;

  // KRS Operations (strict parity + strict prerequisites + strict IPS-based SKS limit)
  toggleCourseSelection: (courseId: string) => { ok: boolean; error?: string };
  removeCourseSelection: (courseId: string) => void;
  clearSelection: () => void;
  submitKrs: () => { ok: boolean; error?: string };
  resetToDefault: () => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

function makeToastId(): string {
  return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
}

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<KrsPlannerState>(() => krsStorage.load());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    krsStorage.save(state);
  }, [state]);

  const pushToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = makeToastId();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const maxSks = useMemo(
    () => getMaxSksFromIps(state.profile.previousIps),
    [state.profile.previousIps]
  );

  const activeParity = useMemo(
    () => getSemesterParity(state.profile.activeSemester),
    [state.profile.activeSemester]
  );

  const krsStatus = useMemo(
    () =>
      validateKrsSubmission(
        state.selectedCourseIds,
        state.profile.previousIps,
        state.profile.activeSemester,
        state.courseStatuses
      ),
    [
      state.selectedCourseIds,
      state.profile.previousIps,
      state.profile.activeSemester,
      state.courseStatuses,
    ]
  );

  const {
    blocks: scheduleBlocks,
    departmentBlocks,
    customBlocks,
    flexibleCourses,
    unscheduledCourses,
  } = useMemo(
    () =>
      deriveScheduleFromKrs(
        state.selectedCourseIds,
        state.profile.academicYear,
        state.customSchedules
      ),
    [state.selectedCourseIds, state.profile.academicYear, state.customSchedules]
  );

  const customConflicts = useMemo(
    () => detectCustomScheduleConflicts(scheduleBlocks),
    [scheduleBlocks]
  );

  const hasUnsavedKrsChanges = useMemo(() => {
    const a = [...state.selectedCourseIds].sort().join(',');
    const b = [...state.submittedCourseIds].sort().join(',');
    return a !== b;
  }, [state.selectedCourseIds, state.submittedCourseIds]);

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => {
      const nextIps =
        patch.previousIps !== undefined ? clampIps(patch.previousIps) : prev.profile.previousIps;
      const nextSem =
        patch.activeSemester !== undefined
          ? Math.min(8, Math.max(1, Math.round(patch.activeSemester)))
          : prev.profile.activeSemester;

      let nextStatuses = prev.courseStatuses;
      if (patch.activeSemester !== undefined && nextSem !== prev.profile.activeSemester) {
        nextStatuses = buildDefaultCourseStatuses(nextSem);
      }

      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
          previousIps: nextIps,
          activeSemester: nextSem,
        },
        courseStatuses: nextStatuses,
      };
    });
  };

  const setCourseStatus = (courseId: string, status: CourseCompletionStatus) => {
    setState((prev) => ({
      ...prev,
      courseStatuses: {
        ...prev.courseStatuses,
        [courseId]: status,
      },
    }));
    pushToast(`Status mata kuliah diubah menjadi "${status}"`, 'info');
  };

  const resetCourseStatusesForSemester = (semester?: number) => {
    const targetSem = semester ?? state.profile.activeSemester;
    setState((prev) => ({
      ...prev,
      courseStatuses: buildDefaultCourseStatuses(targetSem),
    }));
    pushToast(`Riwayat kelulusan disesuaikan untuk Semester ${targetSem}`, 'info');
  };

  const saveCustomCourseSchedule = (
    courseId: string,
    slot: Omit<CustomCourseSchedule, 'courseId'>
  ): { ok: boolean; error?: string } => {
    const check = validateCustomScheduleCandidate(
      courseId,
      { day: slot.day, startTime: slot.startTime, endTime: slot.endTime },
      scheduleBlocks
    );
    if (!check.valid) {
      pushToast(check.reason ?? 'Jadwal bentrok dengan jadwal paket departemen!', 'error');
      return { ok: false, error: check.reason };
    }

    const key = makeCustomScheduleKey(state.profile.academicYear, courseId);
    const courseName = MASTER_COURSE_MAP[courseId]?.name ?? courseId;
    setState((prev) => ({
      ...prev,
      customSchedules: {
        ...prev.customSchedules,
        [key]: { ...slot, courseId },
      },
    }));
    pushToast(
      `Jadwal ${courseName} diatur: ${getDayLabel(slot.day)}, ${slot.startTime}–${slot.endTime} (${slot.room})`,
      'success'
    );
    return { ok: true };
  };

  const removeCustomCourseSchedule = (courseId: string) => {
    const key = makeCustomScheduleKey(state.profile.academicYear, courseId);
    setState((prev) => {
      const next = { ...prev.customSchedules };
      delete next[key];
      return { ...prev, customSchedules: next };
    });
    pushToast('Jadwal pilihan mata kuliah dihapus', 'info');
  };

  const toggleCourseSelection = (courseId: string): { ok: boolean; error?: string } => {
    const alreadySelected = state.selectedCourseIds.includes(courseId);
    if (alreadySelected) {
      setState((prev) => ({
        ...prev,
        selectedCourseIds: prev.selectedCourseIds.filter((id) => id !== courseId),
      }));
      pushToast('Mata kuliah dihapus dari daftar KRS', 'info');
      return { ok: true };
    }

    const check = validateAddCourse(
      state.selectedCourseIds,
      courseId,
      state.profile.previousIps,
      state.profile.activeSemester,
      state.courseStatuses
    );

    if (!check.allowed) {
      pushToast(check.reason ?? 'Mata kuliah tidak memenuhi syarat pengambilan KRS!', 'error');
      return { ok: false, error: check.reason };
    }

    setState((prev) => ({
      ...prev,
      selectedCourseIds: [...prev.selectedCourseIds, courseId],
    }));
    pushToast(`Mata kuliah ditambahkan (${check.projectedSks}/${check.maxSks} SKS)`, 'success');
    return { ok: true };
  };

  const removeCourseSelection = (courseId: string) => {
    setState((prev) => ({
      ...prev,
      selectedCourseIds: prev.selectedCourseIds.filter((id) => id !== courseId),
    }));
    pushToast('Mata kuliah dihapus dari KRS', 'info');
  };

  const clearSelection = () => {
    setState((prev) => ({
      ...prev,
      selectedCourseIds: [],
    }));
    pushToast('Daftar pilihan KRS dikosongkan', 'info');
  };

  const submitKrs = (): { ok: boolean; error?: string } => {
    const check = validateKrsSubmission(
      state.selectedCourseIds,
      state.profile.previousIps,
      state.profile.activeSemester,
      state.courseStatuses
    );
    if (!check.canSubmit) {
      pushToast(check.reason ?? 'KRS tidak valid untuk disubmit', 'error');
      return { ok: false, error: check.reason };
    }

    setState((prev) => ({
      ...prev,
      submittedCourseIds: [...prev.selectedCourseIds],
      submittedAt: new Date().toISOString(),
    }));
    pushToast(
      `KRS berhasil disubmit (${check.totalSks} / ${check.maxSks} SKS)! Jadwal kuliah telah diperbarui.`,
      'success'
    );
    return { ok: true };
  };

  const resetToDefault = () => {
    setState(createDefaultState());
    pushToast('Data berhasil dikembalikan ke pengaturan awal', 'info');
  };

  return (
    <PlannerContext.Provider
      value={{
        state,
        maxSks,
        activeParity,
        krsStatus,
        scheduleBlocks,
        departmentBlocks,
        customBlocks,
        flexibleCourses,
        unscheduledCourses,
        customConflicts,
        hasUnsavedKrsChanges,
        toasts,
        pushToast,
        dismissToast,
        updateProfile,
        setCourseStatus,
        resetCourseStatusesForSemester,
        saveCustomCourseSchedule,
        removeCustomCourseSchedule,
        toggleCourseSelection,
        removeCourseSelection,
        clearSelection,
        submitKrs,
        resetToDefault,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider');
  return ctx;
}
