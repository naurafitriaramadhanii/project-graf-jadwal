import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  LayoutGrid,
  List,
  MapPin,
  User,
} from 'lucide-react';
import { EmptyScheduleIllustration } from '../components/Illustrations';
import { getCourseOffering } from '../data/courseOfferings';
import { usePlanner } from '../store/plannerStore';
import type { DayOfWeek, NavPage } from '../types/planner';
import {
  WEEKDAYS,
  formatLecturersReadOnly,
  getConflictingBlockIds,
  getDayLabel,
} from '../utils/academicLogic';

interface SchedulePageProps {
  onNavigate: (page: NavPage) => void;
}

export const SchedulePage: React.FC<SchedulePageProps> = ({ onNavigate }) => {
  const { state, scheduleBlocks, unscheduledCourses, conflicts } = usePlanner();

  const [viewMode, setViewMode] = useState<'week' | 'timeline'>('week');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(1);

  const conflictIds = useMemo(() => getConflictingBlockIds(conflicts), [conflicts]);

  const dayBlocks = useMemo(
    () => scheduleBlocks.filter((b) => b.day === selectedDay),
    [scheduleBlocks, selectedDay]
  );

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#181B18] text-[#A2CA56]">
            Otomatis dari KRS • {state.profile.academicYear}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181B18] mt-2">
            Jadwal Kuliah
          </h1>
          <p className="text-sm text-[#5E685C] mt-0.5">
            Tampilan Senin–Jumat hasil sinkronisasi otomatis mata kuliah KRS Anda dari database resmi Departemen Statistika ITS.
          </p>
        </div>

        {/* TODU Pill Segmented Switcher */}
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

      {/* ==================== AUTOMATIC CONFLICT DETECTION BANNER ==================== */}
      {conflicts.length > 0 ? (
        <section
          role="alert"
          className="rounded-[26px] bg-[#FFEAEA] border-2 border-[#E84B4B] p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#E84B4B] text-white flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-[#9E1A1A]">
                  Deteksi Bentrok: {conflicts.length} Jadwal Saling Bertabrakan!
                </h2>
                <p className="text-xs font-semibold text-[#A82727]">
                  Sesuaikan pilihan mata kuliah di menu KRS untuk menghilangkan jadwal bentrok.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('krs')}
              className="px-4 py-2.5 rounded-full bg-[#E84B4B] text-white text-xs font-extrabold hover:bg-[#CC3838] transition shrink-0 self-start sm:self-auto cursor-pointer"
            >
              Ubah Pilihan KRS
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {conflicts.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-[#F5B5B5] px-4 py-3 text-xs"
              >
                <p className="font-extrabold text-[#9E1A1A]">
                  {c.courseAName} ∩ {c.courseBName}
                </p>
                <p className="text-[#7A3535] font-semibold mt-0.5">
                  {getDayLabel(c.day)} • Irisan {c.overlapStart}–{c.overlapEnd} ({c.overlapMinutes}{' '}
                  menit)
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="rounded-full bg-[#181B18] text-white px-5 py-3 flex items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-4 h-4 text-[#A2CA56] shrink-0" />
            <span>
              Status Jadwal: Bebas Bentrok ({scheduleBlocks.length} sesi terjadwal di{' '}
              {state.profile.academicYear})
            </span>
          </span>
          <span className="px-3 py-1 rounded-full bg-[#A2CA56] text-[#181B18] font-extrabold text-[10px] shrink-0">
            0 Konflik
          </span>
        </div>
      )}

      {/* ==================== MAIN SCHEDULE BODY ==================== */}
      {state.selectedCourseIds.length === 0 ? (
        <section className="flat-card py-14 px-6 flex flex-col items-center text-center">
          <EmptyScheduleIllustration className="w-32 h-26" />
          <h2 className="font-display text-lg font-extrabold text-[#181B18] mt-3">
            Belum ada mata kuliah dipilih di KRS
          </h2>
          <p className="text-xs text-[#6C766A] mt-1 max-w-md">
            Jadwal kuliah akan muncul secara otomatis saat Anda memilih mata kuliah pada menu KRS /
            Pilih Matkul.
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
        <section className="flat-card py-12 px-6 flex flex-col items-center text-center">
          <EmptyScheduleIllustration className="w-28 h-24" />
          <h2 className="font-display text-lg font-extrabold text-[#181B18] mt-2">
            Jadwal belum tersedia
          </h2>
          <p className="text-xs text-[#6C766A] mt-1 max-w-md">
            Seluruh mata kuliah yang dipilih saat ini belum memiliki slot jadwal pada database resmi
            Departemen Statistika ITS untuk tahun akademik {state.profile.academicYear}.
          </p>
        </section>
      ) : viewMode === 'week' ? (
        /* ==================== MONDAY–FRIDAY 5-COLUMN VIEW ==================== */
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {WEEKDAYS.map((day) => {
            const items = scheduleBlocks.filter((b) => b.day === day.value);
            const dayHasConflict = conflicts.some((c) => c.day === day.value);

            return (
              <div
                key={day.value}
                className={`rounded-[26px] p-4 border-2 flex flex-col gap-3 min-h-[260px] ${
                  dayHasConflict
                    ? 'bg-[#FFF5F5] border-[#E84B4B]'
                    : 'bg-white border-[#E2ECD3]'
                }`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#EEF5E4]">
                  <h2 className="font-display text-sm font-extrabold text-[#181B18]">
                    {day.label}
                  </h2>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      dayHasConflict
                        ? 'bg-[#E84B4B] text-white'
                        : items.length > 0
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
                      const isConf = conflictIds.has(blk.id);
                      const isPrak = blk.sessionType === 'Praktikum';
                      return (
                        <article
                          key={blk.id}
                          className={`rounded-[20px] p-3.5 space-y-2 border-2 ${
                            isConf
                              ? 'bg-[#FFEAEA] border-[#E84B4B] text-[#181B18]'
                              : isPrak
                              ? 'bg-[#F3FAE6] border-[#A2CA56] text-[#181B18]'
                              : 'bg-[#181B18] border-[#181B18] text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`text-[10px] font-extrabold inline-flex items-center gap-1 ${
                                isConf
                                  ? 'text-[#C62828]'
                                  : isPrak
                                  ? 'text-[#3F5C14]'
                                  : 'text-[#A2CA56]'
                              }`}
                            >
                              <Clock className="w-3 h-3" />
                              {blk.startTime}–{blk.endTime}
                            </span>
                            <span
                              className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                                isConf
                                  ? 'bg-[#E84B4B] text-white'
                                  : isPrak
                                  ? 'bg-[#181B18] text-[#A2CA56]'
                                  : 'bg-[#A2CA56] text-[#181B18]'
                              }`}
                            >
                              {isConf ? 'BENTROK' : blk.sessionType}
                            </span>
                          </div>

                          <div>
                            <p
                              className={`text-[10px] font-bold ${
                                isConf || isPrak ? 'text-[#556053]' : 'text-white/60'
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
                              isConf
                                ? 'border-[#F5B5B5] text-[#6E2626]'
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
                              <span>
                                {blk.lecturers.length > 0
                                  ? blk.lecturers.join('; ')
                                  : 'Belum ditentukan'}
                              </span>
                            </p>
                            {blk.note && (
                              <p className="text-[10px] font-bold opacity-80">{blk.note}</p>
                            )}
                          </div>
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
        /* ==================== DAILY TIMELINE VIEW (TODU DARK TIMELINE CARDS) ==================== */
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
                  const isConf = conflictIds.has(blk.id);
                  return (
                    <div key={blk.id} className="relative">
                      <span
                        className={`w-4 h-4 rounded-full absolute -left-[26px] top-6 border-2 border-white ${
                          isConf ? 'bg-[#E84B4B]' : 'bg-[#A2CA56]'
                        }`}
                      />
                      <div
                        className={`rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isConf
                            ? 'bg-[#FFEAEA] border-2 border-[#E84B4B] text-[#181B18]'
                            : 'bg-[#181B18] text-white'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-xs font-extrabold ${
                                isConf ? 'text-[#C62828]' : 'text-[#A2CA56]'
                              }`}
                            >
                              {blk.startTime} – {blk.endTime} WIB
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                isConf
                                  ? 'bg-[#E84B4B] text-white'
                                  : 'bg-white/10 text-white'
                              }`}
                            >
                              {blk.courseCode} • {blk.sessionType}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-extrabold">{blk.courseName}</h3>
                          <div
                            className={`flex flex-wrap gap-4 text-xs ${
                              isConf ? 'text-[#6E2626]' : 'text-white/75'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 font-semibold">
                              <MapPin className="w-3.5 h-3.5" />
                              Ruang {blk.room}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5" />
                              {blk.lecturers.length > 0
                                ? blk.lecturers.join('; ')
                                : 'Belum ditentukan'}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`px-4 py-3 rounded-2xl text-center shrink-0 font-extrabold ${
                            isConf
                              ? 'bg-[#E84B4B] text-white'
                              : 'bg-[#A2CA56] text-[#181B18]'
                          }`}
                        >
                          <p className="text-base leading-none">{blk.sks}</p>
                          <p className="text-[10px] uppercase mt-0.5">SKS</p>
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

      {/* ==================== SELECTED COURSES WITH NO OFFICIAL SCHEDULE YET ==================== */}
      {unscheduledCourses.length > 0 && (
        <section className="flat-card p-5 sm:p-6 space-y-3">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#557420] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#181B18]">
                Mata Kuliah Terpilih — Jadwal Belum Tersedia ({unscheduledCourses.length} MK)
              </h2>
              <p className="text-xs text-[#6C766A] mt-0.5">
                Mata kuliah berikut belum tercantum dalam jadwal resmi Departemen Statistika ITS
                untuk {state.profile.academicYear} (mis. MKU, mata kuliah luar departemen, atau beda
                semester gasal/genap). Sistem tidak menampilkan jadwal fiktif.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {unscheduledCourses.map((c) => {
              const offering = getCourseOffering(c.id, state.profile.academicYear);
              return (
                <div
                  key={c.id}
                  className="rounded-2xl bg-[#F5F9EE] border border-[#E2ECD3] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#181B18] text-white">
                      {c.code}
                    </span>
                    <span className="text-[10px] font-extrabold text-[#557420]">{c.sks} SKS</span>
                  </div>
                  <p className="text-xs font-extrabold text-[#181B18]">{c.name}</p>
                  <p className="text-[11px] text-[#6C766A]">
                    Dosen: <span className="italic">{formatLecturersReadOnly(offering)}</span>
                  </p>
                  <p className="text-[11px] font-bold text-[#8A9488] italic">
                    Jadwal belum tersedia
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
