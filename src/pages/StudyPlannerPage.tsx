import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Target,
  Timer,
  Trash2,
} from 'lucide-react';
import { EmptyStateIllustration } from '../components/Illustrations';
import { Modal } from '../components/Modal';
import { ALL_MASTER_COURSES } from '../data/itsCurriculum';
import { usePlanner } from '../store/plannerStore';
import type { PastelColorKey, StudySessionItem } from '../types/planner';
import {
  PASTEL_COLOR_KEYS,
  PASTEL_PALETTE,
  computeWeeklyStudySeries,
  formatIndonesianDate,
  toISODateString,
} from '../utils/academicLogic';

interface StudyForm {
  id?: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  title: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  target: string;
  completed: boolean;
  color: PastelColorKey;
}

export const StudyPlannerPage: React.FC = () => {
  const {
    state,
    stats,
    addStudySession,
    updateStudySession,
    toggleStudySessionComplete,
    deleteStudySession,
    pushToast,
  } = usePlanner();

  // Interactive Focus Timer (Pomodoro / Custom)
  const [timerPresetMin, setTimerPresetMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [selectedDayFilter, setSelectedDayFilter] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<StudyForm>({
    courseId: '',
    courseCode: '',
    courseName: '',
    title: '',
    date: toISODateString(new Date()),
    startTime: '19:30',
    durationMinutes: 60,
    target: '',
    completed: false,
    color: 'lavender',
  });

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          pushToast('Sesi fokus selesai! Jangan lupa centang target belajarmu.', 'success');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, pushToast]);

  const applyPreset = (mins: number) => {
    setTimerRunning(false);
    setTimerPresetMin(mins);
    setSecondsLeft(mins * 60);
  };

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const weeklySeries = useMemo(
    () => computeWeeklyStudySeries(state.studySessions),
    [state.studySessions]
  );

  const weeklyPct = Math.min(
    100,
    Math.round((stats.weeklyStudyHours / Math.max(1, state.profile.weeklyStudyGoalHours)) * 100)
  );

  const allCourses = useMemo(
    () => [...ALL_MASTER_COURSES, ...state.customCourses].filter((c) => !c.isElectiveSlot),
    [state.customCourses]
  );

  const visibleSessions = useMemo(() => {
    return [...state.studySessions]
      .filter((s) => (selectedDayFilter ? s.date === selectedDayFilter : true))
      .sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`));
  }, [state.studySessions, selectedDayFilter]);

  const plannedSessions = visibleSessions.filter((s) => !s.completed);
  const completedSessions = visibleSessions.filter((s) => s.completed);

  const openAdd = () => {
    setForm({
      courseId: '',
      courseCode: '',
      courseName: '',
      title: '',
      date: selectedDayFilter ?? toISODateString(new Date()),
      startTime: '19:30',
      durationMinutes: 60,
      target: '',
      completed: false,
      color: PASTEL_COLOR_KEYS[state.studySessions.length % PASTEL_COLOR_KEYS.length],
    });
    setModalOpen(true);
  };

  const openEdit = (item: StudySessionItem) => {
    setForm({
      id: item.id,
      courseId: item.courseId ?? '',
      courseCode: item.courseCode,
      courseName: item.courseName,
      title: item.title,
      date: item.date,
      startTime: item.startTime,
      durationMinutes: item.durationMinutes,
      target: item.target,
      completed: item.completed,
      color: item.color,
    });
    setModalOpen(true);
  };

  const handleSelectCourse = (courseId: string) => {
    const found = allCourses.find((c) => c.id === courseId);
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
    if (!form.title.trim() || !form.courseName.trim()) return;

    const payload = {
      courseId: form.courseId || undefined,
      courseCode: form.courseCode.trim() || 'SELF',
      courseName: form.courseName.trim(),
      title: form.title.trim(),
      date: form.date,
      startTime: form.startTime,
      durationMinutes: Math.max(10, Math.min(480, Number(form.durationMinutes) || 60)),
      target: form.target.trim() || 'Selesaikan review materi & latihan soal',
      completed: form.completed,
      color: form.color,
    };

    if (form.id) {
      updateStudySession(form.id, payload);
    } else {
      addStudySession(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* ==================== HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D67B2] bg-[#E3F2FF] px-3 py-1 rounded-full">
            <Timer className="w-3.5 h-3.5" />
            Self-Study Schedule &amp; Focus Timer
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] mt-2">
            Study Planner
          </h1>
          <p className="text-sm text-[#6E6887] mt-0.5">
            Rencanakan jadwal belajar mandiri, tetapkan target belajar, dan jaga streak mingguanmu.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold shadow-sm hover:bg-[#352E52] transition self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Buat Sesi Belajar
        </button>
      </div>

      {/* ==================== TOP TWO CARDS: WEEKLY PROGRESS + FOCUS TIMER ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Progress Card */}
        <section className="lg:col-span-7 pastel-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#211D33]">
                Weekly Study Progress
              </h2>
              <p className="text-xs text-[#787194] mt-0.5">
                {stats.weeklyStudyHours} dari {state.profile.weeklyStudyGoalHours} jam target
                minggu ini ({weeklyPct}%)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#FFF3E8] text-[#C65E18] text-xs font-extrabold">
              <Flame className="w-4 h-4" />
              {stats.learningStreakDays} Hari Streak
            </span>
          </div>

          <div className="h-3 rounded-full bg-[#F2EEF9] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7C5CFA] via-[#EC5FA3] to-[#25B383] transition-all duration-500"
              style={{ width: `${weeklyPct}%` }}
            />
          </div>

          {/* 7-day interactive day pills */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[#787194]">
                Klik hari untuk memfilter sesi belajar:
              </span>
              {selectedDayFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedDayFilter(null)}
                  className="text-[11px] font-bold text-[#6441EC] hover:underline cursor-pointer"
                >
                  Tampilkan Semua Hari
                </button>
              )}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {weeklySeries.map((pt) => {
                const isSelected = selectedDayFilter === pt.date;
                const isToday = pt.date === toISODateString(new Date());
                return (
                  <button
                    key={pt.date}
                    type="button"
                    onClick={() =>
                      setSelectedDayFilter(isSelected ? null : pt.date)
                    }
                    className={`rounded-2xl p-2.5 text-center border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#7C5CFA] text-white border-[#7C5CFA] shadow-sm'
                        : isToday
                        ? 'bg-[#F3EEFF] text-[#4C32BF] border-[#D2C1FF]'
                        : 'bg-[#FAF7F2] text-[#524B6C] border-[#EFE9F7] hover:bg-[#F4F0FF]'
                    }`}
                  >
                    <p className="text-[10px] font-bold opacity-80">{pt.dayShort}</p>
                    <p className="font-display text-sm font-extrabold mt-0.5">{pt.hours}j</p>
                    <div
                      className={`mx-auto mt-1 w-1.5 h-1.5 rounded-full ${
                        pt.sessionsCount > 0
                          ? isSelected
                            ? 'bg-white'
                            : 'bg-[#25B383]'
                          : 'bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Built-in Focus Timer Widget */}
        <section className="lg:col-span-5 soft-gradient-lavender rounded-3xl p-5 sm:p-6 border border-[#DFD4FC] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#5D3FE0]">Focus Timer</p>
              <h2 className="font-display text-base font-extrabold text-[#211D33]">
                Mode Belajar Fokus
              </h2>
            </div>
            <div className="inline-flex gap-1 bg-white/80 p-1 rounded-xl">
              {[25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => applyPreset(m)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    timerPresetMin === m
                      ? 'bg-[#7C5CFA] text-white'
                      : 'text-[#6E6887] hover:text-[#211D33]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="my-5 text-center">
            <p className="font-display text-5xl font-extrabold tracking-tight text-[#211D33]">
              {formattedTimer}
            </p>
            <p className="text-xs text-[#6E6887] mt-1">
              {timerRunning ? 'Sedang fokus — tetap semangat!' : 'Pilih durasi dan mulai sesi belajarmu'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold hover:bg-[#352E52] transition cursor-pointer"
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {timerRunning ? 'Jeda' : 'Mulai Fokus'}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(timerPresetMin)}
              className="p-2.5 rounded-2xl bg-white/90 text-[#524B6C] hover:bg-white transition cursor-pointer"
              title="Reset timer"
              aria-label="Reset focus timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>

      {/* ==================== PLANNED & COMPLETED STUDY SESSIONS ==================== */}
      {visibleSessions.length === 0 ? (
        <section className="pastel-card rounded-3xl py-12 px-6 flex flex-col items-center text-center">
          <EmptyStateIllustration className="w-28 h-24" />
          <h3 className="font-display text-lg font-bold text-[#211D33] mt-2">
            Belum ada sesi belajar {selectedDayFilter ? `pada ${formatIndonesianDate(selectedDayFilter)}` : ''}
          </h3>
          <p className="text-xs text-[#787194] mt-1 max-w-sm">
            Buat rencana belajar mandiri dengan target spesifik untuk membantu menguasai materi kuliah.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-4 px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] cursor-pointer"
          >
            + Jadwalkan Sesi Belajar
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Planned Sessions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-[#211D33]">
                Rencana Belajar ({plannedSessions.length})
              </h2>
            </div>

            {plannedSessions.length === 0 ? (
              <div className="pastel-card rounded-3xl p-6 text-center text-xs text-[#787194]">
                Semua rencana belajar pada filter ini sudah selesai! 🎉
              </div>
            ) : (
              plannedSessions.map((session) => {
                const pal = PASTEL_PALETTE[session.color] ?? PASTEL_PALETTE.lavender;
                return (
                  <article
                    key={session.id}
                    className={`pastel-card rounded-3xl p-4 sm:p-5 border ${pal.border} space-y-3`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleStudySessionComplete(session.id)}
                          className="mt-0.5 text-[#A59EC0] hover:text-[#25B383] transition cursor-pointer"
                          title="Tandai sesi selesai"
                          aria-label={`Tandai ${session.title} selesai`}
                        >
                          <Circle className="w-5 h-5" />
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${pal.bg} ${pal.text}`}
                            >
                              {session.courseCode}
                            </span>
                            <span className="text-[11px] font-semibold text-[#787194]">
                              {session.courseName}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-[#211D33] mt-1">
                            {session.title}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEdit(session)}
                          className="p-1.5 rounded-xl bg-[#F5F1FF] text-[#6441EC] hover:bg-[#E7DFFF] cursor-pointer"
                          aria-label={`Edit ${session.title}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteStudySession(session.id)}
                          className="p-1.5 rounded-xl bg-[#FFF0F3] text-[#C82850] hover:bg-[#FFE0E8] cursor-pointer"
                          aria-label={`Hapus ${session.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#FAF8F4] px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#4C4566]">
                      <Target className="w-4 h-4 text-[#7C5CFA] shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-bold">Target:</strong> {session.target}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#787194]">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatIndonesianDate(session.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {session.startTime} • {session.durationMinutes} menit
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStudySessionComplete(session.id)}
                        className="px-3 py-1 rounded-xl bg-[#EBFBF4] text-[#147A57] font-bold hover:bg-[#D5F5E7] transition cursor-pointer"
                      >
                        Selesai ✓
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          {/* Completed Sessions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-[#211D33]">
                Sesi Selesai ({completedSessions.length})
              </h2>
              <span className="text-xs font-bold text-[#147A57]">
                Total {stats.totalStudyHours} jam tercatat
              </span>
            </div>

            {completedSessions.length === 0 ? (
              <div className="pastel-card rounded-3xl p-6 text-center text-xs text-[#787194]">
                Centang sesi belajarmu setelah selesai untuk membangun streak!
              </div>
            ) : (
              completedSessions.map((session) => (
                <article
                  key={session.id}
                  className="pastel-card rounded-3xl p-4 sm:p-5 bg-[#F8FDFB] border-[#CEEFDF] space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleStudySessionComplete(session.id)}
                        className="mt-0.5 text-[#25B383] hover:text-[#157A58] cursor-pointer"
                        title="Kembalikan ke belum selesai"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                      <div>
                        <span className="text-[10px] font-extrabold text-[#157A58]">
                          {session.courseCode} • {session.courseName}
                        </span>
                        <h3 className="text-sm font-bold text-[#3C564D] line-through">
                          {session.title}
                        </h3>
                        <p className="text-xs text-[#59776D] mt-0.5">{session.target}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteStudySession(session.id)}
                      className="p-1.5 rounded-xl text-[#8DA59D] hover:bg-[#FFF0F3] hover:text-[#C82850] cursor-pointer"
                      aria-label={`Hapus ${session.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#5E7E72] pl-8">
                    <span>{formatIndonesianDate(session.date)}</span>
                    <span aria-hidden="true">•</span>
                    <span>
                      {session.startTime} ({session.durationMinutes} menit)
                    </span>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      )}

      {/* ==================== ADD / EDIT STUDY SESSION MODAL ==================== */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Sesi Belajar' : 'Buat Jadwal Belajar Mandiri'}
        subtitle="Tentukan mata kuliah, waktu, durasi, dan target belajar yang terukur."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Pilih Mata Kuliah ITS
            </label>
            <select
              value={form.courseId}
              onChange={(e) => handleSelectCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            >
              <option value="">-- Pilih MK atau tulis manual di bawah --</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <optgroup key={sem} label={`Semester ${sem}`}>
                  {allCourses
                    .filter((c) => c.recommendedSemester === sem)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Nama Mata Kuliah *
              </label>
              <input
                type="text"
                required
                value={form.courseName}
                onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                placeholder="Matematika Diskrit"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Topik / Judul Sesi *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Review Graf & Pohon"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Tanggal *
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Jam *</label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Durasi (menit) *
              </label>
              <input
                type="number"
                min={10}
                max={480}
                step={5}
                required
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[30, 45, 60, 90, 120].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setForm({ ...form, durationMinutes: m })}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                  form.durationMinutes === m
                    ? 'bg-[#7C5CFA] text-white'
                    : 'bg-[#F4F0FF] text-[#6441EC]'
                }`}
              >
                {m} menit
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Target Belajar *
            </label>
            <textarea
              rows={2}
              required
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
              placeholder="Contoh: Pahami algoritma Dijkstra dan kerjakan 5 soal latihan."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PASTEL_COLOR_KEYS.map((key) => {
              const pal = PASTEL_PALETTE[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm({ ...form, color: key })}
                  className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer ${
                    pal.bg
                  } ${pal.text} ${
                    form.color === key ? 'ring-2 ring-[#211D33] border-[#211D33]' : pal.border
                  }`}
                >
                  {pal.name}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAF9]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 rounded-2xl bg-[#F4F0FA] text-[#524B6C] text-xs font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] cursor-pointer"
            >
              {form.id ? 'Simpan Perubahan' : 'Jadwalkan Sesi'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
