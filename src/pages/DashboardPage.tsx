import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  GraduationCap,
  MapPin,
  Plus,
  Sparkles,
  User,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyStateIllustration, HeroStudyIllustration } from '../components/Illustrations';
import { CORE_CURRICULUM_COURSES } from '../data/itsCurriculum';
import { getLecturerById } from '../data/itsLecturers';
import { usePlanner } from '../store/plannerStore';
import type { DayOfWeek, NavPage } from '../types/planner';
import {
  DAYS_OF_WEEK,
  PASTEL_PALETTE,
  computeWeeklyStudySeries,
  formatIndonesianDate,
  getConflictingScheduleIds,
  getDayLabel,
  getDeadlineUrgency,
  getGreetingByHour,
  timeToMinutes,
} from '../utils/academicLogic';

interface DashboardPageProps {
  onNavigate: (page: NavPage) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { state, stats, badges, activeConflicts, updateAssignment } = usePlanner();

  const jsDay = new Date().getDay(); // 0=Sun..6=Sat
  const defaultDay: DayOfWeek = jsDay >= 1 && jsDay <= 6 ? (jsDay as DayOfWeek) : 1;
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(defaultDay);

  const conflictIds = useMemo(() => getConflictingScheduleIds(activeConflicts), [activeConflicts]);

  const daySchedules = useMemo(() => {
    return state.schedules
      .filter((s) => s.semester === state.profile.activeSemester && s.day === selectedDay)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [state.schedules, state.profile.activeSemester, selectedDay]);

  const upcomingAssignments = useMemo(() => {
    return [...state.assignments]
      .filter((a) => a.status !== 'Completed')
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
      .slice(0, 5);
  }, [state.assignments]);

  const activeSemesterCourses = useMemo(() => {
    return CORE_CURRICULUM_COURSES.filter((c) => {
      const rec = state.courseRecords[c.id];
      const sem = rec?.takenSemester ?? c.recommendedSemester;
      return sem === state.profile.activeSemester;
    });
  }, [state.courseRecords, state.profile.activeSemester]);

  const weeklySeries = useMemo(
    () => computeWeeklyStudySeries(state.studySessions),
    [state.studySessions]
  );

  const weeklyGoalPct = Math.min(
    100,
    Math.round((stats.weeklyStudyHours / Math.max(1, state.profile.weeklyStudyGoalHours)) * 100)
  );

  const greeting = getGreetingByHour();
  const todayLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      {/* ==================== HERO GREETING BANNER ==================== */}
      <section className="soft-gradient-hero rounded-3xl p-6 sm:p-8 border border-[#E7DCFF] shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-xs font-bold text-[#6441EC] shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                Semester {state.profile.activeSemester} • S1 Sains Data ITS
              </span>
              <span className="px-3 py-1 rounded-full bg-white/75 text-xs font-semibold text-[#5A5278]">
                {todayLabel}
              </span>
              {state.profile.targetTrack !== 'Belum Dipilih' && (
                <span className="px-3 py-1 rounded-full bg-[#DCF8EC]/90 text-xs font-bold text-[#157A58]">
                  Track: {state.profile.targetTrack}
                </span>
              )}
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] tracking-tight">
                {greeting}, {state.profile.name}!
              </h1>
              <p className="text-sm text-[#575074] mt-1.5 leading-relaxed">
                {state.profile.motto || 'Atur jadwal kuliah, tugas, dan target belajar S1 Sains Data ITS dengan tenang.'}
                {state.profile.nrp ? (
                  <span className="ml-2 inline-block text-xs font-semibold px-2 py-0.5 rounded-lg bg-white/70 text-[#5B4EA3]">
                    NRP {state.profile.nrp}
                  </span>
                ) : null}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold shadow-sm hover:bg-[#332C4E] transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Kelola Jadwal
              </button>
              <button
                type="button"
                onClick={() => onNavigate('assignments')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/90 text-[#211D33] border border-[#E2D8F9] text-xs font-bold hover:bg-white transition cursor-pointer"
              >
                Lihat Tugas ({upcomingAssignments.length})
              </button>
              <button
                type="button"
                onClick={() => onNavigate('journey')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/70 text-[#5D3FE0] text-xs font-bold hover:bg-white transition cursor-pointer"
              >
                Kurikulum 2023–2028
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center justify-center shrink-0">
            <HeroStudyIllustration className="w-52 h-40" />
          </div>
        </div>
      </section>

      {/* ==================== CONFLICT ALERT BANNER (IF ANY) ==================== */}
      {activeConflicts.length > 0 && (
        <div className="rounded-2xl bg-[#FFF0F3] border border-[#FFC4D4] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFE0E8] text-[#C82850] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#9C1D3D]">
                Terdeteksi {activeConflicts.length} bentrok jadwal di Semester{' '}
                {state.profile.activeSemester}!
              </p>
              <p className="text-xs text-[#A3425B]">
                Sistem graf konflik otomatis menemukan jadwal kuliah yang tumpang tindih.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('schedule')}
            className="px-4 py-2 rounded-xl bg-[#D93860] text-white text-xs font-bold hover:bg-[#BC294E] transition self-start sm:self-auto cursor-pointer"
          >
            Perbaiki Sekarang
          </button>
        </div>
      )}

      {/* ==================== 4 KPI METRIC CARDS ==================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('courses')}
          className="pastel-card pastel-card-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="w-11 h-11 rounded-2xl bg-[#EDE6FF] text-[#6441EC] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F4F0FF] text-[#6441EC]">
              Semester {state.profile.activeSemester}
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#787194]">Mata Kuliah &amp; SKS Aktif</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-[#211D33]">
              {stats.activeSemesterCoursesCount} MK
            </span>
            <span className="text-sm font-bold text-[#6441EC]">{stats.activeSemesterSks} SKS</span>
          </div>
          <p className="mt-2 text-[11px] text-[#787194]">
            {stats.inProgressCoursesCount} sedang ditempuh keseluruhan
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('journey')}
          className="pastel-card pastel-card-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="w-11 h-11 rounded-2xl bg-[#DCF8EC] text-[#157A58] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EBFBF4] text-[#157A58]">
              {stats.completionPercent}% Lulus
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#787194]">Total SKS Diselesaikan</p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold text-[#211D33]">
              {stats.completedSks}
            </span>
            <span className="text-xs font-semibold text-[#787194]">
              / {stats.totalGraduationSks} SKS
            </span>
          </div>
          <div className="mt-2.5 h-2 rounded-full bg-[#EDF2F0] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#25B383] to-[#6EE7B7]"
              style={{ width: `${stats.completionPercent}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('assignments')}
          className="pastel-card pastel-card-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="w-11 h-11 rounded-2xl bg-[#FFE5F0] text-[#CC367D] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFF0F6] text-[#CC367D]">
              {stats.assignmentCompletionRate}% Selesai
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#787194]">Tugas &amp; Deadline</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-[#211D33]">
              {upcomingAssignments.length}
            </span>
            <span className="text-xs font-semibold text-[#787194]">
              aktif • {stats.completedAssignments} tuntas
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[#787194]">
            Pengingat otomatis &le; {state.profile.reminderLeadHours} jam
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('study')}
          className="pastel-card pastel-card-hover rounded-3xl p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="w-11 h-11 rounded-2xl bg-[#FFEAD6] text-[#C85C16] flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFF3E8] text-[#C85C16]">
              {stats.learningStreakDays} Hari Streak
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#787194]">Belajar Minggu Ini</p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold text-[#211D33]">
              {stats.weeklyStudyHours}j
            </span>
            <span className="text-xs font-semibold text-[#787194]">
              / {state.profile.weeklyStudyGoalHours}j target ({weeklyGoalPct}%)
            </span>
          </div>
          <div className="mt-2.5 h-2 rounded-full bg-[#F7EFE8] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F2873D] to-[#FDBA74]"
              style={{ width: `${weeklyGoalPct}%` }}
            />
          </div>
        </button>
      </section>

      {/* ==================== MAIN TWO-COLUMN BENTO GRID ==================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN (7 cols): Today's Schedule + Weekly Learning Stats */}
        <div className="xl:col-span-7 space-y-6">
          {/* Jadwal Kuliah Hari Ini */}
          <section className="pastel-card rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#211D33] flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-[#7C5CFA]" />
                  Jadwal Kuliah {selectedDay === defaultDay && jsDay !== 0 ? 'Hari Ini' : getDayLabel(selectedDay)}
                </h2>
                <p className="text-xs text-[#787194] mt-0.5">
                  Semester {state.profile.activeSemester} • Klik hari lain untuk pratinjau cepat
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="text-xs font-bold text-[#6441EC] hover:underline inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
              >
                Buka My Schedule <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Day pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 mb-4">
              {DAYS_OF_WEEK.map((d) => {
                const count = state.schedules.filter(
                  (s) => s.semester === state.profile.activeSemester && s.day === d.value
                ).length;
                const active = selectedDay === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setSelectedDay(d.value)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#211D33] text-white shadow-xs'
                        : 'bg-[#F7F4FC] text-[#5B5476] hover:bg-[#EEE8FF]'
                    }`}
                  >
                    <span>{d.label}</span>
                    {count > 0 && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                          active ? 'bg-white/20 text-white' : 'bg-white text-[#6441EC]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {daySchedules.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF7F2] border border-dashed border-[#DFD6F3] py-8 px-4 flex flex-col items-center text-center">
                <EmptyStateIllustration className="w-24 h-20" />
                <p className="text-sm font-bold text-[#383152] mt-2">
                  Tidak ada kelas pada hari {getDayLabel(selectedDay)}
                </p>
                <p className="text-xs text-[#787194] mt-1 max-w-xs">
                  Gunakan waktu luang ini untuk sesi belajar mandiri atau tambahkan jadwal kuliah di
                  My Schedule.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('schedule')}
                  className="mt-3 px-4 py-2 rounded-xl bg-[#EDE6FF] text-[#5D3FE0] text-xs font-bold hover:bg-[#E1D5FF] transition cursor-pointer"
                >
                  + Tambah Jadwal
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {daySchedules.map((sch) => {
                  const palette = PASTEL_PALETTE[sch.color] ?? PASTEL_PALETTE.lavender;
                  const isConflict = conflictIds.has(sch.id);
                  return (
                    <div
                      key={sch.id}
                      className={`rounded-2xl p-4 border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isConflict
                          ? 'bg-[#FFF0F3] border-[#F688A5] ring-2 ring-[#F688A5]/30'
                          : `${palette.bg} ${palette.border}`
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="px-3 py-2 rounded-xl bg-white/90 text-center shrink-0 min-w-[82px] shadow-2xs">
                          <p className="text-xs font-extrabold text-[#211D33]">{sch.startTime}</p>
                          <p className="text-[10px] font-semibold text-[#787194]">{sch.endTime}</p>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/90 ${palette.text}`}
                            >
                              {sch.courseCode || 'KULIAH'}
                            </span>
                            {sch.classSection && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/75 text-[#4E476B]">
                                Kelas {sch.classSection}
                              </span>
                            )}
                            {isConflict && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D93860] text-white">
                                <AlertTriangle className="w-3 h-3" /> Bentrok
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-[#211D33] mt-1">
                            {sch.courseName}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[#5B5476] font-medium">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 opacity-70" />
                              {sch.room || 'Ruangan belum diatur'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <User className="w-3.5 h-3.5 opacity-70" />
                              {sch.lecturer || 'Dosen belum diatur'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Weekly Learning Statistics Chart */}
          <section className="pastel-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#211D33]">
                  Statistik Belajar Mingguan
                </h2>
                <p className="text-xs text-[#787194] mt-0.5">
                  Jam belajar mandiri selesai vs direncanakan (Senin–Minggu)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('study')}
                className="px-3.5 py-2 rounded-2xl bg-[#F4F0FF] text-[#6441EC] text-xs font-bold hover:bg-[#EAE1FF] transition cursor-pointer"
              >
                + Sesi Belajar
              </button>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklySeries} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF8" vertical={false} />
                  <XAxis
                    dataKey="dayShort"
                    tick={{ fill: '#6E6887', fontSize: 12, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#938DA9', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="j"
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(124, 92, 250, 0.06)' }}
                    contentStyle={{
                      borderRadius: '16px',
                      border: '1px solid #E5DCFF',
                      backgroundColor: '#FFFFFF',
                      fontSize: '12px',
                      boxShadow: '0 8px 24px rgba(33, 29, 51, 0.08)',
                    }}
                  />
                  <Bar
                    dataKey="plannedHours"
                    name="Direncanakan (jam)"
                    fill="#E5DCFF"
                    radius={[8, 8, 8, 8]}
                    barSize={18}
                  />
                  <Bar
                    dataKey="hours"
                    name="Selesai (jam)"
                    fill="#7C5CFA"
                    radius={[8, 8, 8, 8]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (5 cols): Upcoming Assignments + Course Progress + Achievement Snippet */}
        <div className="xl:col-span-5 space-y-6">
          {/* Upcoming Assignments */}
          <section className="pastel-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#211D33]">
                  Tugas &amp; Deadline Dekat
                </h2>
                <p className="text-xs text-[#787194] mt-0.5">
                  Centang untuk langsung menandai tugas selesai
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('assignments')}
                className="text-xs font-bold text-[#CC367D] hover:underline cursor-pointer"
              >
                Semua
              </button>
            </div>

            {upcomingAssignments.length === 0 ? (
              <div className="rounded-2xl bg-[#ECFDF6] border border-[#C3F3DE] p-5 text-center">
                <p className="text-sm font-bold text-[#147A57]">Semua tugas tuntas! 🎉</p>
                <p className="text-xs text-[#3C7B63] mt-1">
                  Tambahkan tugas baru di halaman Assignments kapan saja.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingAssignments.map((task) => {
                  const { urgency, label } = getDeadlineUrgency(
                    task,
                    state.profile.reminderLeadHours
                  );
                  const urgencyClasses =
                    urgency === 'overdue' || urgency === 'urgent'
                      ? 'bg-[#FFE0E8] text-[#C82850]'
                      : urgency === 'soon'
                      ? 'bg-[#FFE7CF] text-[#BD5712]'
                      : 'bg-[#F2EDFF] text-[#5D3FE0]';

                  return (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-2xl bg-[#FCFBF9] border border-[#EDE8F6] hover:border-[#D5C6FF] transition flex items-start gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => updateAssignment(task.id, { status: 'Completed' })}
                        className="mt-0.5 text-[#A59EC0] hover:text-[#25B383] transition cursor-pointer shrink-0"
                        title="Tandai tugas selesai"
                        aria-label={`Tandai ${task.title} selesai`}
                      >
                        <Circle className="w-5 h-5" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold text-[#6441EC]">
                            {task.courseCode}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${urgencyClasses}`}>
                            <Clock className="w-2.5 h-2.5 inline mr-1" />
                            {label}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#211D33] mt-1 leading-snug">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-[#787194] mt-1">
                          {task.courseName} • {formatIndonesianDate(task.deadline, true)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Study Progress per Course (Active Semester) */}
          <section className="pastel-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#211D33]">
                  Progres Semester {state.profile.activeSemester}
                </h2>
                <p className="text-xs text-[#787194] mt-0.5">
                  Ringkasan pencapaian per mata kuliah
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="text-xs font-bold text-[#157A58] hover:underline cursor-pointer"
              >
                Atur MK
              </button>
            </div>

            <div className="space-y-3.5">
              {activeSemesterCourses.slice(0, 6).map((course, idx) => {
                const rec = state.courseRecords[course.id];
                const pct = rec?.progress ?? 0;
                const lecturerObj = getLecturerById(rec?.lecturerId);
                const lecturerLabel = lecturerObj?.name ?? rec?.customLecturer;
                const barColors = [
                  'from-[#8E73FF] to-[#B7A2FF]',
                  'from-[#F068A8] to-[#F9A8D4]',
                  'from-[#25B383] to-[#6EE7B7]',
                  'from-[#F2873D] to-[#FDBA74]',
                  'from-[#3B97EC] to-[#93C5FD]',
                  'from-[#A65EE3] to-[#D8B4FE]',
                ];
                return (
                  <div key={course.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#211D33] truncate pr-2">
                        {course.name}
                      </span>
                      <span className="font-extrabold text-[#5D3FE0] shrink-0">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2EFF8] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${barColors[idx % barColors.length]} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-[#86809E] mt-1 truncate">
                      {course.code} • {course.sks} SKS • {rec?.status ?? 'Not Taken'}
                      {lecturerLabel ? ` • ${lecturerLabel}` : ''}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Academic Achievement Mini Card */}
          <section className="soft-gradient-mint rounded-3xl p-5 border border-[#CEEFDF] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/90 text-[#F2873D] flex items-center justify-center shadow-2xs shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#147A57]">Academic Achievements</p>
                <p className="font-display text-base font-extrabold text-[#211D33]">
                  {unlockedBadgesCount}/{badges.length} Lencana • {stats.totalStudyHours} Jam Belajar
                </p>
                <p className="text-[11px] text-[#516B62]">
                  {state.personalAchievements.length} pencapaian personal tercatat
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="px-3.5 py-2 rounded-2xl bg-white text-[#147A57] text-xs font-bold shadow-2xs hover:shadow-sm transition shrink-0 cursor-pointer"
            >
              Detail
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
