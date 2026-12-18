import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Grid,
  List,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { EmptyStateIllustration } from '../components/Illustrations';
import { LecturerSelect } from '../components/LecturerSelect';
import { Modal } from '../components/Modal';
import { ALL_MASTER_COURSES } from '../data/itsCurriculum';
import { usePlanner } from '../store/plannerStore';
import type { DayOfWeek, PastelColorKey, ScheduleItem } from '../types/planner';
import {
  DAYS_OF_WEEK,
  PASTEL_COLOR_KEYS,
  PASTEL_PALETTE,
  checkCandidateConflicts,
  detectScheduleConflicts,
  getConflictingScheduleIds,
  getDayLabel,
  timeToMinutes,
} from '../utils/academicLogic';

type ViewMode = 'weekly' | 'daily' | 'calendar';

interface ScheduleFormState {
  id?: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  lecturer: string;
  lecturerId?: string;
  room: string;
  classSection: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  color: PastelColorKey;
  semester: number;
  notes: string;
}

const DEFAULT_START_HOUR = 7;
const DEFAULT_END_HOUR = 18;
const HOUR_HEIGHT = 64; // px per hour

export const SchedulePage: React.FC = () => {
  const { state, addSchedule, updateSchedule, deleteSchedule } = usePlanner();

  const [viewMode, setViewMode] = useState<ViewMode>('weekly');
  const [semesterFilter, setSemesterFilter] = useState<number>(state.profile.activeSemester);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(1);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState<ScheduleFormState>({
    courseId: '',
    courseCode: '',
    courseName: '',
    lecturer: '',
    lecturerId: undefined,
    room: '',
    classSection: 'A',
    day: 1,
    startTime: '07:30',
    endTime: '10:00',
    color: 'lavender',
    semester: state.profile.activeSemester,
    notes: '',
  });

  // Sync semester filter when user clicks active semester switcher
  React.useEffect(() => {
    setSemesterFilter(state.profile.activeSemester);
  }, [state.profile.activeSemester]);

  const semesterSchedules = useMemo(
    () =>
      state.schedules
        .filter((s) => s.semester === semesterFilter)
        .sort((a, b) => a.day - b.day || timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
    [state.schedules, semesterFilter]
  );

  const conflicts = useMemo(
    () => detectScheduleConflicts(semesterSchedules),
    [semesterSchedules]
  );
  const conflictIds = useMemo(() => getConflictingScheduleIds(conflicts), [conflicts]);
  const scheduleById = useMemo(
    () => Object.fromEntries(semesterSchedules.map((s) => [s.id, s])),
    [semesterSchedules]
  );

  const availableCourses = useMemo(
    () => [...ALL_MASTER_COURSES, ...state.customCourses],
    [state.customCourses]
  );

  // Real-time conflict preview inside modal
  const liveFormConflicts = useMemo(() => {
    if (!modalOpen) return [];
    return checkCandidateConflicts(
      {
        id: form.id,
        day: form.day,
        startTime: form.startTime,
        endTime: form.endTime,
        semester: form.semester,
      },
      state.schedules
    );
  }, [modalOpen, form.id, form.day, form.startTime, form.endTime, form.semester, state.schedules]);

  const openAddModal = (presetDay?: DayOfWeek) => {
    setFormError('');
    setForm({
      courseId: '',
      courseCode: '',
      courseName: '',
      lecturer: '',
      lecturerId: undefined,
      room: '',
      classSection: 'A',
      day: presetDay ?? selectedDay,
      startTime: '08:00',
      endTime: '10:30',
      color: PASTEL_COLOR_KEYS[semesterSchedules.length % PASTEL_COLOR_KEYS.length],
      semester: semesterFilter,
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (item: ScheduleItem) => {
    setFormError('');
    setForm({
      id: item.id,
      courseId: item.courseId ?? '',
      courseCode: item.courseCode,
      courseName: item.courseName,
      lecturer: item.lecturer,
      lecturerId: item.lecturerId,
      room: item.room,
      classSection: item.classSection,
      day: item.day,
      startTime: item.startTime,
      endTime: item.endTime,
      color: item.color,
      semester: item.semester,
      notes: item.notes ?? '',
    });
    setModalOpen(true);
  };

  const handleSelectMasterCourse = (courseId: string) => {
    const found = availableCourses.find((c) => c.id === courseId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        courseId: found.id,
        courseCode: found.code,
        courseName: found.name,
      }));
    } else {
      setForm((prev) => ({ ...prev, courseId: '' }));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.courseName.trim()) {
      setFormError('Nama mata kuliah wajib diisi.');
      return;
    }
    if (timeToMinutes(form.endTime) <= timeToMinutes(form.startTime)) {
      setFormError('Jam selesai harus lebih besar dari jam mulai.');
      return;
    }

    const payload = {
      courseId: form.courseId || undefined,
      courseCode: form.courseCode.trim() || 'MK',
      courseName: form.courseName.trim(),
      lecturer: form.lecturer.trim(),
      lecturerId: form.lecturerId,
      room: form.room.trim(),
      classSection: form.classSection.trim(),
      day: form.day,
      startTime: form.startTime,
      endTime: form.endTime,
      color: form.color,
      semester: form.semester,
      notes: form.notes.trim() || undefined,
    };

    if (form.id) {
      updateSchedule(form.id, payload);
    } else {
      addSchedule(payload);
    }
    setModalOpen(false);
  };

  // Build calendar cells for current month
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    // Monday-based grid offset (0=Mon..6=Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells: { date: Date | null; dayOfWeek?: DayOfWeek }[] = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ date: null });
    }
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dt = new Date(year, month, d);
      const jsDay = dt.getDay();
      cells.push({
        date: dt,
        dayOfWeek: jsDay >= 1 && jsDay <= 6 ? (jsDay as DayOfWeek) : undefined,
      });
    }
    return cells;
  }, [calendarMonth]);

  const monthTitle = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(calendarMonth);

  const hours = Array.from(
    { length: DEFAULT_END_HOUR - DEFAULT_START_HOUR + 1 },
    (_, i) => DEFAULT_START_HOUR + i
  );

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#CC367D] bg-[#FFE5F0] px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Graf Konflik Otomatis • Multi-View
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] mt-2">
            My Schedule
          </h1>
          <p className="text-sm text-[#6E6887] mt-0.5">
            Kelola jadwal kuliah mingguan, harian, dan kalender dengan deteksi jadwal bentrok otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Semester Filter */}
          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(Number(e.target.value))}
            aria-label="Filter semester jadwal"
            className="px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-bold text-[#433D5E] focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/35"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          {/* View Mode Toggle */}
          <div className="inline-flex rounded-2xl bg-white p-1 border border-[#E4DCF7]">
            {(
              [
                { id: 'weekly', label: 'Weekly', icon: Grid },
                { id: 'daily', label: 'Daily', icon: List },
                { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              const active = viewMode === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#7C5CFA] text-white shadow-xs'
                      : 'text-[#6E6887] hover:text-[#211D33]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {v.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => openAddModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold shadow-sm hover:bg-[#352E52] transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Jadwal
          </button>
        </div>
      </div>

      {/* ==================== AUTOMATIC GRAPH CONFLICT DETECTION PANEL ==================== */}
      {conflicts.length > 0 ? (
        <section className="rounded-3xl bg-[#FFF0F3] border border-[#FFBCD0] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-[#D93860] text-white flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-sm font-extrabold text-[#981B3B]">
                  Deteksi Graf Konflik: {conflicts.length} Bentrok Jadwal Ditemukan!
                </h2>
                <p className="text-xs text-[#A3425B]">
                  Setiap pasangan mata kuliah berikut memiliki irisan interval waktu pada hari yang sama.
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {conflicts.map((c) => {
              const a = scheduleById[c.scheduleAId];
              const b = scheduleById[c.scheduleBId];
              if (!a || !b) return null;
              return (
                <div
                  key={c.id}
                  className="rounded-2xl bg-white/90 border border-[#FFD1DF] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#981B3B] truncate">
                      {a.courseName} ∩ {b.courseName}
                    </p>
                    <p className="text-[11px] text-[#7E4958] mt-0.5">
                      {getDayLabel(c.day)} • Irisan {c.overlapStart}–{c.overlapEnd} (
                      {c.overlapMinutes} menit)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(b)}
                    className="px-3 py-1.5 rounded-xl bg-[#FFE0E8] text-[#B52148] text-[11px] font-bold hover:bg-[#FFD0DC] transition shrink-0 cursor-pointer"
                  >
                    Ubah Jam
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="rounded-2xl bg-[#ECFDF6] border border-[#C6F4E0] px-4 py-3 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-[#157A58]">
            Graf Konflik Bebas Bentrok — Seluruh {semesterSchedules.length} sesi di Semester{' '}
            {semesterFilter} tidak saling tumpang tindih.
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#157A58] shrink-0">
            0 Konflik
          </span>
        </div>
      )}

      {/* ==================== EMPTY STATE ==================== */}
      {semesterSchedules.length === 0 ? (
        <section className="pastel-card rounded-3xl py-14 px-6 flex flex-col items-center text-center">
          <EmptyStateIllustration className="w-32 h-28" />
          <h3 className="font-display text-lg font-bold text-[#211D33] mt-3">
            Belum ada jadwal untuk Semester {semesterFilter}
          </h3>
          <p className="text-xs text-[#787194] mt-1 max-w-md">
            Tambahkan jadwal kelas dari mata kuliah Kurikulum S1 Sains Data ITS. Sistem akan otomatis
            mendeteksi apabila ada jam kuliah yang bentrok.
          </p>
          <button
            type="button"
            onClick={() => openAddModal(1)}
            className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buat Jadwal Pertama
          </button>
        </section>
      ) : viewMode === 'weekly' ? (
        /* ==================== WEEKLY TIMETABLE VIEW ==================== */
        <section className="pastel-card rounded-3xl p-4 sm:p-5 overflow-x-auto">
          <div className="min-w-[820px]">
            {/* Day Column Headers */}
            <div className="grid grid-cols-[64px_repeat(6,minmax(0,1fr))] gap-2 pb-3 border-b border-[#EFEAF8]">
              <div className="text-[11px] font-bold text-[#938DA9] text-center self-end pb-1">
                WIB
              </div>
              {DAYS_OF_WEEK.map((d) => {
                const count = semesterSchedules.filter((s) => s.day === d.value).length;
                return (
                  <div
                    key={d.value}
                    className="rounded-2xl bg-[#F7F4FC] px-3 py-2 flex items-center justify-between"
                  >
                    <span className="text-xs font-extrabold text-[#211D33]">{d.label}</span>
                    <button
                      type="button"
                      onClick={() => openAddModal(d.value)}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#6441EC] hover:bg-[#EDE6FF] transition cursor-pointer"
                      title={`Tambah jadwal hari ${d.label}`}
                    >
                      {count} • +
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Grid Body */}
            <div
              className="grid grid-cols-[64px_repeat(6,minmax(0,1fr))] gap-2 relative mt-2"
              style={{ height: `${hours.length * HOUR_HEIGHT}px` }}
            >
              {/* Time labels */}
              <div className="relative">
                {hours.map((h, i) => (
                  <div
                    key={h}
                    style={{ top: `${i * HOUR_HEIGHT}px` }}
                    className="absolute inset-x-0 text-[11px] font-semibold text-[#938DA9] text-center -translate-y-2"
                  >
                    {String(h).padStart(2, '0')}:00
                  </div>
                ))}
              </div>

              {/* 6 Day Columns */}
              {DAYS_OF_WEEK.map((d) => {
                const dayItems = semesterSchedules.filter((s) => s.day === d.value);
                return (
                  <div
                    key={d.value}
                    className="relative rounded-2xl bg-[#FCFBF9] border border-[#F2EEF9]"
                  >
                    {/* Horizontal hour lines */}
                    {hours.map((h, i) => (
                      <div
                        key={h}
                        style={{ top: `${i * HOUR_HEIGHT}px` }}
                        className="absolute inset-x-0 border-t border-dashed border-[#EEE9F7]"
                      />
                    ))}

                    {/* Schedule Blocks */}
                    {dayItems.map((item) => {
                      const startMin = timeToMinutes(item.startTime);
                      const endMin = timeToMinutes(item.endTime);
                      const topPx = Math.max(
                        0,
                        ((startMin - DEFAULT_START_HOUR * 60) / 60) * HOUR_HEIGHT
                      );
                      const heightPx = Math.max(
                        52,
                        ((endMin - startMin) / 60) * HOUR_HEIGHT
                      );
                      const palette = PASTEL_PALETTE[item.color] ?? PASTEL_PALETTE.lavender;
                      const isConflict = conflictIds.has(item.id);

                      return (
                        <div
                          key={item.id}
                          onClick={() => openEditModal(item)}
                          style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                          className={`absolute left-1.5 right-1.5 rounded-2xl p-2.5 border shadow-xs overflow-hidden cursor-pointer transition hover:z-20 hover:shadow-md flex flex-col justify-between ${
                            isConflict
                              ? 'bg-[#FFF0F3] border-[#E85B80] ring-2 ring-[#E85B80]/35 z-10'
                              : `${palette.bg} ${palette.border}`
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`text-[10px] font-extrabold truncate ${
                                  isConflict ? 'text-[#B52148]' : palette.text
                                }`}
                              >
                                {item.startTime}–{item.endTime}
                              </span>
                              {isConflict && (
                                <AlertTriangle className="w-3.5 h-3.5 text-[#D93860] shrink-0" />
                              )}
                            </div>
                            <p className="text-xs font-extrabold text-[#211D33] leading-tight mt-0.5 line-clamp-2">
                              {item.courseName}
                            </p>
                          </div>

                          <div className="text-[10px] text-[#5B5476] font-medium space-y-0.5">
                            <p className="truncate">
                              {item.room || 'Ruang -'}
                              {item.classSection ? ` • Kls ${item.classSection}` : ''}
                            </p>
                            {heightPx >= 95 && (
                              <p className="truncate opacity-80">
                                {item.lecturer || 'Dosen belum diatur'}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : viewMode === 'daily' ? (
        /* ==================== DAILY VIEW ==================== */
        <section className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {DAYS_OF_WEEK.map((d) => {
              const count = semesterSchedules.filter((s) => s.day === d.value).length;
              const active = selectedDay === d.value;
              return (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setSelectedDay(d.value)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#211D33] text-white shadow-sm'
                      : 'bg-white border border-[#E5DDF7] text-[#524B6C] hover:bg-[#F5F1FF]'
                  }`}
                >
                  <span>{d.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-[#F3EEFF] text-[#6441EC]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {semesterSchedules.filter((s) => s.day === selectedDay).length === 0 ? (
            <div className="pastel-card rounded-3xl py-12 px-6 text-center flex flex-col items-center">
              <EmptyStateIllustration className="w-24 h-20" />
              <p className="text-sm font-bold text-[#211D33] mt-2">
                Tidak ada jadwal di hari {getDayLabel(selectedDay)}
              </p>
              <button
                type="button"
                onClick={() => openAddModal(selectedDay)}
                className="mt-3 px-4 py-2 rounded-xl bg-[#EDE6FF] text-[#5D3FE0] text-xs font-bold hover:bg-[#DFD2FF] transition cursor-pointer"
              >
                + Tambah Jadwal {getDayLabel(selectedDay)}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {semesterSchedules
                .filter((s) => s.day === selectedDay)
                .map((item) => {
                  const palette = PASTEL_PALETTE[item.color] ?? PASTEL_PALETTE.lavender;
                  const isConflict = conflictIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`pastel-card rounded-3xl p-5 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isConflict ? 'border-[#EC5B82] bg-[#FFF2F5]' : palette.border
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`px-4 py-3 rounded-2xl ${palette.bg} text-center min-w-[96px]`}
                        >
                          <p className={`text-sm font-extrabold ${palette.text}`}>
                            {item.startTime}
                          </p>
                          <p className="text-[11px] font-semibold text-[#6E6887]">
                            s/d {item.endTime}
                          </p>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${palette.bgStrong} ${palette.text}`}
                            >
                              {item.courseCode}
                            </span>
                            {item.classSection && (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5F1FF] text-[#524B6C]">
                                Kelas {item.classSection}
                              </span>
                            )}
                            {isConflict && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#D93860] text-white">
                                <AlertTriangle className="w-3 h-3" /> Bentrok Jadwal
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#211D33] mt-1">
                            {item.courseName}
                          </h3>
                          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#5B5476]">
                            <span className="inline-flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-[#7C5CFA]" />
                              {item.lecturer || 'Dosen belum diatur (klik Edit)'}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#EC5FA3]" />
                              {item.room || 'Ruangan belum diatur'}
                            </span>
                          </div>
                          {item.notes && (
                            <p className="mt-2 text-xs text-[#787194] bg-[#FAF7F2] px-3 py-1.5 rounded-xl inline-block">
                              Catatan: {item.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-2.5 rounded-xl bg-[#F4F0FF] text-[#6441EC] hover:bg-[#E7DFFF] transition cursor-pointer"
                          aria-label={`Edit ${item.courseName}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSchedule(item.id)}
                          className="p-2.5 rounded-xl bg-[#FFF0F3] text-[#C82850] hover:bg-[#FFE0E8] transition cursor-pointer"
                          aria-label={`Hapus ${item.courseName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </section>
      ) : (
        /* ==================== CALENDAR VIEW ==================== */
        <section className="pastel-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#211D33] capitalize">
              {monthTitle}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                  )
                }
                className="p-2 rounded-xl bg-[#F5F1FF] text-[#524B6C] hover:bg-[#E8DFFF] transition cursor-pointer"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                }}
                className="px-3 py-1.5 rounded-xl bg-[#F5F1FF] text-xs font-bold text-[#6441EC] hover:bg-[#E8DFFF] transition cursor-pointer"
              >
                Bulan Ini
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                  )
                }
                className="p-2 rounded-xl bg-[#F5F1FF] text-[#524B6C] hover:bg-[#E8DFFF] transition cursor-pointer"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-[#787194] mb-2">
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((lbl) => (
              <div key={lbl} className="py-1.5">
                {lbl}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.date) {
                return <div key={`empty-${idx}`} className="min-h-[84px] rounded-2xl bg-[#FAF7F2]/50" />;
              }
              const today = new Date();
              const isToday =
                cell.date.getDate() === today.getDate() &&
                cell.date.getMonth() === today.getMonth() &&
                cell.date.getFullYear() === today.getFullYear();

              const cellSchedules = cell.dayOfWeek
                ? semesterSchedules.filter((s) => s.day === cell.dayOfWeek)
                : [];

              return (
                <div
                  key={cell.date.toISOString()}
                  className={`min-h-[96px] rounded-2xl p-2 border transition flex flex-col gap-1 ${
                    isToday
                      ? 'bg-[#F5F1FF] border-[#9E85FF]'
                      : 'bg-white border-[#EFEAF8] hover:border-[#DCD1F8]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-extrabold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday ? 'bg-[#7C5CFA] text-white' : 'text-[#433D5E]'
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>
                    {cellSchedules.length > 0 && (
                      <span className="text-[9px] font-bold text-[#8E87A8]">
                        {cellSchedules.length} kls
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 overflow-hidden">
                    {cellSchedules.slice(0, 3).map((item) => {
                      const pal = PASTEL_PALETTE[item.color] ?? PASTEL_PALETTE.lavender;
                      const isConf = conflictIds.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openEditModal(item)}
                          className={`w-full text-left px-1.5 py-0.5 rounded-lg text-[10px] font-bold truncate cursor-pointer ${
                            isConf
                              ? 'bg-[#FFE0E8] text-[#B52148]'
                              : `${pal.bg} ${pal.text}`
                          }`}
                          title={`${item.startTime} ${item.courseName}`}
                        >
                          {item.startTime} {item.courseName}
                        </button>
                      );
                    })}
                    {cellSchedules.length > 3 && (
                      <p className="text-[9px] font-bold text-[#787194] pl-1">
                        +{cellSchedules.length - 3} lainnya
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== ADD / EDIT SCHEDULE MODAL ==================== */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Jadwal Kuliah' : 'Tambah Jadwal Kuliah'}
        subtitle="Pilih mata kuliah ITS atau input manual, lalu atur dosen, kelas, ruangan, dan warna."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-2xl bg-[#FFF0F3] border border-[#FFC0D2] px-4 py-2.5 text-xs font-semibold text-[#B52148]">
              {formError}
            </div>
          )}

          {liveFormConflicts.length > 0 && (
            <div className="rounded-2xl bg-[#FFF4E8] border border-[#FFCE9E] px-4 py-3 text-xs text-[#9C470B] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#E67422] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Peringatan Bentrok Jadwal Terdeteksi!</p>
                <p className="mt-0.5">
                  Slot waktu ini beririsan dengan:{' '}
                  {liveFormConflicts
                    .map((c) => `${c.courseName} (${c.startTime}–${c.endTime})`)
                    .join(', ')}
                  . Anda tetap bisa menyimpan atau mengubah jam agar bebas bentrok.
                </p>
              </div>
            </div>
          )}

          {/* Pick from ITS Master Curriculum */}
          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Ambil dari Kurikulum Resmi S1 Sains Data ITS (Opsional)
            </label>
            <select
              value={form.courseId}
              onChange={(e) => handleSelectMasterCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm text-[#211D33] focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            >
              <option value="">-- Input manual atau pilih mata kuliah ITS --</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <optgroup key={sem} label={`Semester ${sem}`}>
                  {availableCourses
                    .filter((c) => c.recommendedSemester === sem && !c.isElectiveSlot)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name} ({c.sks} SKS)
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Nama Mata Kuliah *
              </label>
              <input
                type="text"
                required
                value={form.courseName}
                onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                placeholder="Contoh: Matematika Diskrit"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Kode MK
              </label>
              <input
                type="text"
                value={form.courseCode}
                onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                placeholder="SD234301"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
          </div>

          <LecturerSelect
            lecturerId={form.lecturerId}
            lecturerName={form.lecturer}
            onChange={({ lecturerId, lecturerName }) =>
              setForm((prev) => ({ ...prev, lecturerId, lecturer: lecturerName }))
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Hari *</label>
              <select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: Number(e.target.value) as DayOfWeek })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Jam Mulai *
              </label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Jam Selesai *
              </label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Ruangan</label>
              <input
                type="text"
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                placeholder="S-101 / Lab Komputasi"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Kelas</label>
              <input
                type="text"
                value={form.classSection}
                onChange={(e) => setForm({ ...form, classSection: e.target.value })}
                placeholder="A / B / C"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Semester</label>
              <select
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Color Palette Picker */}
          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-2">
              Warna Kartu Mata Kuliah
            </label>
            <div className="flex flex-wrap gap-2">
              {PASTEL_COLOR_KEYS.map((key) => {
                const pal = PASTEL_PALETTE[key];
                const selected = form.color === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm({ ...form, color: key })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      pal.bg
                    } ${pal.text} ${
                      selected ? 'ring-2 ring-[#211D33] border-[#211D33]' : pal.border
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${pal.dot}`} />
                    {pal.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Contoh: Bawa laptop untuk praktikum R/Python"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EFEAF9]">
            {form.id ? (
              <button
                type="button"
                onClick={() => {
                  deleteSchedule(form.id!);
                  setModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#FFF0F3] text-[#C82850] text-xs font-bold hover:bg-[#FFE0E8] transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            ) : (
              <span className="text-[11px] text-[#787194] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Tersimpan otomatis
              </span>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#F4F0FA] text-[#524B6C] text-xs font-bold hover:bg-[#E9E2F6] transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold shadow-sm hover:bg-[#6441EC] transition cursor-pointer"
              >
                {form.id ? 'Simpan Perubahan' : 'Tambahkan Jadwal'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
