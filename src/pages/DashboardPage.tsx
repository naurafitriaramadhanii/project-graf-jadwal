import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  MapPin,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { EmptyScheduleIllustration, FlatGeoIllustration } from '../components/Illustrations';
import { MASTER_COURSE_MAP } from '../data/itsCurriculum';
import { usePlanner } from '../store/plannerStore';
import type { NavPage } from '../types/planner';
import {
  IPS_SKS_RULES,
  WEEKDAYS,
  formatIpsId,
  getConflictingBlockIds,
  getDayLabel,
  getGreetingByHour,
  getIpsRuleTier,
  getUpcomingSchedules,
} from '../utils/academicLogic';

interface DashboardPageProps {
  onNavigate: (page: NavPage) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const {
    state,
    maxSks,
    krsStatus,
    scheduleBlocks,
    unscheduledCourses,
    conflicts,
    hasUnsavedKrsChanges,
  } = usePlanner();

  const greeting = getGreetingByHour();
  const activeTier = getIpsRuleTier(state.profile.previousIps);
  const conflictIds = useMemo(() => getConflictingBlockIds(conflicts), [conflicts]);
  const upcomingSchedules = useMemo(
    () => getUpcomingSchedules(scheduleBlocks, new Date(), 4),
    [scheduleBlocks]
  );

  const selectedCourses = useMemo(
    () =>
      state.selectedCourseIds
        .map((id) => MASTER_COURSE_MAP[id])
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [state.selectedCourseIds]
  );

  const initials = useMemo(() => {
    const parts = state.profile.name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'SD';
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  }, [state.profile.name]);

  return (
    <div className="space-y-6">
      {/* ==================== TOP PROFILE & GREETING BAR (TODU FLAT HEADER) ==================== */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-13 h-13 rounded-full bg-[#181B18] text-[#A2CA56] font-display font-extrabold text-base flex items-center justify-center shrink-0 border-2 border-[#A2CA56]">
            {initials}
          </div>
          <div>
            <p className="text-xs font-bold text-[#6C766A]">{greeting}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181B18] tracking-tight leading-tight">
              {state.profile.name}
            </h1>
            <p className="text-xs font-semibold text-[#5E685C] mt-0.5">
              S1 Sains Data ITS • {state.profile.academicYear}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('krs')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#181B18] text-white text-xs font-extrabold hover:bg-[#2B302B] transition cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-[#A2CA56]" />
            Susun KRS
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white border-2 border-[#DFEAD0] text-[#181B18] text-xs font-bold hover:border-[#A2CA56] transition cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Ubah IPS
          </button>
        </div>
      </section>

      {/* ==================== ALERT BANNER IF SKS OVER LIMIT, RULE VIOLATION, OR CONFLICT ==================== */}
      {(krsStatus.isOverLimit || krsStatus.hasRuleViolations || conflicts.length > 0) && (
        <div className="rounded-[24px] bg-[#FFEAEA] border-2 border-[#E84B4B] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#E84B4B] text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div className="space-y-0.5">
              {krsStatus.isOverLimit && (
                <p className="text-sm font-extrabold text-[#9E1A1A]">
                  Total SKS ({krsStatus.totalSks} SKS) melebihi batas maksimal {maxSks} SKS dari IPS{' '}
                  {formatIpsId(state.profile.previousIps)}!
                </p>
              )}
              {krsStatus.hasRuleViolations && (
                <p className="text-xs font-extrabold text-[#9E1A1A]">
                  {krsStatus.violations.length} mata kuliah di KRS melanggar aturan paritas /
                  prasyarat ({krsStatus.violations[0].courseName}: {krsStatus.violations[0].reason}
                  ).
                </p>
              )}
              {conflicts.length > 0 && (
                <p className="text-xs font-bold text-[#A82727]">
                  Terdeteksi {conflicts.length} bentrok jadwal kuliah pada mata kuliah yang dipilih.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onNavigate(krsStatus.isOverLimit || krsStatus.hasRuleViolations ? 'krs' : 'schedule')
            }
            className="px-4 py-2 rounded-full bg-[#E84B4B] text-white text-xs font-extrabold hover:bg-[#CC3838] transition shrink-0 self-start sm:self-auto cursor-pointer"
          >
            {krsStatus.isOverLimit || krsStatus.hasRuleViolations
              ? 'Sesuaikan KRS'
              : 'Lihat Bentrok'}
          </button>
        </div>
      )}

      {/* ==================== TODU SIGNATURE ROW: 3 BOLD KPI BLOCKS + SENIN-JUMAT STRIP ==================== */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Card 1: IPS Semester Lalu (Matcha Hero Card) */}
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="md:col-span-4 flat-card-matcha p-5 text-left flex flex-col justify-between min-h-[172px] group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#181B18]/75">
              IPS Semester Lalu
            </span>
            <span className="w-8 h-8 rounded-full bg-[#181B18] text-white flex items-center justify-center group-hover:scale-105 transition">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>

          <div className="mt-4">
            <p className="font-display text-5xl font-extrabold text-[#181B18] tracking-tight">
              {formatIpsId(state.profile.previousIps)}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#181B18] text-[#A2CA56]">
                {activeTier.label}
              </span>
              <span className="text-[11px] font-bold text-[#181B18]/80">
                Acuan batas SKS
              </span>
            </div>
          </div>
        </button>

        {/* Card 2: Maksimal SKS (Obsidian Charcoal Card) */}
        <div className="md:col-span-4 flat-card-dark p-5 flex flex-col justify-between min-h-[172px] relative overflow-hidden">
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-white/70">
              Maksimal SKS
            </span>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-white/10 text-[#A2CA56]">
              Otomatis dari IPS
            </span>
          </div>

          <div className="mt-4 relative z-10">
            <div className="flex items-baseline gap-2">
              <p className="font-display text-5xl font-extrabold text-white tracking-tight">
                {maxSks}
              </p>
              <span className="font-display text-lg font-bold text-[#A2CA56]">SKS</span>
            </div>
            <p className="text-xs text-white/65 mt-2">
              {krsStatus.isOverLimit
                ? `Kelebihan ${krsStatus.overBySks} SKS dari batas`
                : `Sisa kuota tersedia: ${krsStatus.remainingSks} SKS`}
            </p>
          </div>
        </div>

        {/* Card 3: Total SKS Dipilih (Pure White Card) */}
        <button
          type="button"
          onClick={() => onNavigate('krs')}
          className="md:col-span-4 flat-card flat-card-interactive p-5 text-left flex flex-col justify-between min-h-[172px] cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#6C766A]">
              Total SKS Dipilih
            </span>
            <span
              className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                krsStatus.isOverLimit
                  ? 'bg-[#FFEAEA] text-[#C62828]'
                  : hasUnsavedKrsChanges
                  ? 'bg-[#FFF5DC] text-[#9A6A00]'
                  : 'bg-[#E5F1CD] text-[#354E14]'
              }`}
            >
              {krsStatus.isOverLimit ? (
                <>
                  <Lock className="w-3 h-3" /> Melebihi Batas
                </>
              ) : hasUnsavedKrsChanges ? (
                'Draft KRS'
              ) : (
                <>
                  <CheckCircle2 className="w-3 h-3" /> Tersimpan
                </>
              )}
            </span>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <p className="font-display text-4xl font-extrabold text-[#181B18]">
                {krsStatus.totalSks}
                <span className="text-base font-bold text-[#6C766A] ml-1">/ {maxSks} SKS</span>
              </p>
              <span className="text-xs font-extrabold text-[#557420]">
                {selectedCourses.length} MK
              </span>
            </div>

            <div className="mt-3 h-3 rounded-full bg-[#EEF5E4] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  krsStatus.isOverLimit ? 'bg-[#E84B4B]' : 'bg-[#A2CA56]'
                }`}
                style={{ width: `${krsStatus.usagePercent}%` }}
              />
            </div>
          </div>
        </button>
      </section>

      {/* ==================== TODU "WEEKLY PULSE" DARK STRIP (SENIN–JUMAT) ==================== */}
      <section className="flat-card-dark p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A2CA56]" />
            <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
              Ringkasan Perkuliahan Senin–Jumat
            </h2>
          </div>
          <p className="text-xs text-white/65">
            {scheduleBlocks.length} sesi terjadwal otomatis dari database Departemen Statistika ITS
            {unscheduledCourses.length > 0
              ? ` • ${unscheduledCourses.length} MK jadwal belum tersedia`
              : ''}
          </p>
        </div>

        {/* 5 Capsule Weekday Pills (inspired by TODU Daily Goal Mon-Fri pills!) */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {WEEKDAYS.map((day) => {
            const count = scheduleBlocks.filter((b) => b.day === day.value).length;
            const hasConflict = conflicts.some((c) => c.day === day.value);
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => onNavigate('schedule')}
                className={`rounded-full px-2.5 sm:px-3.5 py-2.5 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                  hasConflict
                    ? 'bg-[#FFEAEA] text-[#9E1A1A]'
                    : count > 0
                    ? 'bg-white text-[#181B18] hover:scale-105'
                    : 'bg-white/10 text-white/60 hover:bg-white/15'
                }`}
              >
                <span className="text-[11px] font-extrabold">{day.short}</span>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold ${
                    hasConflict
                      ? 'bg-[#E84B4B] text-white'
                      : count > 0
                      ? 'bg-[#A2CA56] text-[#181B18]'
                      : 'bg-white/10 text-white/50'
                  }`}
                >
                  {count > 0 ? count : '–'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== MAIN TWO-COLUMN SECTION ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT (7 cols): JADWAL TERDEKAT (TODU Vertical Timeline Style) */}
        <section className="lg:col-span-7 flat-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#181B18] flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#7CA82B]" />
                Jadwal Terdekat
              </h2>
              <p className="text-xs text-[#6C766A] mt-0.5">
                Otomatis tersinkronisasi dari mata kuliah KRS yang dipilih
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="px-3.5 py-2 rounded-full bg-[#EEF5E4] text-[#181B18] text-xs font-extrabold hover:bg-[#DFECC8] transition cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>

          {upcomingSchedules.length === 0 ? (
            <div className="rounded-[22px] bg-[#F5F9EE] border border-dashed border-[#CFE0B6] py-10 px-5 flex flex-col items-center text-center">
              <EmptyScheduleIllustration className="w-24 h-20" />
              <p className="text-sm font-extrabold text-[#181B18] mt-2">
                {selectedCourses.length === 0
                  ? 'Belum ada mata kuliah dipilih di KRS'
                  : 'Jadwal belum tersedia'}
              </p>
              <p className="text-xs text-[#6C766A] mt-1 max-w-sm">
                {selectedCourses.length === 0
                  ? 'Pilih mata kuliah di menu KRS / Pilih Matkul agar jadwal kuliah resmi masuk otomatis.'
                  : `Mata kuliah yang dipilih belum memiliki slot jadwal di database resmi ${state.profile.academicYear}.`}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('krs')}
                className="mt-4 px-4 py-2 rounded-full bg-[#181B18] text-white text-xs font-extrabold cursor-pointer"
              >
                Buka KRS / Pilih Matkul
              </button>
            </div>
          ) : (
            <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-[7px] before:top-4 before:bottom-4 before:w-[2px] before:bg-[#DCE7CA]">
              {upcomingSchedules.map((blk) => {
                const isConflict = conflictIds.has(blk.id);
                return (
                  <div key={blk.id} className="relative">
                    {/* Timeline Dot */}
                    <span
                      className={`w-3.5 h-3.5 rounded-full absolute -left-[24px] top-6 border-2 border-white ${
                        isConflict ? 'bg-[#E84B4B]' : 'bg-[#A2CA56]'
                      }`}
                    />
                    {/* TODU Dark Task Timeline Card */}
                    <div
                      className={`rounded-[22px] p-4 flex items-center justify-between gap-3 ${
                        isConflict
                          ? 'bg-[#FFF0F0] border-2 border-[#E84B4B] text-[#181B18]'
                          : 'bg-[#181B18] text-white'
                      }`}
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[11px] font-extrabold inline-flex items-center gap-1 ${
                              isConflict ? 'text-[#C62828]' : 'text-[#A2CA56]'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {getDayLabel(blk.day)} • {blk.startTime}–{blk.endTime}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isConflict
                                ? 'bg-[#E84B4B] text-white'
                                : 'bg-white/10 text-white/85'
                            }`}
                          >
                            {isConflict ? 'Bentrok' : blk.sessionType}
                          </span>
                        </div>

                        <h3 className="font-display text-sm sm:text-base font-bold leading-snug">
                          {blk.courseName}
                        </h3>

                        <div
                          className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${
                            isConflict ? 'text-[#5A3A3A]' : 'text-white/70'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {blk.room}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate max-w-full">
                            <User className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {blk.lecturers.length > 0
                                ? blk.lecturers.join('; ')
                                : 'Belum ditentukan'}
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Right Matcha Pill Badge (TODU signature checkmark tab) */}
                      <div
                        className={`w-10 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 font-extrabold ${
                          isConflict
                            ? 'bg-[#E84B4B] text-white'
                            : 'bg-[#A2CA56] text-[#181B18]'
                        }`}
                      >
                        {isConflict ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <>
                            <span className="text-xs leading-none">{blk.sks}</span>
                            <span className="text-[9px] uppercase mt-0.5">SKS</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT (5 cols): DISTRIBUSI SKS KRS + ATURAN BATAS SKS IPS */}
        <div className="lg:col-span-5 space-y-6">
          {/* TODU Horizontal Bar Card (Task Board style) */}
          <section className="flat-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#181B18]">
                  Komposisi SKS KRS
                </h2>
                <p className="text-xs text-[#6C766A]">
                  {selectedCourses.length} mata kuliah terpilih ({krsStatus.totalSks} SKS)
                </p>
              </div>
              <FlatGeoIllustration className="w-16 h-14 shrink-0" />
            </div>

            {selectedCourses.length === 0 ? (
              <p className="text-xs text-[#6C766A] bg-[#F4F9EB] rounded-2xl p-4 text-center">
                Belum ada mata kuliah dipilih.
              </p>
            ) : (
              <div className="space-y-2.5">
                {selectedCourses.map((c, idx) => {
                  const pct = Math.min(100, Math.round((c.sks / Math.max(1, maxSks)) * 100 * 3));
                  const darkBar = idx % 2 === 1;
                  return (
                    <div key={c.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-[#181B18] truncate">{c.name}</span>
                        <span className="font-extrabold text-[#557420] shrink-0">
                          {c.sks} SKS
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EEF5E4] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            darkBar ? 'bg-[#181B18]' : 'bg-[#A2CA56]'
                          }`}
                          style={{ width: `${Math.max(16, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* IPS -> Maksimal SKS Rule Reference Card */}
          <section className="flat-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-extrabold text-[#181B18]">
                Aturan Batas SKS (IPS Lalu)
              </h2>
              <span className="text-[10px] font-bold text-[#6C766A]">Bukan IPK</span>
            </div>

            <div className="space-y-1.5">
              {IPS_SKS_RULES.map((rule) => {
                const isActive = rule.maxSks === maxSks;
                return (
                  <div
                    key={rule.id}
                    className={`rounded-2xl px-3.5 py-2 flex items-center justify-between text-xs font-bold transition ${
                      isActive
                        ? 'bg-[#A2CA56] text-[#181B18]'
                        : 'bg-[#F5F9EE] text-[#4B534A]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {isActive && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      {rule.label}
                    </span>
                    <span className="font-extrabold">{rule.maxSks} SKS</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
