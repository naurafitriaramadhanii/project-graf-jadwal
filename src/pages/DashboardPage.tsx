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
  ShieldCheck,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { EmptyScheduleIllustration, FlatGraphIllustration } from '../components/Illustrations';
import { MASTER_COURSE_MAP } from '../data/itsCurriculum';
import { usePlanner } from '../store/plannerStore';
import type { NavPage } from '../types/planner';
import {
  IPS_SKS_RULES,
  LECTURER_TBA_LABEL,
  WEEKDAYS,
  formatIpsId,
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
    departmentBlocks,
    unscheduledCourses,
    customConflicts,
    hasUnsavedKrsChanges,
  } = usePlanner();

  const greeting = getGreetingByHour();
  const activeTier = getIpsRuleTier(state.profile.previousIps);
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
      {/* ==================== TOP PROFILE & GREETING BAR ==================== */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-13 h-13 rounded-full bg-[#1D4ED8] text-white font-display font-extrabold text-base flex items-center justify-center shrink-0 border-2 border-[#BFDBFE]">
            {initials}
          </div>
          <div>
            <p className="text-xs font-bold text-[#5F7396]">{greeting}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1F3D] tracking-tight leading-tight">
              {state.profile.name}
            </h1>
            <p className="text-xs font-semibold text-[#475B7D] mt-0.5">
              S1 Sains Data ITS • {state.profile.academicYear}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('krs')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1D4ED8] text-white text-xs font-extrabold hover:bg-[#1E40AF] transition cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-[#BFDBFE]" />
            Susun KRS
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white border border-[#D4E2F7] text-[#0F1F3D] text-xs font-bold hover:border-[#1D4ED8] hover:bg-[#EBF2FF] transition cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" />
            Ubah IPS
          </button>
        </div>
      </section>

      {/* ==================== ALERT BANNER IF SKS OVER LIMIT, RULE VIOLATION, OR CUSTOM CONFLICT ==================== */}
      {(krsStatus.isOverLimit || krsStatus.hasRuleViolations || customConflicts.length > 0) && (
        <div className="rounded-[24px] bg-[#FEF2F2] border-2 border-[#DC2626] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[#DC2626] text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div className="space-y-0.5">
              {krsStatus.isOverLimit && (
                <p className="text-sm font-extrabold text-[#991B1B]">
                  Total SKS ({krsStatus.totalSks} SKS) melebihi batas maksimal {maxSks} SKS dari IPS{' '}
                  {formatIpsId(state.profile.previousIps)}!
                </p>
              )}
              {krsStatus.hasRuleViolations && (
                <p className="text-xs font-extrabold text-[#991B1B]">
                  {krsStatus.violations.length} mata kuliah di KRS melanggar aturan paritas /
                  prasyarat ({krsStatus.violations[0].courseName}: {krsStatus.violations[0].reason}
                  ).
                </p>
              )}
              {customConflicts.length > 0 && (
                <p className="text-xs font-bold text-[#991B1B]">
                  {customConflicts.length} jadwal MK terpilih (MKU/luar departemen) beririsan dengan
                  jadwal paket departemen.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onNavigate(krsStatus.isOverLimit || krsStatus.hasRuleViolations ? 'krs' : 'schedule')
            }
            className="px-4 py-2 rounded-full bg-[#DC2626] text-white text-xs font-extrabold hover:bg-[#B91C1C] transition shrink-0 self-start sm:self-auto cursor-pointer"
          >
            {krsStatus.isOverLimit || krsStatus.hasRuleViolations
              ? 'Sesuaikan KRS'
              : 'Atur Jadwal'}
          </button>
        </div>
      )}

      {/* ==================== 3 BOLD ROYAL BLUE / NAVY / WHITE KPI CARDS ==================== */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Card 1: IPS Semester Lalu (Royal Blue Hero Card) */}
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="md:col-span-4 flat-card-royal p-5 text-left flex flex-col justify-between min-h-[172px] group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#DBEAFE]">
              IPS Semester Lalu
            </span>
            <span className="w-8 h-8 rounded-full bg-white text-[#1D4ED8] flex items-center justify-center group-hover:scale-105 transition">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>

          <div className="mt-4">
            <p className="font-display text-5xl font-extrabold text-white tracking-tight">
              {formatIpsId(state.profile.previousIps)}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#0F1F3D] text-[#BFDBFE]">
                {activeTier.label}
              </span>
              <span className="text-[11px] font-bold text-[#DBEAFE]">Acuan batas SKS</span>
            </div>
          </div>
        </button>

        {/* Card 2: Maksimal SKS (Deep Navy Card) */}
        <div className="md:col-span-4 flat-card-navy p-5 flex flex-col justify-between min-h-[172px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#93C5FD]">
              Maksimal SKS
            </span>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-white/10 text-[#BFDBFE]">
              Dari IPS Lalu
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <p className="font-display text-5xl font-extrabold text-white tracking-tight">
                {maxSks}
              </p>
              <span className="font-display text-lg font-bold text-[#60A5FA]">SKS</span>
            </div>
            <p className="text-xs text-[#BFDBFE]/80 mt-2">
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
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5F7396]">
              Total SKS Dipilih
            </span>
            <span
              className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                krsStatus.isOverLimit || krsStatus.hasRuleViolations
                  ? 'bg-[#FEF2F2] text-[#DC2626]'
                  : hasUnsavedKrsChanges
                  ? 'bg-[#FFFBEB] text-[#B45309]'
                  : 'bg-[#EBF2FF] text-[#1D4ED8]'
              }`}
            >
              {krsStatus.isOverLimit ? (
                <>
                  <Lock className="w-3 h-3" /> Melebihi Batas
                </>
              ) : krsStatus.hasRuleViolations ? (
                <>
                  <Lock className="w-3 h-3" /> Cek Syarat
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
              <p className="font-display text-4xl font-extrabold text-[#0F1F3D]">
                {krsStatus.totalSks}
                <span className="text-base font-bold text-[#5F7396] ml-1">/ {maxSks} SKS</span>
              </p>
              <span className="text-xs font-extrabold text-[#1D4ED8]">
                {selectedCourses.length} MK
              </span>
            </div>

            <div className="mt-3 h-3 rounded-full bg-[#EBF2FF] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  krsStatus.isOverLimit ? 'bg-[#DC2626]' : 'bg-[#1D4ED8]'
                }`}
                style={{ width: `${krsStatus.usagePercent}%` }}
              />
            </div>
          </div>
        </button>
      </section>

      {/* ==================== WEEKLY PULSE STRIP (DEEP NAVY + PACKAGED STATUS) ==================== */}
      <section className="flat-card-navy p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
            <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
              Ringkasan Perkuliahan Senin–Jumat
            </h2>
          </div>
          <p className="text-xs text-[#BFDBFE]/85">
            {departmentBlocks.length} sesi paket resmi Departemen Statistika ITS (sinkron)
            {unscheduledCourses.length > 0
              ? ` • ${unscheduledCourses.length} MK terpilih belum diatur jadwalnya`
              : ''}
          </p>
        </div>

        {/* 5 Capsule Weekday Pills */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {WEEKDAYS.map((day) => {
            const count = scheduleBlocks.filter((b) => b.day === day.value).length;
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => onNavigate('schedule')}
                className={`rounded-full px-2.5 sm:px-3.5 py-2.5 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                  count > 0
                    ? 'bg-white text-[#0F1F3D] hover:scale-105'
                    : 'bg-white/10 text-[#BFDBFE]/70 hover:bg-white/15'
                }`}
              >
                <span className="text-[11px] font-extrabold">{day.short}</span>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold ${
                    count > 0 ? 'bg-[#1D4ED8] text-white' : 'bg-white/10 text-[#BFDBFE]/60'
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
        {/* LEFT (7 cols): JADWAL TERDEKAT */}
        <section className="lg:col-span-7 flat-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#0F1F3D] flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#1D4ED8]" />
                Jadwal Terdekat
              </h2>
              <p className="text-xs text-[#5F7396] mt-0.5">
                Paket resmi departemen &amp; jadwal MK terpilih Anda
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="px-3.5 py-2 rounded-full bg-[#EBF2FF] text-[#1D4ED8] text-xs font-extrabold hover:bg-[#DCE8FF] transition cursor-pointer"
            >
              Lihat Semua
            </button>
          </div>

          {upcomingSchedules.length === 0 ? (
            <div className="rounded-[22px] bg-[#FAF7F0] border border-dashed border-[#D8CFBE] py-10 px-5 flex flex-col items-center text-center">
              <EmptyScheduleIllustration className="w-24 h-20" />
              <p className="text-sm font-extrabold text-[#0F1F3D] mt-2">
                {selectedCourses.length === 0
                  ? 'Belum ada mata kuliah dipilih di KRS'
                  : 'Jadwal mata kuliah terpilih belum diatur'}
              </p>
              <p className="text-xs text-[#5F7396] mt-1 max-w-sm">
                {selectedCourses.length === 0
                  ? 'Pilih mata kuliah di menu KRS / Pilih Matkul agar jadwal paket departemen muncul.'
                  : 'Atur jadwal untuk mata kuliah MKU / luar departemen di halaman Jadwal Kuliah.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate(selectedCourses.length === 0 ? 'krs' : 'schedule')}
                className="mt-4 px-4 py-2 rounded-full bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer"
              >
                {selectedCourses.length === 0 ? 'Buka KRS / Pilih Matkul' : 'Atur Jadwal Kuliah'}
              </button>
            </div>
          ) : (
            <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-[7px] before:top-4 before:bottom-4 before:w-[2px] before:bg-[#D5E3FA]">
              {upcomingSchedules.map((blk) => {
                const isCustom = blk.source === 'custom';
                return (
                  <div key={blk.id} className="relative">
                    <span
                      className={`w-3.5 h-3.5 rounded-full absolute -left-[24px] top-6 border-2 border-white ${
                        isCustom ? 'bg-[#3B82F6]' : 'bg-[#1D4ED8]'
                      }`}
                    />
                    <div
                      className={`rounded-[22px] p-4 flex items-center justify-between gap-3 ${
                        isCustom
                          ? 'bg-[#EBF2FF] border-2 border-[#BFDBFE] text-[#0F1F3D]'
                          : 'bg-[#0F1F3D] text-white'
                      }`}
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[11px] font-extrabold inline-flex items-center gap-1 ${
                              isCustom ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {getDayLabel(blk.day)} • {blk.startTime}–{blk.endTime}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isCustom
                                ? 'bg-[#1D4ED8] text-white'
                                : 'bg-white/12 text-[#DBEAFE]'
                            }`}
                          >
                            {isCustom ? blk.classLabel ?? 'MK Terpilih' : blk.sessionType}
                          </span>
                        </div>

                        <h3 className="font-display text-sm sm:text-base font-bold leading-snug">
                          {blk.courseName}
                        </h3>

                        <div
                          className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${
                            isCustom ? 'text-[#33496E]' : 'text-[#BFDBFE]/85'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {blk.room}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate max-w-full">
                            <User className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {blk.lecturers.length > 0
                                ? blk.lecturers.join('; ')
                                : LECTURER_TBA_LABEL}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div
                        className={`w-10 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 font-extrabold ${
                          isCustom
                            ? 'bg-white text-[#1D4ED8] border border-[#BFDBFE]'
                            : 'bg-[#1D4ED8] text-white'
                        }`}
                      >
                        <span className="text-xs leading-none">{blk.sks}</span>
                        <span className="text-[9px] uppercase mt-0.5">SKS</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT (5 cols): KOMPOSISI SKS + ATURAN BATAS SKS (CREAM SECONDARY SURFACE) */}
        <div className="lg:col-span-5 space-y-6">
          <section className="flat-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0F1F3D]">
                  Komposisi SKS KRS
                </h2>
                <p className="text-xs text-[#5F7396]">
                  {selectedCourses.length} mata kuliah terpilih ({krsStatus.totalSks} SKS)
                </p>
              </div>
              <FlatGraphIllustration className="w-20 h-16 shrink-0" />
            </div>

            {selectedCourses.length === 0 ? (
              <p className="text-xs text-[#5F7396] bg-[#FAF7F0] rounded-2xl p-4 text-center">
                Belum ada mata kuliah dipilih.
              </p>
            ) : (
              <div className="space-y-2.5">
                {selectedCourses.map((c, idx) => {
                  const pct = Math.min(100, Math.round((c.sks / Math.max(1, maxSks)) * 100 * 3));
                  const navyBar = idx % 2 === 1;
                  return (
                    <div key={c.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-[#0F1F3D] truncate">{c.name}</span>
                        <span className="font-extrabold text-[#1D4ED8] shrink-0">{c.sks} SKS</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EBF2FF] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            navyBar ? 'bg-[#0F1F3D]' : 'bg-[#1D4ED8]'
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

          {/* Soft Cream Card: IPS -> Maksimal SKS Rules */}
          <section className="flat-card-cream p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-extrabold text-[#0F1F3D]">
                Aturan Batas SKS (IPS Lalu)
              </h2>
              <span className="text-[10px] font-bold text-[#5F7396]">Bukan IPK</span>
            </div>

            <div className="space-y-1.5">
              {IPS_SKS_RULES.map((rule) => {
                const isActive = rule.maxSks === maxSks;
                return (
                  <div
                    key={rule.id}
                    className={`rounded-2xl px-3.5 py-2 flex items-center justify-between text-xs font-bold transition ${
                      isActive
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-white text-[#33496E] border border-[#E9E3D7]'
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
