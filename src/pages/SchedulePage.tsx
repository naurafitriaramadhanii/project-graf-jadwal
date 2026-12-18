import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Edit3,
  LayoutGrid,
  List,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { EmptyScheduleIllustration } from '../components/Illustrations';
import { getCourseOffering } from '../data/courseOfferings';
import { usePlanner } from '../store/plannerStore';
import type {
  DayOfWeek,
  MasterCourse,
  NavPage,
  RecommendedScheduleSlot,
} from '../types/planner';
import {
  LECTURER_TBA_LABEL,
  WEEKDAYS,
  findRecommendedSlotsForCourse,
  formatLecturersReadOnly,
  getDayLabel,
  makeCustomScheduleKey,
  minutesToTime,
  timeToMinutes,
  validateCustomScheduleCandidate,
} from '../utils/academicLogic';

interface SchedulePageProps {
  onNavigate: (page: NavPage) => void;
}

export const SchedulePage: React.FC<SchedulePageProps> = ({ onNavigate }) => {
  const {
    state,
    scheduleBlocks,
    departmentBlocks,
    customBlocks,
    flexibleCourses,
    unscheduledCourses,
    customConflicts,
    saveCustomCourseSchedule,
    removeCustomCourseSchedule,
  } = usePlanner();

  const [viewMode, setViewMode] = useState<'week' | 'timeline'>('week');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(1);

  const [editingCourse, setEditingCourse] = useState<MasterCourse | null>(null);
  const [modalTab, setModalTab] = useState<'recommended' | 'manual'>('recommended');
  const [manualDay, setManualDay] = useState<DayOfWeek>(1);
  const [manualStart, setManualStart] = useState('10:00');
  const [manualEnd, setManualEnd] = useState('12:30');
  const [manualRoom, setManualRoom] = useState('TW1-1001');
  const [manualClassLabel, setManualClassLabel] = useState('Kelas A');
  const [manualError, setManualError] = useState<string | null>(null);

  const dayBlocks = useMemo(
    () => scheduleBlocks.filter((b) => b.day === selectedDay),
    [scheduleBlocks, selectedDay]
  );

  const customConflictIds = useMemo(
    () => new Set(customConflicts.map((c) => c.customCourseId)),
    [customConflicts]
  );

  const recommendedSlots: RecommendedScheduleSlot[] = useMemo(() => {
    if (!editingCourse) return [];
    return findRecommendedSlotsForCourse(editingCourse, scheduleBlocks, 6);
  }, [editingCourse, scheduleBlocks]);

  const liveManualValidation = useMemo(() => {
    if (!editingCourse || modalTab !== 'manual') return null;
    return validateCustomScheduleCandidate(
      editingCourse.id,
      { day: manualDay, startTime: manualStart, endTime: manualEnd },
      scheduleBlocks
    );
  }, [editingCourse, modalTab, manualDay, manualStart, manualEnd, scheduleBlocks]);

  useEffect(() => {
    if (!editingCourse) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingCourse(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingCourse]);

  const openSchedulePicker = (course: MasterCourse) => {
    const existing =
      state.customSchedules[makeCustomScheduleKey(state.profile.academicYear, course.id)];
    const defaultDuration = course.sks <= 2 ? 100 : course.sks === 3 ? 150 : 180;

    setEditingCourse(course);
    setModalTab('recommended');
    setManualError(null);

    if (existing) {
      setManualDay(existing.day);
      setManualStart(existing.startTime);
      setManualEnd(existing.endTime);
      setManualRoom(existing.room);
      setManualClassLabel(existing.classLabel);
    } else {
      setManualDay(1);
      setManualStart('10:00');
      setManualEnd(minutesToTime(10 * 60 + defaultDuration));
      setManualRoom('TW1-1001');
      setManualClassLabel('Kelas A');
    }
  };

  const handleChooseRecommended = (slot: RecommendedScheduleSlot) => {
    if (!editingCourse) return;
    const res = saveCustomCourseSchedule(editingCourse.id, {
      day: slot.day,
      startTime: slot.startTime,
      endTime: slot.endTime,
      room: slot.room,
      classLabel: slot.classLabel,
    });
    if (res.ok) {
      setEditingCourse(null);
    }
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setManualError(null);

    if (timeToMinutes(manualEnd) <= timeToMinutes(manualStart)) {
      setManualError('Jam selesai harus lebih besar dari jam mulai.');
      return;
    }

    const res = saveCustomCourseSchedule(editingCourse.id, {
      day: manualDay,
      startTime: manualStart,
      endTime: manualEnd,
      room: manualRoom.trim() || 'Ruang MKU',
      classLabel: manualClassLabel.trim() || 'Kelas Pilihan',
    });

    if (!res.ok) {
      setManualError(res.error ?? 'Slot jadwal bentrok dengan jadwal paket departemen.');
      return;
    }
    setEditingCourse(null);
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#181B18] text-[#A2CA56]">
            Paket Resmi Departemen • {state.profile.academicYear}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181B18] mt-2">
            Jadwal Kuliah
          </h1>
          <p className="text-sm text-[#5E685C] mt-0.5">
            Jadwal resmi Departemen Statistika ITS sudah terpaket dan sinkron. Atur jadwal khusus
            untuk mata kuliah MKU / luar departemen di bagian Mata Kuliah Terpilih.
          </p>
        </div>

        {/* Pill Segmented Switcher */}
        <div className="inline-flex rounded-full bg-white p-1 border-2 border-[#DFEAD0] self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('week')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition cursor-pointer ${
              viewMode === 'week'
                ? 'bg-[#181B18] text-white'
                : 'text-[#5E685C] hover:text-[#181B18]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Senin–Jumat
          </button>
          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition cursor-pointer ${
              viewMode === 'timeline'
                ? 'bg-[#181B18] text-white'
                : 'text-[#5E685C] hover:text-[#181B18]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Timeline Harian
          </button>
        </div>
      </div>

      {/* ==================== OFFICIAL PACKAGED DEPARTMENT STATUS BANNER ==================== */}
      <div className="rounded-2xl bg-[#181B18] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#A2CA56] shrink-0 mt-0.5 sm:mt-0" />
          <span className="font-bold leading-snug">
            Paket Jadwal Resmi Departemen Statistika ITS — Sudah Sinkron &amp; Terpaket (
            {departmentBlocks.length} sesi paket resmi
            {customBlocks.length > 0 ? ` + ${customBlocks.length} sesi MK terpilih` : ''})
          </span>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#A2CA56] text-[#181B18] font-extrabold text-[10px] shrink-0 self-start sm:self-auto">
          Paket Resmi Sinkron
        </span>
      </div>

      {/* ==================== WARNING ONLY IF A CUSTOM MKU SLOT NOW CLASHES WITH PACKAGED DEPT ==================== */}
      {customConflicts.length > 0 && (
        <section
          role="alert"
          className="rounded-[24px] bg-[#FFEAEA] border-2 border-[#E84B4B] p-4 space-y-2.5"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#E84B4B] shrink-0" />
            <p className="text-xs font-extrabold text-[#9E1A1A]">
              Jadwal pilihan untuk {customConflicts.length} MK non-departemen beririsan dengan
              jadwal paket departemen. Silakan ubah jam pada bagian Mata Kuliah Terpilih di bawah.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {customConflicts.map((c) => {
              const target = flexibleCourses.find((fc) => fc.id === c.customCourseId);
              return (
                <div
                  key={`${c.customCourseId}-${c.clashesWithCourseName}`}
                  className="rounded-xl bg-white border border-[#F5B5B5] px-3 py-2 text-xs flex items-center gap-3"
                >
                  <span className="font-bold text-[#9E1A1A]">
                    {c.customCourseName} bentrok dengan {c.clashesWithCourseName} (
                    {getDayLabel(c.day)} {c.overlapStart}–{c.overlapEnd})
                  </span>
                  {target && (
                    <button
                      type="button"
                      onClick={() => openSchedulePicker(target)}
                      className="px-3 py-1 rounded-full bg-[#181B18] text-[#A2CA56] text-[10px] font-extrabold cursor-pointer"
                    >
                      Ubah Jadwal
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== MAIN SCHEDULE BODY ==================== */}
      {state.selectedCourseIds.length === 0 ? (
        <section className="flat-card py-14 px-6 flex flex-col items-center text-center">
          <EmptyScheduleIllustration className="w-32 h-26" />
          <h2 className="font-display text-lg font-extrabold text-[#181B18] mt-3">
            Belum ada mata kuliah dipilih di KRS
          </h2>
          <p className="text-xs text-[#6C766A] mt-1 max-w-md">
            Pilih mata kuliah di menu KRS / Pilih Matkul untuk menampilkan paket jadwal resmi
            Departemen Statistika ITS.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('krs')}
            className="mt-5 px-5 py-2.5 rounded-full bg-[#A2CA56] text-[#181B18] text-xs font-extrabold hover:bg-[#93BC46] transition cursor-pointer"
          >
            Pilih Mata Kuliah di KRS
          </button>
        </section>
      ) : scheduleBlocks.length === 0 ? (
        <section className="flat-card py-10 px-6 flex flex-col items-center text-center">
          <EmptyScheduleIllustration className="w-28 h-24" />
          <h2 className="font-display text-lg font-extrabold text-[#181B18] mt-2">
            Belum ada slot jadwal yang terjadwal
          </h2>
          <p className="text-xs text-[#6C766A] mt-1 max-w-md">
            Atur jadwal mata kuliah terpilih Anda (MKU / luar departemen) pada bagian di bawah agar
            tampil di kalender Senin–Jumat.
          </p>
        </section>
      ) : viewMode === 'week' ? (
        /* ==================== MONDAY–FRIDAY 5-COLUMN VIEW ==================== */
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {WEEKDAYS.map((day) => {
            const items = scheduleBlocks.filter((b) => b.day === day.value);

            return (
              <div
                key={day.value}
                className="rounded-[26px] p-4 border-2 border-[#E2ECD3] bg-white flex flex-col gap-3 min-h-[260px]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#EEF5E4]">
                  <h2 className="font-display text-sm font-extrabold text-[#181B18]">
                    {day.label}
                  </h2>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      items.length > 0
                        ? 'bg-[#A2CA56] text-[#181B18]'
                        : 'bg-[#EEF5E4] text-[#7A8478]'
                    }`}
                  >
                    {items.length} sesi
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="flex-1 rounded-2xl bg-[#F7FBF0] flex items-center justify-center p-4 text-center text-[11px] font-semibold text-[#8A9488]">
                    Tidak ada kelas
                  </div>
                ) : (
                  <div className="space-y-3">
                    {items.map((blk) => {
                      const isCustom = blk.source === 'custom';
                      const isPrak = blk.sessionType === 'Praktikum';
                      const hasCustomClash = isCustom && customConflictIds.has(blk.courseId);
                      const courseObj = isCustom
                        ? flexibleCourses.find((fc) => fc.id === blk.courseId)
                        : undefined;

                      return (
                        <article
                          key={blk.id}
                          className={`rounded-[20px] p-3.5 space-y-2 border-2 ${
                            hasCustomClash
                              ? 'bg-[#FFEAEA] border-[#E84B4B] text-[#181B18]'
                              : isCustom
                              ? 'bg-white border-[#A2CA56] text-[#181B18]'
                              : isPrak
                              ? 'bg-[#F3FAE6] border-[#A2CA56] text-[#181B18]'
                              : 'bg-[#181B18] border-[#181B18] text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`text-[10px] font-extrabold inline-flex items-center gap-1 ${
                                hasCustomClash
                                  ? 'text-[#C62828]'
                                  : isCustom || isPrak
                                  ? 'text-[#3F5C14]'
                                  : 'text-[#A2CA56]'
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              {blk.startTime}–{blk.endTime}
                            </span>
                            <span
                              className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                                hasCustomClash
                                  ? 'bg-[#E84B4B] text-white'
                                  : isCustom
                                  ? 'bg-[#A2CA56] text-[#181B18]'
                                  : isPrak
                                  ? 'bg-[#181B18] text-[#A2CA56]'
                                  : 'bg-[#A2CA56] text-[#181B18]'
                              }`}
                            >
                              {hasCustomClash
                                ? 'BENTROK'
                                : isCustom
                                ? blk.classLabel ?? 'Terpilih'
                                : blk.sessionType}
                            </span>
                          </div>

                          <div>
                            <p
                              className={`text-[10px] font-bold ${
                                isCustom || isPrak || hasCustomClash
                                  ? 'text-[#556053]'
                                  : 'text-white/60'
                              }`}
                            >
                              {blk.courseCode} • {blk.sks} SKS
                            </p>
                            <h3 className="font-display text-xs font-extrabold leading-snug mt-0.5">
                              {blk.courseName}
                            </h3>
                          </div>

                          <div
                            className={`space-y-1 pt-2 border-t text-[11px] ${
                              hasCustomClash
                                ? 'border-[#F5B5B5] text-[#6E2626]'
                                : isCustom
                                ? 'border-[#E6EFD8] text-[#3B4739]'
                                : isPrak
                                ? 'border-[#D5E8AE] text-[#3B4739]'
                                : 'border-white/10 text-white/75'
                            }`}
                          >
                            <p className="flex items-center gap-1.5 font-bold">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{blk.room}</span>
                            </p>
                            <p className="flex items-start gap-1.5 leading-snug">
                              <User className="w-3 h-3 shrink-0 mt-0.5" />
                              <span
                                className={
                                  blk.lecturers.length === 0 ? 'italic opacity-80' : undefined
                                }
                              >
                                {blk.lecturers.length > 0
                                  ? blk.lecturers.join('; ')
                                  : LECTURER_TBA_LABEL}
                              </span>
                            </p>
                            {blk.note && (
                              <p className="text-[10px] font-bold opacity-80">{blk.note}</p>
                            )}
                          </div>

                          {isCustom && courseObj && (
                            <div className="flex items-center gap-1.5 pt-1">
                              <button
                                type="button"
                                onClick={() => openSchedulePicker(courseObj)}
                                className="flex-1 py-1.5 px-2.5 rounded-full bg-[#181B18] text-[#A2CA56] text-[10px] font-extrabold hover:bg-[#2C312C] transition cursor-pointer"
                              >
                                Ubah Jadwal
                              </button>
                              <button
                                type="button"
                                onClick={() => removeCustomCourseSchedule(courseObj.id)}
                                className="p-1.5 rounded-full bg-[#F5F9EE] border border-[#DCE8CC] text-[#6C766A] hover:text-[#C62828] transition cursor-pointer"
                                title="Hapus jadwal pilihan"
                                aria-label={`Hapus jadwal ${courseObj.name}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ) : (
        /* ==================== DAILY TIMELINE VIEW ==================== */
        <section className="space-y-4">
          <div className="flat-card-dark p-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {WEEKDAYS.map((day) => {
              const count = scheduleBlocks.filter((b) => b.day === day.value).length;
              const active = selectedDay === day.value;
              return (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => setSelectedDay(day.value)}
                  className={`flex-1 min-w-[92px] py-2.5 px-3 rounded-full text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer ${
                    active
                      ? 'bg-[#A2CA56] text-[#181B18]'
                      : 'bg-white/10 text-white/75 hover:bg-white/15'
                  }`}
                >
                  <span>{day.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active ? 'bg-[#181B18] text-[#A2CA56]' : 'bg-white/15 text-white'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {dayBlocks.length === 0 ? (
            <div className="flat-card py-12 px-6 text-center">
              <CalendarDays className="w-8 h-8 text-[#A2CA56] mx-auto" />
              <p className="text-sm font-extrabold text-[#181B18] mt-2">
                Tidak ada jadwal kuliah pada hari {getDayLabel(selectedDay)}
              </p>
            </div>
          ) : (
            <div className="flat-card p-5 sm:p-6">
              <div className="relative pl-7 space-y-4 before:content-[''] before:absolute before:left-[9px] before:top-5 before:bottom-5 before:w-[2px] before:bg-[#DCE7CA]">
                {dayBlocks.map((blk) => {
                  const isCustom = blk.source === 'custom';
                  const courseObj = isCustom
                    ? flexibleCourses.find((fc) => fc.id === blk.courseId)
                    : undefined;

                  return (
                    <div key={blk.id} className="relative">
                      <span
                        className={`w-4 h-4 rounded-full absolute -left-[26px] top-6 border-2 border-white ${
                          isCustom ? 'bg-[#181B18]' : 'bg-[#A2CA56]'
                        }`}
                      />
                      <div
                        className={`rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isCustom
                            ? 'bg-[#F3FAE6] border-2 border-[#A2CA56] text-[#181B18]'
                            : 'bg-[#181B18] text-white'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-xs font-extrabold ${
                                isCustom ? 'text-[#3F5C14]' : 'text-[#A2CA56]'
                              }`}
                            >
                              {blk.startTime} – {blk.endTime} WIB
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                isCustom
                                  ? 'bg-[#181B18] text-[#A2CA56]'
                                  : 'bg-white/10 text-white'
                              }`}
                            >
                              {blk.courseCode} •{' '}
                              {isCustom ? blk.classLabel ?? 'MK Terpilih' : blk.sessionType}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-extrabold">{blk.courseName}</h3>
                          <div
                            className={`flex flex-wrap gap-4 text-xs ${
                              isCustom ? 'text-[#3B4739]' : 'text-white/75'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 font-semibold">
                              <MapPin className="w-3.5 h-3.5" />
                              Ruang {blk.room}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5" />
                              <span className={blk.lecturers.length === 0 ? 'italic' : undefined}>
                                {blk.lecturers.length > 0
                                  ? blk.lecturers.join('; ')
                                  : LECTURER_TBA_LABEL}
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {isCustom && courseObj && (
                            <button
                              type="button"
                              onClick={() => openSchedulePicker(courseObj)}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#181B18] text-[#A2CA56] text-xs font-extrabold hover:bg-[#2C312C] transition cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Ubah Jadwal
                            </button>
                          )}
                          <div
                            className={`px-4 py-3 rounded-2xl text-center font-extrabold ${
                              isCustom
                                ? 'bg-[#181B18] text-[#A2CA56]'
                                : 'bg-[#A2CA56] text-[#181B18]'
                            }`}
                          >
                            <p className="text-base leading-none">{blk.sks}</p>
                            <p className="text-[10px] uppercase mt-0.5">SKS</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ==================== MATA KULIAH TERPILIH — ATUR JADWAL KHUSUS (MKU / LUAR DEPARTEMEN) ==================== */}
      {flexibleCourses.length > 0 && (
        <section className="flat-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-full bg-[#181B18] text-[#A2CA56] flex items-center justify-center shrink-0">
                <CalendarPlus className="w-5 h-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-extrabold text-[#181B18]">
                    Mata Kuliah Terpilih — Pilih &amp; Atur Jadwal ({flexibleCourses.length} MK)
                  </h2>
                  {unscheduledCourses.length > 0 && (
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFF5DC] text-[#8F6000]">
                      {unscheduledCourses.length} belum diatur
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6C766A] mt-0.5">
                  Khusus MK luar departemen / MKU / non-paket (seperti Kalkulus II, Pancasila,
                  Bahasa Inggris, Teknopreneur). Setiap jadwal yang dipilih otomatis divalidasi agar{' '}
                  <strong>tidak bentrok</strong> dengan jadwal paket Departemen Statistika ITS.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {flexibleCourses.map((course) => {
              const offering = getCourseOffering(course.id, state.profile.academicYear);
              const assigned =
                state.customSchedules[
                  makeCustomScheduleKey(state.profile.academicYear, course.id)
                ];
              const lecturerText = formatLecturersReadOnly(offering);

              return (
                <article
                  key={course.id}
                  className={`rounded-2xl p-4 border-2 flex flex-col justify-between gap-3.5 transition ${
                    assigned
                      ? 'bg-[#F3FAE6] border-[#A2CA56]'
                      : 'bg-[#F7FBF0] border-[#E2ECD3]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#181B18] text-white">
                          {course.code}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#A2CA56] text-[#181B18]">
                          {course.sks} SKS
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          assigned
                            ? 'bg-[#181B18] text-[#A2CA56]'
                            : 'bg-white text-[#7A8478]'
                        }`}
                      >
                        {assigned ? assigned.classLabel : 'Belum diatur'}
                      </span>
                    </div>

                    <h3 className="font-display text-sm font-extrabold text-[#181B18] leading-snug">
                      {course.name}
                    </h3>

                    <div className="space-y-1 text-[11px]">
                      <p className="flex items-start gap-1.5 text-[#5E685C]">
                        <User className="w-3.5 h-3.5 text-[#557420] shrink-0 mt-0.5" />
                        <span
                          className={
                            lecturerText === LECTURER_TBA_LABEL
                              ? 'italic font-medium text-[#7A8478]'
                              : 'font-bold text-[#181B18]'
                          }
                        >
                          {lecturerText}
                        </span>
                      </p>

                      {assigned ? (
                        <p className="flex items-center gap-1.5 font-bold text-[#3F5C14]">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {getDayLabel(assigned.day)}, {assigned.startTime}–{assigned.endTime} •{' '}
                            {assigned.room}
                          </span>
                        </p>
                      ) : (
                        <p className="flex items-center gap-1.5 italic text-[#8A9488]">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>Jadwal belum dipilih</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openSchedulePicker(course)}
                      className={`flex-1 py-2 px-3 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        assigned
                          ? 'bg-[#181B18] text-[#A2CA56] hover:bg-[#2C312C]'
                          : 'bg-[#A2CA56] text-[#181B18] hover:bg-[#93BC46]'
                      }`}
                    >
                      {assigned ? (
                        <>
                          <Edit3 className="w-3.5 h-3.5" />
                          Ubah Jadwal
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-3.5 h-3.5" />
                          Pilih / Atur Jadwal
                        </>
                      )}
                    </button>

                    {assigned && (
                      <button
                        type="button"
                        onClick={() => removeCustomCourseSchedule(course.id)}
                        className="p-2 rounded-full bg-white border border-[#DCE8CC] text-[#6C766A] hover:text-[#C62828] hover:border-[#F5B5B5] transition cursor-pointer"
                        title="Hapus jadwal pilihan"
                        aria-label={`Hapus jadwal ${course.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== MODAL: PILIH / ATUR JADWAL MATA KULIAH TERPILIH ==================== */}
      {editingCourse && (
        <div
          className="fixed inset-0 z-50 bg-[#181B18]/55 backdrop-blur-xs flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditingCourse(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`Atur Jadwal ${editingCourse.name}`}
        >
          <div className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-[28px] bg-[#EEF5E4] border-2 border-[#181B18] overflow-hidden shadow-2xl">
            {/* Modal Dark Charcoal Header */}
            <div className="bg-[#181B18] text-white px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#A2CA56] text-[#181B18]">
                  <Sparkles className="w-3 h-3" />
                  Validasi Bebas Bentrok dengan Paket Departemen
                </span>
                <h2 className="font-display text-lg font-extrabold mt-2">
                  Atur Jadwal: {editingCourse.name}
                </h2>
                <p className="text-xs text-white/70 mt-0.5">
                  {editingCourse.code} • {editingCourse.sks} SKS • {LECTURER_TBA_LABEL}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="p-2 rounded-full bg-white/10 text-white/80 hover:bg-white/20 transition cursor-pointer"
                aria-label="Tutup dialog pengaturan jadwal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="px-6 pt-4">
              <div className="inline-flex w-full rounded-full bg-white p-1 border border-[#DCE8CC] text-xs font-extrabold">
                <button
                  type="button"
                  onClick={() => {
                    setModalTab('recommended');
                    setManualError(null);
                  }}
                  className={`flex-1 py-2 rounded-full transition cursor-pointer ${
                    modalTab === 'recommended'
                      ? 'bg-[#181B18] text-white'
                      : 'text-[#5E685C] hover:text-[#181B18]'
                  }`}
                >
                  Pilih Slot Bebas Bentrok ({recommendedSlots.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalTab('manual');
                    setManualError(null);
                  }}
                  className={`flex-1 py-2 rounded-full transition cursor-pointer ${
                    modalTab === 'manual'
                      ? 'bg-[#181B18] text-white'
                      : 'text-[#5E685C] hover:text-[#181B18]'
                  }`}
                >
                  Atur Hari &amp; Jam Manual
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              {modalTab === 'recommended' ? (
                recommendedSlots.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-[#E2ECD3] p-6 text-center text-xs text-[#6C766A]">
                    Tidak ada slot standar kosong pada Senin–Jumat. Gunakan tab{' '}
                    <strong>Atur Hari &amp; Jam Manual</strong> untuk memilih jam khusus.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#5E685C]">
                      Seluruh opsi kelas berikut telah divalidasi dan{' '}
                      <strong className="text-[#181B18]">tidak bentrok</strong> dengan jadwal paket
                      Departemen Statistika ITS Anda:
                    </p>
                    {recommendedSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="rounded-2xl bg-white border-2 border-[#E2ECD3] hover:border-[#A2CA56] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#181B18] text-white">
                              {slot.classLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#E5F1CD] text-[#354E14]">
                              <Check className="w-3 h-3 stroke-[3]" /> Bebas Bentrok
                            </span>
                            <span className="text-[10px] font-bold text-[#6C766A]">
                              {slot.dayLoadCount === 0
                                ? 'Hari kosong'
                                : `${slot.dayLoadCount} sesi lain di hari ini`}
                            </span>
                          </div>
                          <p className="font-display text-sm font-extrabold text-[#181B18]">
                            {getDayLabel(slot.day)}, {slot.startTime}–{slot.endTime} WIB
                          </p>
                          <p className="text-[11px] font-semibold text-[#5E685C] inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#557420]" />
                            Ruang {slot.room}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleChooseRecommended(slot)}
                          className="px-4 py-2.5 rounded-full bg-[#A2CA56] text-[#181B18] text-xs font-extrabold hover:bg-[#93BC46] transition shrink-0 cursor-pointer"
                        >
                          Pilih Jadwal Ini
                        </button>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <form onSubmit={handleSaveManual} className="space-y-4">
                  {(manualError || (liveManualValidation && !liveManualValidation.valid)) && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-[#FFEAEA] border border-[#E84B4B] px-4 py-3 flex items-start gap-2.5 text-xs font-bold text-[#9E1A1A]"
                    >
                      <AlertTriangle className="w-4 h-4 text-[#E84B4B] shrink-0 mt-0.5" />
                      <span>{manualError ?? liveManualValidation?.reason}</span>
                    </div>
                  )}

                  {liveManualValidation?.valid && (
                    <div className="rounded-2xl bg-[#E5F1CD] border border-[#A2CA56] px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-[#354E14]">
                      <Check className="w-4 h-4 stroke-[3] shrink-0" />
                      <span>Slot valid — bebas bentrok dengan jadwal paket departemen!</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#4B534A] mb-1.5">Hari</label>
                      <select
                        value={manualDay}
                        onChange={(e) => {
                          setManualDay(Number(e.target.value) as DayOfWeek);
                          setManualError(null);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE8CC] text-sm font-bold text-[#181B18] focus:outline-none focus:border-[#A2CA56]"
                      >
                        {WEEKDAYS.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4B534A] mb-1.5">
                        Jam Mulai
                      </label>
                      <input
                        type="time"
                        required
                        value={manualStart}
                        onChange={(e) => {
                          setManualStart(e.target.value);
                          setManualError(null);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE8CC] text-sm font-bold text-[#181B18] focus:outline-none focus:border-[#A2CA56]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4B534A] mb-1.5">
                        Jam Selesai
                      </label>
                      <input
                        type="time"
                        required
                        value={manualEnd}
                        onChange={(e) => {
                          setManualEnd(e.target.value);
                          setManualError(null);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE8CC] text-sm font-bold text-[#181B18] focus:outline-none focus:border-[#A2CA56]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#4B534A] mb-1.5">
                        Kelas / Label
                      </label>
                      <input
                        type="text"
                        value={manualClassLabel}
                        onChange={(e) => setManualClassLabel(e.target.value)}
                        placeholder="Contoh: Kelas A / MKU-12"
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE8CC] text-sm font-bold text-[#181B18] focus:outline-none focus:border-[#A2CA56]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4B534A] mb-1.5">
                        Ruangan
                      </label>
                      <input
                        type="text"
                        value={manualRoom}
                        onChange={(e) => setManualRoom(e.target.value)}
                        placeholder="Contoh: TW1-1001 / U-104"
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE8CC] text-sm font-bold text-[#181B18] focus:outline-none focus:border-[#A2CA56]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-[#DCE8CC]">
                    <button
                      type="button"
                      onClick={() => setEditingCourse(null)}
                      className="px-4 py-2.5 rounded-full bg-white border border-[#DCE8CC] text-[#4B534A] text-xs font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={Boolean(liveManualValidation && !liveManualValidation.valid)}
                      className={`px-5 py-2.5 rounded-full text-xs font-extrabold transition ${
                        liveManualValidation && !liveManualValidation.valid
                          ? 'bg-[#D6DDD0] text-[#7E877B] cursor-not-allowed'
                          : 'bg-[#A2CA56] text-[#181B18] hover:bg-[#93BC46] cursor-pointer'
                      }`}
                    >
                      Simpan Jadwal
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
