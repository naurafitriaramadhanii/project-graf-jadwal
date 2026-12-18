import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ExternalLink,
  Lock,
  Plus,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import { getCourseOffering } from '../data/courseOfferings';
import { MASTER_COURSE_MAP, OFFICIAL_CURRICULUM_LINKS } from '../data/itsCurriculum';
import { usePlanner } from '../store/plannerStore';
import {
  SELECTABLE_KRS_COURSES,
  formatIpsId,
  formatLecturersReadOnly,
  getDayLabel,
  validateAddCourse,
} from '../utils/academicLogic';

type SemesterFilter = 'ALL' | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 'ELECTIVE';

export const KrsPage: React.FC = () => {
  const {
    state,
    maxSks,
    krsStatus,
    conflicts,
    hasUnsavedKrsChanges,
    toggleCourseSelection,
    removeCourseSelection,
    clearSelection,
    submitKrs,
  } = usePlanner();

  const [semesterFilter, setSemesterFilter] = useState<SemesterFilter>(
    state.profile.activeSemester as SemesterFilter
  );
  const [availabilityFilter, setAvailabilityFilter] = useState<'ALL' | 'AVAILABLE' | 'SELECTED'>(
    'ALL'
  );
  const [search, setSearch] = useState('');
  const [rejectionMessage, setRejectionMessage] = useState<string | null>(null);

  const selectedCourses = useMemo(
    () =>
      state.selectedCourseIds
        .map((id) => MASTER_COURSE_MAP[id])
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [state.selectedCourseIds]
  );

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SELECTABLE_KRS_COURSES.filter((course) => {
      if (semesterFilter === 'ELECTIVE') {
        if (course.category !== 'Pilihan') return false;
      } else if (semesterFilter !== 'ALL') {
        if (course.recommendedSemester !== semesterFilter) return false;
      }

      const offering = getCourseOffering(course.id, state.profile.academicYear);
      const isSelected = state.selectedCourseIds.includes(course.id);

      if (availabilityFilter === 'AVAILABLE' && (!offering || offering.schedules.length === 0)) {
        return false;
      }
      if (availabilityFilter === 'SELECTED' && !isSelected) {
        return false;
      }

      if (!q) return true;
      const lecturerStr = formatLecturersReadOnly(offering).toLowerCase();
      return (
        course.name.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        lecturerStr.includes(q)
      );
    });
  }, [
    semesterFilter,
    availabilityFilter,
    search,
    state.profile.academicYear,
    state.selectedCourseIds,
  ]);

  const handleToggleCourse = (courseId: string) => {
    setRejectionMessage(null);
    const result = toggleCourseSelection(courseId);
    if (!result.ok && result.error) {
      setRejectionMessage(result.error);
    }
  };

  const handleSubmit = () => {
    setRejectionMessage(null);
    const res = submitKrs();
    if (!res.ok && res.error) {
      setRejectionMessage(res.error);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#A2CA56] text-[#181B18]">
            Kurikulum S1 Sains Data ITS 2023–2028
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181B18] mt-2">
            KRS / Pilih Matkul
          </h1>
          <p className="text-sm text-[#5E685C] mt-0.5">
            Pilih mata kuliah Semester 1–8 untuk {state.profile.academicYear}. SKS dihitung otomatis
            dan dibatasi sesuai IPS semester sebelumnya ({formatIpsId(state.profile.previousIps)} →
            maks {maxSks} SKS).
          </p>
        </div>

        <a
          href={OFFICIAL_CURRICULUM_LINKS.curriculumPage}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border-2 border-[#DFEAD0] text-xs font-bold text-[#181B18] hover:border-[#A2CA56] transition self-start md:self-auto"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Referensi Kurikulum ITS
        </a>
      </div>

      {/* ==================== STICKY SKS QUOTA & SUBMIT CONTROL BAR (TODU DARK) ==================== */}
      <section className="flat-card-dark p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-white/70">
                IPS Lalu: <strong className="text-white">{formatIpsId(state.profile.previousIps)}</strong>
              </span>
              <span className="text-white/30">•</span>
              <span className="text-xs font-bold text-white/70">
                Batas Maksimal: <strong className="text-[#A2CA56]">{maxSks} SKS</strong>
              </span>
              <span className="text-white/30">•</span>
              <span className="text-xs font-bold text-white/70">
                Terpilih: <strong className="text-white">{selectedCourses.length} MK</strong>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-baseline gap-1.5 shrink-0">
                <span
                  className={`font-display text-3xl sm:text-4xl font-extrabold ${
                    krsStatus.isOverLimit ? 'text-[#FF7878]' : 'text-white'
                  }`}
                >
                  {krsStatus.totalSks}
                </span>
                <span className="text-sm font-bold text-white/60">/ {maxSks} SKS</span>
              </div>

              <div className="flex-1 h-3 rounded-full bg-white/15 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    krsStatus.isOverLimit ? 'bg-[#E84B4B]' : 'bg-[#A2CA56]'
                  }`}
                  style={{ width: `${krsStatus.usagePercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {selectedCourses.length > 0 && (
              <button
                type="button"
                onClick={clearSelection}
                className="px-4 py-3 rounded-full bg-white/10 text-white/80 hover:bg-white/20 text-xs font-bold transition cursor-pointer"
              >
                Kosongkan
              </button>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!krsStatus.canSubmit}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-extrabold transition ${
                krsStatus.canSubmit
                  ? 'bg-[#A2CA56] text-[#181B18] hover:bg-[#93BC46] cursor-pointer'
                  : 'bg-white/15 text-white/45 cursor-not-allowed'
              }`}
            >
              {krsStatus.isOverLimit ? (
                <>
                  <Lock className="w-4 h-4" />
                  Submit Terkunci (Over SKS)
                </>
              ) : krsStatus.isEmpty ? (
                <>
                  <Lock className="w-4 h-4" />
                  Pilih Matkul Dahulu
                </>
              ) : hasUnsavedKrsChanges ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Submit KRS ({krsStatus.totalSks} SKS)
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  KRS Tersimpan ({krsStatus.totalSks} SKS)
                </>
              )}
            </button>
          </div>
        </div>

        {/* Strict SKS Over-Limit / Rejection Alert */}
        {(krsStatus.isOverLimit || rejectionMessage) && (
          <div
            role="alert"
            className="rounded-2xl bg-[#3D1515] border border-[#E84B4B] px-4 py-3 flex items-start gap-3 text-xs text-[#FFD6D6]"
          >
            <AlertTriangle className="w-4 h-4 text-[#FF6B6B] shrink-0 mt-0.5" />
            <p className="font-semibold leading-relaxed">
              {krsStatus.isOverLimit ? krsStatus.reason : rejectionMessage}
            </p>
          </div>
        )}

        {/* Conflict Warning inside KRS */}
        {conflicts.length > 0 && (
          <div className="rounded-2xl bg-[#35260C] border border-[#F5C242] px-4 py-3 flex items-start gap-3 text-xs text-[#FFEBB5]">
            <AlertTriangle className="w-4 h-4 text-[#F5C242] shrink-0 mt-0.5" />
            <p className="font-semibold leading-relaxed">
              Perhatian: Terdeteksi {conflicts.length} jadwal bentrok (
              {conflicts
                .map(
                  (c) =>
                    `${c.courseAName} ∩ ${c.courseBName} pada ${getDayLabel(c.day)} ${c.overlapStart}–${c.overlapEnd}`
                )
                .join('; ')}
              ).
            </p>
          </div>
        )}
      </section>

      {/* ==================== SEMESTER 1-8 PILLS & SEARCH ==================== */}
      <section className="space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSemesterFilter('ALL')}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition shrink-0 cursor-pointer ${
              semesterFilter === 'ALL'
                ? 'bg-[#181B18] text-white'
                : 'bg-white border border-[#DCE8CC] text-[#4B534A] hover:border-[#A2CA56]'
            }`}
          >
            Semua (1–8)
          </button>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <button
              key={sem}
              type="button"
              onClick={() => setSemesterFilter(sem as SemesterFilter)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold transition shrink-0 cursor-pointer ${
                semesterFilter === sem
                  ? 'bg-[#A2CA56] text-[#181B18]'
                  : 'bg-white border border-[#DCE8CC] text-[#4B534A] hover:border-[#A2CA56]'
              }`}
            >
              Sem {sem}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSemesterFilter('ELECTIVE')}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition shrink-0 cursor-pointer ${
              semesterFilter === 'ELECTIVE'
                ? 'bg-[#181B18] text-[#A2CA56]'
                : 'bg-white border border-[#DCE8CC] text-[#4B534A] hover:border-[#A2CA56]'
            }`}
          >
            MK Pilihan (11)
          </button>
        </div>

        <div className="flat-card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7C867A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode MK, nama mata kuliah, atau nama dosen..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#F5F9EE] border border-[#E0EAD0] text-xs font-semibold text-[#181B18] placeholder:text-[#869184] focus:outline-none focus:border-[#A2CA56]"
            />
          </div>

          <div className="inline-flex rounded-full bg-[#EEF5E4] p-1 text-xs font-bold shrink-0 self-start sm:self-auto">
            {(
              [
                { id: 'ALL', label: 'Semua' },
                { id: 'AVAILABLE', label: 'Ada Jadwal' },
                { id: 'SELECTED', label: `Dipilih (${selectedCourses.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAvailabilityFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                  availabilityFilter === f.id
                    ? 'bg-[#181B18] text-white'
                    : 'text-[#556053] hover:text-[#181B18]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TWO-COLUMN: COURSE CATALOG + SELECTED KRS CART ==================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT (8 cols): Course Catalog */}
        <div className="xl:col-span-8 space-y-3">
          {filteredCourses.length === 0 ? (
            <div className="flat-card py-12 px-6 text-center">
              <p className="text-sm font-extrabold text-[#181B18]">
                Tidak ada mata kuliah yang cocok
              </p>
              <p className="text-xs text-[#6C766A] mt-1">
                Coba pilih filter semester lain atau hapus kata kunci pencarian.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCourses.map((course) => {
                const isSelected = state.selectedCourseIds.includes(course.id);
                const offering = getCourseOffering(course.id, state.profile.academicYear);
                const lecturerLabel = formatLecturersReadOnly(offering);
                const hasSchedule = Boolean(offering && offering.schedules.length > 0);
                const addCheck = validateAddCourse(
                  state.selectedCourseIds,
                  course.id,
                  state.profile.previousIps
                );
                const wouldExceed = !isSelected && !addCheck.allowed;

                return (
                  <article
                    key={course.id}
                    className={`rounded-[26px] p-5 border-2 flex flex-col justify-between gap-4 transition ${
                      isSelected
                        ? 'bg-[#F3FAE6] border-[#A2CA56]'
                        : 'bg-white border-[#E2ECD3] hover:border-[#C2DA93]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#181B18] text-white">
                            {course.code}
                          </span>
                          <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#A2CA56] text-[#181B18]">
                            {course.sks} SKS
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF5E4] text-[#4B534A]">
                            Sem {course.recommendedSemester}
                          </span>
                          {course.track && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4DC] text-[#8F6000]">
                              {course.track === 'Data Scientist' ? 'DS' : 'BI & DA'}
                            </span>
                          )}
                        </div>
                        {course.rpsUrl && (
                          <a
                            href={course.rpsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-bold text-[#557420] hover:underline inline-flex items-center gap-0.5 shrink-0"
                            title="Buka RPS Resmi ITS"
                          >
                            RPS <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>

                      <div>
                        <h3 className="font-display text-base font-extrabold text-[#181B18] leading-snug">
                          {course.name}
                        </h3>
                        {course.prerequisites.length > 0 && (
                          <p className="text-[11px] font-semibold text-[#6C766A] mt-1">
                            Prasyarat:{' '}
                            {course.prerequisites
                              .map((pid) => MASTER_COURSE_MAP[pid]?.name ?? pid)
                              .join(', ')}
                          </p>
                        )}
                      </div>

                      {/* Read-only Lecturer & Automatic Schedule from DB */}
                      <div className="rounded-2xl bg-white/90 border border-[#E5EED7] p-3 space-y-2 text-xs">
                        <div className="flex items-start gap-2">
                          <User className="w-3.5 h-3.5 text-[#557420] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8478]">
                              Dosen Pengampu (Otomatis)
                            </p>
                            <p
                              className={`text-xs font-bold leading-snug mt-0.5 ${
                                lecturerLabel === 'Belum ditentukan'
                                  ? 'text-[#8C968A] italic'
                                  : 'text-[#181B18]'
                              }`}
                            >
                              {lecturerLabel}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 pt-1.5 border-t border-[#EFF5E6]">
                          <Calendar className="w-3.5 h-3.5 text-[#181B18] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8478]">
                              Jadwal ({state.profile.academicYear})
                            </p>
                            {hasSchedule && offering ? (
                              <div className="space-y-0.5 mt-0.5">
                                {offering.schedules.map((slot, i) => (
                                  <p key={i} className="text-[11px] font-bold text-[#181B18]">
                                    {getDayLabel(slot.day)}, {slot.startTime}–{slot.endTime} •{' '}
                                    <span className="text-[#557420]">{slot.room}</span>
                                    {slot.sessionType === 'Praktikum' ? ' (Prak)' : ''}
                                  </p>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs font-semibold text-[#8C968A] italic mt-0.5">
                                Jadwal belum tersedia
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Select / Remove Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleCourse(course.id)}
                      className={`w-full py-2.5 px-4 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#181B18] text-[#A2CA56] hover:bg-[#2C312C]'
                          : wouldExceed
                          ? 'bg-[#FFEAEA] text-[#B82828] border border-[#F5B5B5] hover:bg-[#FFDADA]'
                          : 'bg-[#A2CA56] text-[#181B18] hover:bg-[#93BC46]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-4 h-4 stroke-[3]" />
                          Terpilih di KRS (Klik untuk Hapus)
                        </>
                      ) : wouldExceed ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Melebihi Batas {maxSks} SKS
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          Pilih Mata Kuliah (+{course.sks} SKS)
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT (4 cols): SELECTED KRS SUMMARY CART */}
        <aside className="xl:col-span-4 flat-card p-5 space-y-4 xl:sticky xl:top-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#181B18]">
                Ringkasan KRS Dipilih
              </h2>
              <p className="text-xs text-[#6C766A]">
                {selectedCourses.length} MK • {krsStatus.totalSks} / {maxSks} SKS
              </p>
            </div>
            <span
              className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                krsStatus.isOverLimit
                  ? 'bg-[#FFEAEA] text-[#C62828]'
                  : 'bg-[#E5F1CD] text-[#354E14]'
              }`}
            >
              Sisa {krsStatus.remainingSks} SKS
            </span>
          </div>

          {selectedCourses.length === 0 ? (
            <div className="rounded-2xl bg-[#F5F9EE] p-6 text-center text-xs text-[#6C766A]">
              Belum ada mata kuliah dipilih. Klik <strong>Pilih Mata Kuliah</strong> di daftar
              samping.
            </div>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {selectedCourses.map((c) => {
                const offering = getCourseOffering(c.id, state.profile.academicYear);
                const hasSch = Boolean(offering && offering.schedules.length > 0);
                return (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-[#F5F9EE] border border-[#E2ECD3] px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-extrabold text-[#557420]">{c.code}</span>
                        <span className="text-[10px] font-bold text-[#6C766A]">• {c.sks} SKS</span>
                        {!hasSch && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white text-[#869184]">
                            Jadwal blm ada
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#181B18] truncate mt-0.5">{c.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCourseSelection(c.id)}
                      className="p-1.5 rounded-full text-[#7C867A] hover:bg-[#FFEAEA] hover:text-[#C62828] transition shrink-0 cursor-pointer"
                      aria-label={`Hapus ${c.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!krsStatus.canSubmit}
            className={`w-full py-3 rounded-full text-xs font-extrabold transition flex items-center justify-center gap-2 ${
              krsStatus.canSubmit
                ? 'bg-[#181B18] text-[#A2CA56] hover:bg-[#2B302B] cursor-pointer'
                : 'bg-[#E5EAE0] text-[#8E988C] cursor-not-allowed'
            }`}
          >
            {krsStatus.isOverLimit ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                Terkunci — Kurangi {krsStatus.overBySks} SKS
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Simpan &amp; Submit KRS
              </>
            )}
          </button>
        </aside>
      </div>
    </div>
  );
};
